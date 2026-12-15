// Mock router: builds itineraries from the places in data.js with simple
// speed, fare and emission rules. It stands in for a real router such as
// MOTIS; nothing here is a real timetable.
(function () {
  'use strict';
  const A = window.Anschluss;
  const R = (A.router = {});

  // ───── Formatierung ─────
  A.fmt = {
    time(min) {
      const day = Math.floor(min / 1440);
      const m = ((Math.round(min) % 1440) + 1440) % 1440;
      const s = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
      return day > 0 ? s + ' (+' + day + ')' : s;
    },
    dur(min) {
      min = Math.round(min);
      if (min < 60) return min + ' min';
      const h = Math.floor(min / 60), m = min % 60;
      return h + ' h' + (m ? ' ' + String(m).padStart(2, '0') + ' min' : '');
    },
    eur(v) { return v.toFixed(2).replace('.', ',') + ' €'; },
    kg(g) { return (g / 1000).toFixed(g < 10000 ? 1 : 0).replace('.', ',') + ' kg'; },
    km(k) { return (k < 10 ? k.toFixed(1) : Math.round(k).toString()).replace('.', ',') + ' km'; },
    num(n) { return n.toLocaleString('de-DE'); },
  };
  A.parseTime = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

  // ───── Geometrie ─────
  function crow(a, b) {
    const R0 = 6371, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * R0 * Math.asin(Math.sqrt(x));
  }
  R.crow = crow;
  const ROAD = 1.3, RAIL = 1.15;
  const label = p => (p.sub ? p.name + ' (' + p.sub + ')' : p.name);
  R.label = label;

  // ───── Abos ─────
  const aboActive = id => { const a = A.abo(id); return !!(a && a.active); };
  const flitzFree = () => { const a = A.abo('flitz'); return a.active ? Math.max(0, a.minutes - a.used) : 0; };

  // ───── Bausteine ─────
  function railSeg(mode, line, provider, from, to, extra) {
    const km = crow(from, to) * RAIL;
    const f = { regional: [5, 0.8], sbahn: [6, 1.1], long: [6, 0.5] }[mode];
    return Object.assign({ mode, line, provider, from: from.name, to: to.name, km, min: Math.round(f[0] + km * f[1]),
      country: from.country }, extra || {});
  }

  function railOptions(a, b) {
    const d = crow(a, b);
    if (a.country !== b.country || d > 150) {
      if (a.country === 'FR' || b.country === 'FR') {
        const ffm = A.place('ffmHbf');
        const [de, fr] = a.country === 'FR' ? [b, a] : [a, b];
        const legs = [railSeg('long', 'TE 9', 'teb', de, ffm), railSeg('long', 'RL 41', 'rlu', ffm, fr, { headway: 120, offset: 52 })];
        if (a.country === 'FR') { legs.reverse(); legs.forEach(l => { const t = l.from; l.from = l.to; l.to = t; }); }
        return [legs];
      }
      return [[railSeg('long', 'TE 9', 'teb', a, b)]];
    }
    const opts = [];
    const re = a.id === 'geHbf' || b.id === 'geHbf' ? 'RE 2' : 'RE 1';
    opts.push([railSeg('regional', re, 'rrr', a, b)]);
    const s1 = ['boHbf', 'essenHbf', 'doHbf', 'duHbf'];
    if (s1.includes(a.id) && s1.includes(b.id)) opts.push([railSeg('sbahn', 'S 1', 'rrr', a, b)]);
    if (a.longStop && b.longStop && d >= 12) opts.push([railSeg('long', 'TE 9', 'teb', a, b)]);
    return opts;
  }

  // Zubringer zwischen Ort p und seinem Bahnhof s. reverse = vom Bahnhof zum Ort.
  function feeder(p, s, mode, reverse) {
    const km = p.accessKm, road = km * ROAD;
    const ends = reverse ? { from: s.name, to: label(p) } : { from: label(p), to: s.name };
    const foreign = p.country !== 'DE';
    switch (mode) {
      case 'pt': return Object.assign({ mode: p.local.mode, line: p.local.line, provider: p.local.provider, km, min: p.local.min,
        country: p.country, headway: p.local.mode === 'bus' ? 30 : undefined }, ends);
      case 'walk': return road <= 2 ? Object.assign({ mode: 'walk', km: road, min: Math.round(road / 4.8 * 60) }, ends) : null;
      case 'bike': return Object.assign({ mode: 'bike', provider: 'pedal', km: road, min: Math.round(road / 15 * 60 + 3) }, ends);
      case 'scooter': return road <= 9 ? Object.assign({ mode: 'scooter', provider: foreign ? 'zoomi' : 'flitz', km: road, min: Math.round(road / 16 * 60 + 2) }, ends) : null;
      case 'rufbus': return p.rufbus ? Object.assign({ mode: 'rufbus', provider: 'holmich', km: road * 1.3, min: Math.round(road * 1.3 / 25 * 60), wait: 12 }, ends) : null;
      case 'shuttle': return p.shuttle ? Object.assign({ mode: 'shuttle', provider: 'pendel', line: 'Pilotlinie Ehrenfeld–Hbf', km: road * 1.2, min: Math.round(road * 1.2 / 20 * 60), wait: 8 }, ends) : null;
      case 'taxi': return foreign ? null : Object.assign({ mode: 'taxi', provider: 'taxiruf', km: road, min: Math.round(road / 30 * 60), wait: 6 }, ends);
    }
    return null;
  }
  const FEEDERS = ['pt', 'walk', 'bike', 'scooter', 'rufbus', 'shuttle', 'taxi'];

  function directLegs(a, b) {
    const d = crow(a, b), road = d * ROAD;
    const ends = { from: label(a), to: label(b) };
    const out = [];
    const fast = road < 15 ? 25 : road < 80 ? 50 : 90;
    if (road <= 3.5) out.push([Object.assign({ mode: 'walk', km: road, min: Math.round(road / 4.8 * 60) }, ends)]);
    if (road <= 16 && a.country === b.country) out.push([Object.assign({ mode: 'bike', provider: 'pedal', km: road, min: Math.round(road / 15 * 60 + 3) }, ends)]);
    if (road <= 9 && a.country === b.country) out.push([Object.assign({ mode: 'scooter', provider: 'flitz', km: road, min: Math.round(road / 16 * 60 + 2) }, ends)]);
    if (d <= 300) out.push([Object.assign({ mode: 'car', provider: 'teilwagen', km: road, min: Math.round(road / fast * 60 + 8) }, ends)]);
    if (road <= 70) out.push([Object.assign({ mode: 'taxi', provider: 'taxiruf', km: road, min: Math.round(road / fast * 60), wait: 6 }, ends)]);
    if (a.rufbus && b.rufbus && road <= 16) out.push([Object.assign({ mode: 'rufbus', provider: 'holmich', km: road * 1.3, min: Math.round(road * 1.3 / 25 * 60), wait: 12 }, ends)]);
    if (d >= 150) out.push([Object.assign({ mode: 'rideshare', provider: 'platzfrei', km: road, min: Math.round(road / 95 * 60 + 25), scheduledAt: 8 * 60 + 30 }, ends)]);
    return out;
  }

  // ───── Preise ─────
  const roundFare = v => Math.max(0.9, Math.ceil(v) - 0.1);
  function localFare(km) { return km <= 5 ? 3.5 : km <= 20 ? 4.2 : km <= 50 ? 8.7 : 15.8; }

  function priceLegs(legs, useAbos) {
    const on = id => useAbos && aboActive(id);
    // Nahverkehr in Deutschland: ein gemeinsamer Fahrschein für alle Abschnitte
    const ptDE = legs.filter(l => ['local', 'rail'].includes(A.MODES[l.mode].group) && l.country === 'DE');
    const ptKm = ptDE.reduce((s, l) => s + l.km, 0);
    let ptCharged = false;
    let flitzLeft = useAbos ? flitzFree() : 0;
    legs.forEach(l => {
      const g = A.MODES[l.mode].group;
      l.booking = 'app';
      l.priceNote = '';
      if (g === 'walk') { l.price = 0; l.booking = 'none'; return; }
      if ((g === 'local' || g === 'rail') && l.country === 'DE') {
        if (on('dticket')) { l.price = 0; l.booking = 'abo'; l.priceNote = 'Im Deutschlandticket enthalten'; return; }
        l.price = ptCharged ? 0 : localFare(ptKm);
        l.priceNote = ptCharged ? 'im selben Fahrschein' : 'Nahverkehrsticket (' + A.fmt.km(ptKm) + ')';
        ptCharged = true; return;
      }
      if (g === 'local') { l.price = 2.1; l.booking = 'extern'; l.priceNote = 'Einzelfahrt beim lokalen Anbieter'; return; }
      if (g === 'long') {
        const base = l.provider === 'rlu' ? 19 + l.km * 0.07 : 9.9 + l.km * 0.12;
        let p = roundFare(base);
        if (l.provider === 'teb' && on('teb25')) { p = Math.round(p * 75) / 100; l.priceNote = 'mit Spar25'; }
        l.price = p; return;
      }
      if (g === 'scooter') {
        if (l.provider === 'flitz' && flitzLeft > 0) {
          const free = Math.min(flitzLeft, l.min); flitzLeft -= free;
          l.price = Math.round((l.min - free) * 0.19 * 100) / 100; l.priceNote = free + ' Freiminuten aus Flitz Flat'; return;
        }
        l.price = Math.round((1 + l.min * 0.25) * 100) / 100; l.priceNote = '1 € Entsperren + 0,25 €/min'; return;
      }
      if (g === 'bike') {
        const billable = on('pedal') ? Math.max(0, l.min - 30) : l.min;
        l.price = Math.ceil(billable / 15) * 1; l.priceNote = on('pedal') ? '30 min frei mit Jahresabo' : '1 € je 15 min'; return;
      }
      if (g === 'car') {
        const [h, k] = on('teilwagen') ? [2.9, 0.25] : [4.9, 0.39];
        const hours = Math.max(1, Math.ceil(l.min / 30) / 2);
        l.price = Math.round((hours * h + l.km * k) * 100) / 100;
        l.priceNote = (on('teilwagen') ? 'Teilwagen Basis: ' : '') + A.fmt.eur(h) + '/h + ' + A.fmt.eur(k) + '/km'; return;
      }
      if (g === 'taxi') { l.price = Math.round((4.5 + l.km * 2.6) * 10) / 10; l.priceNote = 'Festpreis'; return; }
      if (g === 'rufbus') {
        l.price = on('dticket') ? 1.5 : 1.5 + localFare(l.km);
        l.priceNote = on('dticket') ? 'Komfortzuschlag, Fahrt im Deutschlandticket' : 'Fahrschein + Komfortzuschlag'; return;
      }
      if (g === 'shuttle') { l.price = 0; l.priceNote = 'kostenlos im Testbetrieb'; return; }
      if (g === 'rideshare') { l.price = Math.round((2 + l.km * 0.07) * 10) / 10; l.priceNote = 'Kostenbeteiligung an Fahrer:in'; return; }
      l.price = 0;
    });
    return legs.reduce((s, l) => s + l.price, 0);
  }

  // ───── Zeiten ─────
  function nextDep(t, headway, offset) {
    return Math.ceil((t - offset) / headway) * headway + offset;
  }
  function delayFor(leg, day) {
    if (!leg.line) return null;
    return A.DISRUPTIONS.find(d => d.line === leg.line && d.delay > 0 && d.days.includes(day)) || null;
  }

  function schedule(legs, T, day) {
    let t = T;
    legs.forEach((l, i) => {
      const meta = A.MODES[l.mode];
      const hw = l.headway || meta.headway;
      const off = l.offset != null ? l.offset : meta.offset || 0;
      const buffer = i === 0 ? 0 : l.mode === 'long' ? 6 : 3;
      const dis = delayFor(l, day);
      l.delay = dis ? dis.delay : 0;
      l.disruption = dis ? dis.id : null;
      // Ein verspäteter Zug ist auch zu seiner tatsächlichen Abfahrtszeit noch erreichbar
      if (l.scheduledAt != null) { l.dep = Math.max(t, l.scheduledAt + (t > l.scheduledAt ? 1440 : 0)); }
      else if (hw) l.dep = nextDep(t + buffer - l.delay, hw, off);
      else l.dep = t + (i === 0 ? 0 : 1) + (l.wait || 0);
      l.plannedDep = l.dep;
      l.dep += l.delay;
      l.arr = l.dep + l.min;
      t = l.arr;
    });
    // Zubringer so spät wie möglich starten lassen, statt am Bahnsteig zu warten.
    // Getaktete Zubringer nehmen die letzte Fahrt, die den Anschluss noch erreicht.
    for (let i = legs.length - 2; i >= 0; i--) {
      const l = legs[i], n = legs[i + 1];
      if (l.scheduledAt != null) continue;
      const meta = A.MODES[l.mode];
      const hw = l.headway || meta.headway;
      const nextScheduled = A.MODES[n.mode].headway || n.headway;
      const buffer = nextScheduled ? (n.mode === 'long' ? 6 : 3) : 1 + (n.wait || 0);
      const latestArr = n.dep - buffer;
      if (hw) {
        const off = l.offset != null ? l.offset : meta.offset || 0;
        const planned = Math.floor((latestArr - l.min - l.delay - off) / hw) * hw + off;
        if (planned > l.plannedDep) { l.plannedDep = planned; l.dep = planned + l.delay; l.arr = l.dep + l.min; }
      } else {
        const slack = latestArr - l.arr;
        if (slack > 0) { l.dep += slack; l.arr += slack; l.plannedDep = l.dep; }
      }
    }
  }

  // ───── Hauptfunktion ─────
  let seq = 0;
  function build(legs, from, to, T, day) {
    legs = legs.map(l => Object.assign({}, l));
    schedule(legs, T, day);
    const price = priceLegs(legs, true);
    const priceNoAbo = priceLegs(legs.map(l => Object.assign({}, l)), false);
    const co2 = legs.reduce((s, l) => s + l.km * A.MODES[l.mode].co2, 0);
    const carKm = crow(from, to) * ROAD;
    const baseline = carKm * A.CAR_BASELINE.co2;
    const moving = legs.filter(l => l.mode !== 'walk');
    const dep = legs[0].dep, arr = legs[legs.length - 1].arr;
    const delayed = legs.filter(l => l.delay > 0);
    const hour = Math.floor((legs[0].dep % 1440) / 60);
    const guaranteeLeg = legs.find(l => l.delay >= 20 && l.country === 'DE' && ['local', 'rail'].includes(A.MODES[l.mode].group));
    const ext = legs.filter(l => l.booking === 'extern');
    const rail = legs.filter(l => ['rail', 'long'].includes(A.MODES[l.mode].group));
    const sharing = legs.filter(l => ['bike', 'scooter', 'car', 'taxi', 'rideshare', 'rufbus', 'shuttle'].includes(A.MODES[l.mode].group));
    const providers = [...new Set(legs.filter(l => l.provider).map(l => l.provider))];
    return {
      id: 'it' + (++seq), from, to, legs, dep, arr, duration: arr - dep, wait: dep - T,
      transfers: Math.max(0, moving.length - 1), price, priceNoAbo, co2, carCo2: baseline,
      co2Saved: Math.max(0, baseline - co2), carCost: carKm * A.CAR_BASELINE.costPerKm,
      delayed, guarantee: guaranteeLeg ? { leg: guaranteeLeg, cap: hour >= 20 || hour < 5 ? 60 : 30 } : null,
      external: ext, rail, sharing, providers,
      // Gleiche Bahnlinien + gleiche Nicht-Nahverkehrs-Mittel gelten als ähnliche Verbindung
      railKey: legs.filter(l => ['rail', 'long'].includes(A.MODES[l.mode].group)).map(l => l.line).join('>'),
      signature: legs.filter(l => ['rail', 'long'].includes(A.MODES[l.mode].group)).map(l => l.line)
        .concat([...new Set(legs.filter(l => !['local', 'rail', 'long', 'walk'].includes(A.MODES[l.mode].group)).map(l => l.mode))].sort()).join('+'),
    };
  }

  R.candidates = function (fromId, toId, T, day) {
    const from = A.place(fromId), to = A.place(toId);
    if (!from || !to || from.id === to.id) return [];
    const out = [];
    directLegs(from, to).forEach(legs => out.push(legs));
    const hf = from.station ? A.place(from.station) : from;
    const ht = to.station ? A.place(to.station) : to;
    const accessOpts = from.station ? FEEDERS.map(m => feeder(from, hf, m, false)).filter(Boolean) : [null];
    const egressOpts = to.station ? FEEDERS.map(m => feeder(to, ht, m, true)).filter(Boolean) : [null];
    const railOpts = hf.id === ht.id ? [[]] : railOptions(hf, ht);
    railOpts.forEach(rail => accessOpts.forEach(acc => egressOpts.forEach(egr => {
      if (!rail.length && (!acc || !egr)) { if (!acc && !egr) return; }
      if (!rail.length && acc && egr && acc.mode === egr.mode && !A.MODES[acc.mode].headway) return; // Direktfahrt deckt das ab
      if (acc && egr && acc.mode === 'taxi' && egr.mode === 'taxi') return;
      // Ohne Bahnabschnitt nur Ketten mit mindestens einem Bus/Bahn-Abschnitt (keine Leihrad→Scooter-Kombis)
      if (!rail.length && acc && egr && A.MODES[acc.mode].group !== 'local' && A.MODES[egr.mode].group !== 'local' && acc.mode !== 'walk' && egr.mode !== 'walk') return;
      const legs = [];
      if (acc) legs.push(acc);
      legs.push(...rail);
      if (egr) legs.push(egr);
      if (legs.length) out.push(legs);
    })));
    return out.map(legs => build(legs, from, to, T, day));
  };

  function allowed(it, s) {
    for (const l of it.legs) {
      const m = A.MODES[l.mode];
      if (s.ptOnly && !m.pt) return false;
      const f = A.MODE_FILTERS.find(f => f.groups.includes(m.group));
      if (f && !s.modes.has(f.id)) return false;
      if (s.stepFree && (l.mode === 'bike' || l.mode === 'scooter')) return false;
    }
    if (s.maxTransfers >= 0 && it.transfers > s.maxTransfers) return false;
    return true;
  }

  R.score = function (it, focus, T) {
    const arrival = it.arr - T;
    switch (focus) {
      case 'fastest': return arrival;
      case 'cheapest': return it.price * 100 + arrival / 100;
      case 'green': return it.co2 + arrival / 100;
      case 'transfers': return it.transfers * 1000 + arrival;
      default: return arrival / 60 * 12 + it.price + it.co2 / 1000 + it.transfers * 2;
    }
  };

  R.plan = function (s) {
    const T = A.parseTime(s.time);
    const all = R.candidates(s.from, s.to, T, s.day);
    const ok = all.filter(it => allowed(it, s));
    ok.sort((a, b) => R.score(a, s.focus, T) - R.score(b, s.focus, T));
    // Vielfalt: je Signatur eine Verbindung, je Bahnlinie höchstens zwei
    const seen = {}, perRail = {}, picked = [];
    const railCap = new Set(ok.map(it => it.railKey).filter(Boolean)).size > 1 ? 2 : 5;
    for (const it of ok) {
      if (seen[it.signature]) continue;
      if (it.railKey && (perRail[it.railKey] || 0) >= railCap) continue;
      seen[it.signature] = true;
      if (it.railKey) perRail[it.railKey] = (perRail[it.railKey] || 0) + 1;
      picked.push(it);
      if (picked.length >= 7) break;
    }
    if (picked.length) {
      const best = (fn) => picked.reduce((a, b) => (fn(b) < fn(a) ? b : a));
      best(i => i.arr).tag_fast = true;
      best(i => i.price + i.arr / 1e5).tag_cheap = true;
      best(i => i.co2 + i.arr / 1e5).tag_green = true;
    }
    return { itineraries: picked, total: all.length, filtered: all.length - ok.length, T };
  };
})();
