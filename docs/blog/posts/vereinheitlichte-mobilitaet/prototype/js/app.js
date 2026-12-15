// UI of the Anschluss prototype: planner, booking, tickets & abos, profile.
// Map and chat live in map.js and chat.js. Everything runs locally on mock data.
(function () {
  'use strict';
  const A = window.Anschluss;
  const F = A.fmt;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hhmm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  const d0 = new Date();
  const nowMin = d0.getHours() * 60 + d0.getMinutes();

  const S = (A.state = {
    tab: 'plan',
    plan: {
      from: 'here', to: 'essenRue', day: 'heute', time: hhmm((Math.ceil(nowMin / 5) * 5) % 1440),
      ptOnly: false, modes: new Set(A.MODE_FILTERS.map(f => f.id).filter(id => id !== 'taxi' && id !== 'rideshare')), focus: 'balanced', stepFree: false, maxTransfers: -1,
    },
    result: null,
    registry: {},
    bookings: [],
    claims: [],
    points: A.USER.points,
    pendingGuarantee: null,
  });

  const DAYS = [{ id: 'heute', label: 'Heute' }, { id: 'morgen', label: 'Morgen' }, { id: 'sa', label: 'Samstag' }];
  const dayLabel = id => (DAYS.find(d => d.id === id) || DAYS[0]).label;

  // ───────────────────────── Helfer ─────────────────────────
  const root = $('#app');
  const view = $('#view');

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function openSheet(html, label) {
    const r = $('#sheet-root');
    r.innerHTML = '<div class="sheet-backdrop" data-action="close-sheet"></div>' +
      '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(label || 'Details') + '">' +
      '<div class="sheet-grip"></div><button class="sheet-close" data-action="close-sheet" aria-label="Schließen">×</button>' +
      '<div class="sheet-body">' + html + '</div></div>';
    requestAnimationFrame(() => r.classList.add('open'));
    setTimeout(() => { const b = r.querySelector('.sheet-close'); if (b) b.focus({ preventScroll: true }); }, 60);
  }
  function closeSheet() {
    const r = $('#sheet-root');
    r.classList.remove('open');
    setTimeout(() => { if (!r.classList.contains('open')) r.innerHTML = ''; }, 260);
  }
  const shortLine = l => l.replace(/^Tram /, '').replace(/^Bus /, '').replace(/^U /, 'U').replace(/^RE /, 'RE').replace(/^S /, 'S').replace(/^TE \d+/, 'TE').replace(/^RL \d+/, 'RL').replace(/^Pilotlinie.*/, '');
  const prov = id => (A.PROVIDERS[id] ? A.PROVIDERS[id].name : '');
  const legName = l => A.MODES[l.mode].label + (l.line && !/^Pilot/.test(l.line) ? ' ' + l.line : '');

  // Pseudo-QR-Code: zufälliges Muster mit Ecken, ausdrücklich kein gültiges Ticket.
  function qr(seed) {
    let h = 2166136261;
    for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
    const n = 25; let r = '';
    const finder = (x, y) => '<rect x="' + x + '" y="' + y + '" width="7" height="7"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3"/>';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && rnd() > 0.52) r += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    return '<svg class="qr" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" aria-hidden="true"><g fill="#111">' + r + finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + '</g></svg>';
  }

  // ───────────────────────── Verbindungskarten ─────────────────────────
  function strip(it) {
    const total = Math.max(1, it.arr - it.dep);
    return '<div class="strip" aria-hidden="true">' + it.legs.map(l => {
      const m = A.MODES[l.mode];
      const share = Math.max(0.07, (l.arr - l.dep) / total);
      if (l.mode === 'walk') return '<span class="seg-leg walk" style="flex:' + share.toFixed(3) + ' 1 0"></span>';
      const lab = l.line ? shortLine(l.line) : '';
      const dark = l.mode === 'taxi' ? ';color:#222' : '';
      return '<span class="seg-leg" style="flex:' + share.toFixed(3) + ' 1 0;background:' + m.color + dark + '"><span class="ic">' + m.icon + '</span>' + esc(lab) + '</span>';
    }).join('') + '</div>';
  }

  function feederRisk(it) {
    return it.legs.some((l, i) => {
      const n = it.legs[i + 1];
      return n && n.mode === 'long' && ['bike', 'scooter', 'car', 'taxi', 'rufbus', 'shuttle'].includes(A.MODES[l.mode].group);
    });
  }

  function itTags(it) {
    const t = [];
    if (it.tag_fast) t.push('<span class="tag fast">Schnellste</span>');
    if (it.tag_cheap) t.push('<span class="tag cheap">Günstigste</span>');
    if (it.tag_green) t.push('<span class="tag green">Klimafreundlichste</span>');
    if (it.rail.length >= 2) t.push('<span class="tag shield">🛡 Durchgangsticket</span>');
    if (feederRisk(it)) t.push('<span class="tag">Zubringer ohne Anschlussschutz</span>');
    if (it.external.length) t.push('<span class="tag">' + esc(it.external.map(l => l.line).join(', ')) + ' vor Ort kaufen</span>');
    it.delayed.forEach(l => t.push('<span class="tag warn">' + esc(l.line) + ' +' + l.delay + ' min</span>'));
    if (it.guarantee) t.push('<span class="tag warn">Mobilitätsgarantie greift</span>');
    if (it.legs.some(l => l.mode === 'shuttle')) t.push('<span class="tag">Pilotbetrieb</span>');
    return t.length ? '<div class="tags">' + t.join('') + '</div>' : '';
  }

  function itCard(it) {
    A.state.registry[it.id] = it;
    const saved = it.priceNoAbo - it.price;
    const delayedFirst = it.legs[0].delay > 0;
    return '<button class="it-card" data-action="open-it" data-id="' + it.id + '" aria-label="Verbindung ' + F.time(it.dep) + ' bis ' + F.time(it.arr) + ', ' + F.dur(it.duration) + ', ' + F.eur(it.price) + '">' +
      '<div class="it-top"><span class="it-times">' + F.time(it.dep) + (delayedFirst ? ' <span class="delay small">+' + it.legs[0].delay + '</span>' : '') + ' – ' + F.time(it.arr) + '</span>' +
      '<span class="it-dur">' + F.dur(it.duration) + '</span></div>' +
      strip(it) +
      '<div class="it-meta"><span class="price">' + F.eur(it.price) + '</span>' +
      (saved > 0.05 ? '<span><s>' + F.eur(it.priceNoAbo) + '</s> ohne Abo</span>' : '') +
      '<span>' + (it.transfers === 0 ? 'direkt' : it.transfers + ' Umstieg' + (it.transfers > 1 ? 'e' : '')) + '</span>' +
      '<span>🌱 ' + F.kg(it.co2) + ' CO₂</span></div>' +
      itTags(it) + '</button>';
  }

  // ───────────────────────── Planer ─────────────────────────
  function placeOptions(sel) {
    const fav = ['here', 'essenRue', 'rub'];
    const opt = p => '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + '>' + esc(p.name + (p.sub ? ' · ' + p.sub : '')) + '</option>';
    return '<optgroup label="Favoriten">' + fav.map(id => opt(A.place(id))).join('') + '</optgroup>' +
      '<optgroup label="Orte">' + A.PLACES.filter(p => !p.hidden && !fav.includes(p.id)).map(opt).join('') + '</optgroup>';
  }

  const EXAMPLES = [
    { label: '💼 Zur Arbeit', from: 'here', to: 'essenRue' },
    { label: '🇫🇷 Nach Lyon', from: 'here', to: 'lyonVaulx', day: 'sa', time: '07:30' },
    { label: '🎓 Zur Uni', from: 'here', to: 'rub' },
    { label: '🌳 Hattingen', from: 'here', to: 'hattingen' },
    { label: '✈️ Flughafen', from: 'here', to: 'dusFlughafen' },
  ];

  function renderPlan() {
    const p = S.plan;
    const res = (S.result = A.router.plan(p));
    const dis = A.DISRUPTIONS.filter(d => d.days.includes(p.day) && d.severity !== 'info');
    const abos = A.ABOS.filter(a => a.active).map(a => a.name);
    let h = '<div class="page">';
    h += '<h1>Wohin soll es gehen?</h1>';
    if (dis.length) {
      h += '<button class="banner warn" data-action="disruptions"><span class="b-icon">⚠️</span><span><b>' + dis.length + (dis.length === 1 ? ' Meldung ' : ' Meldungen ') + (p.day === 'heute' ? 'heute' : dayLabel(p.day).toLowerCase()) + ' in deiner Region</b>' +
        esc(dis[0].title) + (dis.length > 1 ? ' und weitere' : '') + '. Aus 3 Quellen zusammengeführt.</span></button>';
    }
    h += '<div class="card"><div class="od">' +
      '<div class="field"><span class="field-dot"></span><div style="flex:1;padding-right:44px"><label for="f-from">Start</label><select id="f-from" data-change="from">' + placeOptions(p.from) + '</select></div></div>' +
      '<div class="field"><span class="field-dot to"></span><div style="flex:1;padding-right:44px"><label for="f-to">Ziel</label><select id="f-to" data-change="to">' + placeOptions(p.to) + '</select></div></div>' +
      '<button class="swap" data-action="swap" aria-label="Start und Ziel tauschen">⇅</button></div>' +
      '<div class="when"><div class="seg" role="group" aria-label="Tag">' +
      DAYS.map(d => '<button data-action="day" data-day="' + d.id + '" aria-pressed="' + (p.day === d.id) + '">' + d.label + '</button>').join('') + '</div>' +
      '<label class="small muted" for="f-time">ab</label><input id="f-time" type="time" value="' + p.time + '" data-change="time" step="300"></div></div>';

    h += '<div class="chips scroll" aria-label="Beispiele">' + EXAMPLES.map((e, i) => '<button class="chip" data-action="example" data-i="' + i + '">' + e.label + '</button>').join('') + '</div>';

    h += '<div class="label">Verkehrsmittel</div><div class="seg" role="group" aria-label="Verkehrsmittel">' +
      '<button data-action="pt-only" data-val="1" aria-pressed="' + p.ptOnly + '">🚆 Nur Bus &amp; Bahn</button>' +
      '<button data-action="pt-only" data-val="0" aria-pressed="' + !p.ptOnly + '">🔀 Multimodal</button></div>';
    h += '<div class="chips" style="margin-top:8px">' + A.MODE_FILTERS.map(f => {
      const dis = p.ptOnly && !f.pt;
      return '<button class="chip" data-action="mode" data-mode="' + f.id + '" aria-pressed="' + (p.modes.has(f.id) && !dis) + '"' + (dis ? ' disabled' : '') + '>' + f.icon + ' ' + f.label + '</button>';
    }).join('') + '</div>';

    h += '<div class="label">Worauf legst du Wert?</div><div class="chips">' + A.FOCUS.map(f =>
      '<button class="chip" data-action="focus" data-focus="' + f.id + '" aria-pressed="' + (p.focus === f.id) + '">' + f.label + '</button>').join('') + '</div>';

    h += '<details class="more"' + (p.stepFree || p.maxTransfers >= 0 ? ' open' : '') + '><summary>Weitere Optionen</summary><div class="card flat" style="margin-top:8px">' +
      '<div class="row"><span style="flex:1">♿ Barrierefrei / mit Kinderwagen<div class="small muted">Keine Leihräder und E-Scooter</div></span><label class="switch"><input type="checkbox" data-change="stepfree"' + (p.stepFree ? ' checked' : '') + ' aria-label="Barrierefrei"><span></span></label></div>' +
      '<div class="row" style="margin-top:10px"><label for="f-tr" style="flex:1">Höchstens umsteigen</label><select id="f-tr" data-change="maxtr" class="chip">' +
      [[-1, 'egal'], [0, 'direkt'], [1, '1×'], [2, '2×'], [3, '3×']].map(([v, l]) => '<option value="' + v + '"' + (p.maxTransfers === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></div></div></details>';

    const its = res.itineraries;
    h += '<div class="results-head"><b>' + (its.length ? its.length + ' Verbindungen' : 'Keine Verbindung') + '</b><span class="small muted">sortiert: ' + esc(A.FOCUS.find(f => f.id === p.focus).label) + '</span></div>';
    if (!its.length) {
      h += '<div class="card"><p style="margin:0">Mit den gewählten Verkehrsmitteln und Optionen gibt es keine Verbindung' + (res.filtered ? ' (' + res.filtered + ' Varianten ausgefiltert)' : '') + '.</p>' +
        (p.ptOnly || !p.modes.has('long') ? '<p class="small muted">Tipp: Für weite Reisen den Fernverkehr zulassen.</p>' : '') + '</div>';
    }
    its.forEach(it => { h += itCard(it); });
    h += '<p class="small muted" style="margin:6px 4px">Neutral sortiert nach deinem Fokus, ohne bezahlte Platzierungen. Preise mit deinen Abos: ' + (abos.length ? esc(abos.join(', ')) : 'keine') + '.</p>';
    h += '</div>';
    view.innerHTML = h;
  }

  // ───────────────────────── Verbindungsdetails ─────────────────────────
  function bookTag(l) {
    if (l.booking === 'abo') return '<span class="book-tag bt-abo">Im Abo · ' + esc(l.priceNote) + '</span>';
    if (l.booking === 'extern') return '<span class="book-tag bt-extern">' + F.eur(l.price) + ' · ' + esc(l.priceNote) + '</span>';
    if (l.booking === 'none') return '';
    return '<span class="book-tag bt-app">' + F.eur(l.price) + (l.priceNote ? ' · ' + esc(l.priceNote) : '') + '</span>';
  }

  function timeline(it) {
    let h = '<div class="tl">';
    it.legs.forEach(l => {
      const m = A.MODES[l.mode];
      h += '<div class="tl-leg' + (l.mode === 'walk' ? ' walk' : '') + '" style="--c:' + m.color + '">' +
        '<div class="tl-time">' + F.time(l.dep) + (l.delay ? '<s>' + F.time(l.plannedDep) + '</s>' : '') + '</div><div class="tl-bar"></div>' +
        '<div class="tl-body"><div class="tl-title">' + m.icon + ' ' + esc(legName(l)) + (l.provider ? ' <span class="tl-prov">' + esc(prov(l.provider)) + '</span>' : '') +
        (l.delay ? ' <span class="delay small">+' + l.delay + ' min</span>' : '') + '</div>' +
        '<div class="small">' + esc(l.from) + ' → ' + esc(l.to) + '</div>' +
        '<div class="tl-sub">' + F.dur(l.min) + ' · ' + F.km(l.km) + (l.wait ? ' · Abholung in ca. ' + l.wait + ' min' : '') +
        (['bike', 'scooter'].includes(l.mode) ? ' · Fahrzeug wird reserviert' : '') + '</div>' + bookTag(l) + '</div></div>';
    });
    const last = it.legs[it.legs.length - 1];
    h += '<div class="tl-end"><div class="tl-time">' + F.time(last.arr) + '</div><div><div class="dot"></div></div><div>' + esc(last.to) + '</div></div></div>';
    return h;
  }

  function protectionText(it) {
    const out = [];
    if (it.rail.length >= 2) out.push('🛡 <b>Durchgangsticket für alle Zugabschnitte.</b> Wird ein Anschluss verpasst, besteht Anspruch auf Weiterfahrt oder Erstattung, Betreuung und Entschädigung.');
    else if (it.rail.length === 1) out.push('🛡 Der Zugabschnitt ist ein einzelnes Ticket; ein Anschluss zwischen Zügen entfällt.');
    if (feederRisk(it)) out.push('⚠️ Der Zubringer zum Fernzug ist separat gebucht. Kommt er zu spät, gilt für den Zug kein Anschlussschutz.');
    if (it.sharing.length) out.push('ℹ️ Für Sharing-, Taxi- und Rufbus-Abschnitte gibt es keinen gesetzlichen Anschlussschutz. Bei Verspätung schlägt die App ein neues Fahrzeug vor.');
    if (it.external.length) out.push('ℹ️ ' + esc(it.external.map(l => l.line).join(', ')) + ': Der Stadtverkehr vor Ort lässt sich nicht über die App buchen. Die App leitet zum lokalen Anbieter weiter.');
    return out.map(t => '<p class="small" style="margin:6px 0">' + t + '</p>').join('');
  }

  function openItinerary(id) {
    const it = S.registry[id];
    if (!it) return;
    let h = '<h3>' + esc(R(it.from)) + ' → ' + esc(R(it.to)) + '</h3>' +
      '<div class="small muted">' + dayLabel(S.plan.day) + ', ' + F.time(it.dep) + ' – ' + F.time(it.arr) + ' · ' + it.providers.length + ' Anbieter</div>' +
      '<div class="sum-grid"><div><b>' + F.dur(it.duration) + '</b><span>Dauer</span></div><div><b>' + F.eur(it.price) + '</b><span>Preis</span></div>' +
      '<div><b>' + F.kg(it.co2) + '</b><span>CO₂</span></div><div><b>' + it.transfers + '</b><span>Umstiege</span></div></div>';
    if (it.guarantee) {
      const g = it.guarantee;
      h += '<div class="banner warn"><span class="b-icon">⏱️</span><span><b>' + esc(g.leg.line) + ' fährt ' + g.leg.delay + ' Minuten später ab.</b>' +
        'Ab 20 Minuten Verspätung darfst du nach der Mobilitätsgarantie NRW auf Taxi oder Sharing ausweichen. Erstattet werden bis zu ' + g.cap + ' €.' +
        '<br><button class="btn small" style="margin-top:8px" data-action="guarantee-taxi" data-id="' + it.id + '">🚕 Taxi buchen &amp; Erstattung vorbereiten</button></span></div>';
    } else {
      it.delayed.forEach(l => {
        const d = A.DISRUPTIONS.find(x => x.id === l.disruption);
        h += '<div class="banner amber"><span class="b-icon">⚠️</span><span><b>' + esc(d.title) + '</b>' + esc(d.text) + ' <span class="muted">Quelle: ' + esc(d.source) + '</span></span></div>';
      });
    }
    h += timeline(it);
    h += '<div class="card flat">' + protectionText(it) + '</div>';
    const savedCo2 = it.co2Saved;
    h += '<div class="card flat small">Mit dem eigenen Auto: etwa ' + F.kg(it.carCo2) + ' CO₂ und ' + F.eur(it.carCost) + ' Kosten (0,35 €/km). ' +
      (savedCo2 > 50 ? 'Diese Verbindung spart <b>' + F.kg(savedCo2) + ' CO₂</b> und bringt <b>' + pointsFor(it) + ' Punkte</b>.' : 'Für diese Verbindung gibt es keine Punkte.') + '</div>';
    h += '<button class="btn" data-action="book" data-id="' + it.id + '">Weiter zur Buchung · ' + F.eur(it.price) + '</button>';
    openSheet(h, 'Verbindungsdetails');
  }
  const R = p => (p.sub ? p.name + ' (' + p.sub + ')' : p.name);

  function pointsFor(it) {
    if (it.legs.every(l => ['car', 'taxi', 'walk'].includes(l.mode))) return 0;
    return Math.min(250, Math.round(10 + it.co2Saved / 100));
  }

  // ───────────────────────── Buchung ─────────────────────────
  function openBooking(id) {
    const it = S.registry[id];
    const groups = {};
    it.legs.filter(l => l.booking !== 'none').forEach(l => {
      const k = l.booking === 'abo' ? '_abo' : l.provider;
      (groups[k] = groups[k] || []).push(l);
    });
    let h = '<h3>Buchung prüfen</h3><p class="small muted" style="margin-top:0">Eine Buchung für ' + it.providers.length + ' Anbieter. Es wird nichts berechnet, das ist eine Demo.</p>';
    Object.keys(groups).forEach(k => {
      const legs = groups[k];
      const sum = legs.reduce((s, l) => s + l.price, 0);
      const title = k === '_abo' ? 'Im Abo enthalten' : prov(k);
      const how = k === '_abo' ? 'Kein Ticket nötig, das Deutschlandticket gilt.' :
        legs[0].booking === 'extern' ? 'Weiterleitung zum Anbieter vor Ort (nicht über die App buchbar)' :
        ['bike', 'scooter', 'car'].includes(legs[0].mode) ? 'Fahrzeug wird 10 Minuten vor Abfahrt reserviert' :
        ['taxi', 'rufbus', 'shuttle', 'rideshare'].includes(legs[0].mode) ? 'Fahrt wird angefragt und bestätigt' : 'Ticket wird in der App ausgestellt';
      h += '<div class="list-item"><span class="li-icon">' + A.MODES[legs[0].mode].icon + '</span><div class="li-main"><b>' + esc(title) + '</b><div class="small muted">' +
        esc(legs.map(legName).join(', ')) + '</div><div class="small">' + esc(how) + '</div></div><b>' + F.eur(sum) + '</b></div>';
    });
    if (S.pendingGuarantee && S.pendingGuarantee.it === id) {
      const g = S.pendingGuarantee;
      h += '<div class="banner ok"><span class="b-icon">🧾</span><span><b>Erstattungsantrag wird vorbereitet</b>Mobilitätsgarantie wegen ' + esc(g.line) + ' (+' + g.delay + ' min): bis zu ' + g.cap + ' € werden erstattet.</span></div>';
    }
    h += '<div class="row" style="margin:12px 0"><span>Gesamt</span><span class="spacer"></span><b style="font-size:18px">' + F.eur(it.price) + '</b></div>' +
      '<p class="small muted">Abrechnung über dein Anschluss-Konto. Die einzelnen Anbieter erhalten nur die Daten, die sie für ihre Fahrt brauchen.</p>' +
      '<button class="btn" data-action="confirm-book" data-id="' + id + '">Jetzt buchen (Demo)</button>';
    openSheet(h, 'Buchung');
  }

  function confirmBooking(id) {
    const it = S.registry[id];
    const pts = pointsFor(it);
    const b = { id: 'B' + (1000 + S.bookings.length + 1), it, day: S.plan.day, points: pts, status: 'Gebucht' };
    S.bookings.unshift(b);
    S.points += pts;
    let claim = '';
    if (S.pendingGuarantee && S.pendingGuarantee.it === id) {
      const g = S.pendingGuarantee;
      S.claims.unshift({ id: 'MG-' + (2400 + S.claims.length), line: g.line, delay: g.delay, amount: Math.min(g.cap, it.price), cap: g.cap, status: 'Entwurf' });
      S.pendingGuarantee = null;
      claim = '<div class="banner ok"><span class="b-icon">🧾</span><span><b>Erstattungsantrag angelegt</b>Du findest ihn unter Tickets. Die Verspätung ist aus den Echtzeitdaten schon eingetragen.</span></div>';
    }
    openSheet('<div style="text-align:center;padding:10px 0"><div style="font-size:48px">✅</div><h3 style="margin:6px 0">Gebucht</h3>' +
      '<p class="muted">' + esc(R(it.from)) + ' → ' + esc(R(it.to)) + '<br>' + dayLabel(b.day) + ', ' + F.time(it.dep) + '</p>' +
      (pts ? '<p><b>+' + pts + ' Punkte</b> für ' + F.kg(it.co2Saved) + ' eingespartes CO₂</p>' : '') + '</div>' + claim +
      '<button class="btn" data-action="tab" data-tab="tickets">Zu meinen Tickets</button>', 'Buchung bestätigt');
  }

  function guaranteeTaxi(id) {
    const it = S.registry[id];
    const T = A.parseTime(S.plan.time);
    const taxi = A.router.candidates(it.from.id, it.to.id, T, S.plan.day).find(x => x.legs.length === 1 && x.legs[0].mode === 'taxi');
    if (!taxi) { toast('Für diese Strecke gibt es kein Taxi-Angebot.'); return; }
    S.registry[taxi.id] = taxi;
    S.pendingGuarantee = { it: taxi.id, line: it.guarantee.leg.line, delay: it.guarantee.leg.delay, cap: it.guarantee.cap };
    openBooking(taxi.id);
  }

  // ───────────────────────── Tickets & Abos ─────────────────────────
  function renderTickets() {
    let h = '<div class="page"><h1>Tickets &amp; Abos</h1>';
    const dt = A.abo('dticket');
    if (dt.active) {
      h += '<button class="ticket dt" data-action="show-qr" data-title="Deutschlandticket" data-seed="dticket" style="width:100%;text-align:left;border:0">' +
        '<div class="t-qr">' + qr('dticket') + '</div><div class="t-sub">Abo · Dezember 2026</div><div class="t-name">Deutschlandticket</div>' +
        '<div class="t-sub" style="margin-top:14px">Alex Beispiel · gültig bis 31.12.2026</div><div class="t-sub">Zum Vorzeigen antippen</div></button>';
    }
    h += '<h2>Gebuchte Fahrten</h2>';
    if (!S.bookings.length) h += '<div class="card small muted">Noch keine Fahrten gebucht. Plane eine Verbindung oder frag den Assistenten.</div>';
    S.bookings.forEach(b => {
      const it = b.it;
      const live = it.delayed.length ? '<span class="delay">' + esc(it.delayed.map(l => l.line + ' +' + l.delay).join(', ')) + '</span>' : '<span style="color:var(--brand)">pünktlich</span>';
      h += '<div class="card"><div class="booking"><b>' + esc(R(it.from)) + ' → ' + esc(R(it.to)) + '</b><b>' + F.eur(it.price) + '</b>' +
        '<span class="small muted">' + dayLabel(b.day) + ', ' + F.time(it.dep) + ' – ' + F.time(it.arr) + ' · ' + b.id + '</span><span class="small">' + live + '</span></div>' +
        strip(it) + '<div class="row" style="margin-top:10px"><button class="btn small secondary" data-action="open-booking-tickets" data-id="' + b.id + '">Tickets anzeigen</button>' +
        '<button class="btn small secondary" data-action="open-it" data-id="' + it.id + '">Verlauf</button></div></div>';
    });
    if (S.claims.length) {
      h += '<h2>Erstattungen</h2>';
      S.claims.forEach(c => {
        h += '<div class="card"><div class="row"><span class="li-icon">🧾</span><div style="flex:1"><b>Mobilitätsgarantie NRW</b><div class="small muted">' + c.id + ' · ' + esc(c.line) + ' +' + c.delay + ' min · max. ' + c.cap + ' €</div></div><b>' + F.eur(c.amount) + '</b></div>' +
          (c.status === 'Entwurf' ? '<p class="small">Verspätung, Taxibeleg und Ticket sind schon eingetragen. Der Antrag muss innerhalb von 14 Tagen gestellt werden.</p><button class="btn small" data-action="claim-send" data-id="' + c.id + '">Antrag absenden (Demo)</button>'
            : '<p class="small" style="color:var(--brand);margin-bottom:0">✓ Eingereicht, Bearbeitung durch den Verkehrsverbund</p>') + '</div>';
      });
    }
    const sum = A.ABOS.filter(a => a.active).reduce((s, a) => s + a.price, 0);
    h += '<h2>Meine Abos · ' + F.eur(sum) + ' / Monat</h2>';
    A.ABOS.forEach(a => {
      h += '<div class="card"><div class="abo" style="--c:' + a.color + '"><div class="bar"></div><div><div class="abo-name">' + esc(a.name) + '</div>' +
        '<div class="small muted">' + esc(a.provider) + ' · ' + F.eur(a.price) + '/Monat' + (a.since && a.active ? ' · ' + a.since : '') + '</div>' +
        '<div class="small" style="margin-top:4px">' + esc(a.desc) + '</div>' +
        (a.active && a.minutes ? '<div class="meter"><i style="width:' + Math.round(a.used / a.minutes * 100) + '%"></i></div><div class="small muted">' + a.used + ' von ' + a.minutes + ' Freiminuten genutzt</div>' : '') +
        (a.active && a.usage ? '<div class="small muted" style="margin-top:4px">' + a.usage.value + ' ' + esc(a.usage.label) + '</div>' : '') +
        '</div><label class="switch"><input type="checkbox" data-change="abo" data-id="' + a.id + '"' + (a.active ? ' checked' : '') + ' aria-label="' + esc(a.name) + ' aktiv"><span></span></label></div></div>';
    });
    h += '<div class="banner info"><span class="b-icon">💡</span><span><b>Abo-Check für November</b>Du bist 9-mal Leihrad gefahren, im Schnitt 22 Minuten. Mit dem Pedalwerk-Jahresabo (6 €) hättest du etwa 12 € gespart. Die Empfehlung beruht nur auf deinen Fahrten in der App.</span></div>';
    h += '<p class="small muted">Alle Abos sind monatlich kündbar (Mock). Änderungen wirken sofort auf die Preise im Planer.</p></div>';
    view.innerHTML = h;
  }

  function showBookingTickets(bid) {
    const b = S.bookings.find(x => x.id === bid);
    if (!b) return;
    let h = '<h3>Tickets ' + b.id + '</h3><p class="small muted" style="margin-top:0">' + esc(R(b.it.from)) + ' → ' + esc(R(b.it.to)) + '</p>';
    b.it.legs.filter(l => l.booking !== 'none').forEach((l, i) => {
      h += '<div class="card flat"><div class="row"><span class="li-icon">' + A.MODES[l.mode].icon + '</span><div style="flex:1"><b>' + esc(legName(l)) + '</b><div class="small muted">' + esc(prov(l.provider)) + ' · ' + F.time(l.dep) + ' ' + esc(l.from) + '</div></div></div>';
      if (l.booking === 'abo') h += '<p class="small" style="margin-bottom:0">Gilt mit deinem Deutschlandticket.</p>';
      else if (l.booking === 'extern') h += '<p class="small" style="margin-bottom:0">Ticket beim Anbieter vor Ort kaufen. <button class="link" data-action="toast" data-msg="Im Prototyp gibt es keine Weiterleitung.">Zum Anbieter</button></p>';
      else if (['bike', 'scooter', 'car'].includes(l.mode)) h += '<p class="small" style="margin-bottom:0">Reservierung startet 10 Minuten vor ' + F.time(l.dep) + '. Entsperren per App am Fahrzeug.</p>';
      else if (['taxi', 'rufbus', 'shuttle', 'rideshare'].includes(l.mode)) h += '<p class="small" style="margin-bottom:0">Fahrt bestätigt. Abholung ' + F.time(l.dep) + ', ' + esc(l.from) + '.</p>';
      else h += '<div class="qr-wrap">' + qr(b.id + i) + '<div class="stamp">MUSTER</div></div>';
      h += '</div>';
    });
    openSheet(h, 'Tickets');
  }

  // ───────────────────────── Profil / Gamification ─────────────────────────
  function ring(done, goal) {
    const r = 38, c = 2 * Math.PI * r, f = Math.min(1, done / goal);
    return '<svg class="ring" viewBox="0 0 92 92" aria-label="' + done + ' von ' + goal + ' Tagen"><circle cx="46" cy="46" r="' + r + '" fill="none" stroke="var(--card-2)" stroke-width="9"/>' +
      '<circle cx="46" cy="46" r="' + r + '" fill="none" stroke="var(--brand)" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 46 46)"/>' +
      '<text x="46" y="44" text-anchor="middle" font-size="22">' + done + '/' + goal + '</text><text x="46" y="61" text-anchor="middle" font-size="10" fill="var(--muted)" style="font-weight:600">Tage</text></svg>';
  }

  function renderProfile() {
    const U = A.USER;
    const done = U.week.days.filter(d => d.s === 'ok').length;
    const maxKm = Math.max(...U.kmByMode.map(k => k.km));
    let h = '<div class="page"><div class="profile-head"><div class="avatar">' + U.initials + '</div><div><b style="font-size:17px">' + esc(U.name) + '</b><div class="small muted">Mitglied seit 2024 · Ruhrgebiet</div></div>' +
      '<span class="points-pill">⭐ ' + F.num(S.points) + '</span></div>';

    h += '<div class="card"><div class="goal">' + ring(done, U.week.goal) + '<div><b>Wochenziel: 5 Tage ohne eigenes Auto</b>' +
      '<div class="small muted" style="margin-top:2px">Zwei Tage mit Auto sind eingeplant. Noch ' + Math.max(0, U.week.goal - done) + ' Tag bis zum Ziel.</div>' +
      '<div class="small" style="margin-top:6px">🔥 <b>' + U.streakWeeks + ' Wochen</b> in Folge geschafft · 🛟 ' + U.shields + ' Serienschutz</div></div></div>' +
      '<div class="week">' + U.week.days.map(d => '<div class="' + d.s + '">' + d.d + '<span>' + (d.m || '') + '</span></div>').join('') + '</div>' +
      '<p class="small muted" style="margin:10px 0 0">Ein verpasstes Wochenziel beendet die Serie nicht sofort: Der Serienschutz überbrückt eine Woche, etwa bei Krankheit oder Regen.</p></div>';

    h += '<h2>Dieser Monat</h2><div class="stats">' +
      '<div class="stat"><b>' + F.num(U.month.co2Kg).replace('.', ',') + ' kg</b><span>CO₂ gespart ggü. Auto</span></div>' +
      '<div class="stat"><b>' + U.month.moneyEur + ' €</b><span>gespart ggü. Auto (0,35 €/km)</span></div>' +
      '<div class="stat"><b>' + U.month.trips + '</b><span>Wege</span></div>' +
      '<div class="stat"><b>' + U.month.km + ' km</b><span>unterwegs</span></div></div>';

    h += '<div class="card bars" style="margin-top:10px"><b class="small">Kilometer nach Verkehrsmittel</b>' + U.kmByMode.map(k => {
      const m = A.MODES[k.mode];
      return '<div class="b-row"><span>' + m.icon + ' ' + m.label + '</span><span class="b-track"><i style="width:' + Math.round(k.km / maxKm * 100) + '%;background:' + m.color + '"></i></span><span>' + k.km + ' km</span></div>';
    }).join('') + '<button class="link small" data-action="co2-info" style="margin-top:6px">So rechnet die App</button></div>';

    h += '<h2>Abzeichen</h2><div class="badges">' + U.badges.map(b => '<button class="badge' + (b.earned ? '' : ' locked') + '" data-action="toast" data-msg="' + esc(b.name + ': ' + b.desc + (b.earned ? ' ✓' : ' (noch offen)')) + '"><span class="bi">' + b.icon + '</span>' + esc(b.name) + '</button>').join('') + '</div>';

    h += '<h2>Punkte einlösen</h2><div class="card">' + U.rewards.map(r => '<div class="list-item"><span class="li-icon">' + r.icon + '</span><div class="li-main">' + esc(r.name) + '<div class="small muted">' + F.num(r.cost) + ' Punkte</div></div>' +
      '<button class="btn small' + (S.points < r.cost ? ' secondary' : '') + '" data-action="redeem" data-id="' + r.id + '"' + (S.points < r.cost ? ' disabled' : '') + '>Einlösen</button></div>').join('') +
      '<p class="small muted" style="margin:8px 0 0">Gutscheine von Partnern aus der Region (Mock).</p></div>';

    h += '<h2>Erkannte Wege</h2><div class="card">' + U.history.map((t, i) => '<div class="list-item"><span class="li-icon">' + t.modes.map(m => A.MODES[m].icon).join('') + '</span><div class="li-main"><div class="small muted">' + esc(t.when) + ' · ' + F.km(t.km) + ' · Sicherheit ' + t.conf + ' %</div>' +
      esc(t.text) + (t.note ? '<div class="small muted">' + esc(t.note) + '</div>' : '') + '</div>' +
      (t.unsure ? '<button class="btn small secondary" data-action="fix-trip" data-i="' + i + '">Korrigieren</button>' : '<b class="small" style="white-space:nowrap">' + (t.points ? '+' + t.points + ' P' : '–') + '</b>') + '</div>').join('') +
      '<p class="small muted" style="margin:8px 0 0">Autofahrten geben keine Punkte, aber auch keinen Abzug. So gibt es keinen Grund, die Erkennung abzuschalten.</p></div>';

    const P = U.privacy;
    const sw = (key, title, sub) => '<div class="list-item"><div class="li-main">' + title + '<div class="small muted">' + sub + '</div></div><label class="switch"><input type="checkbox" data-change="privacy" data-key="' + key + '"' + (P[key] ? ' checked' : '') + ' aria-label="' + esc(title) + '"><span></span></label></div>';
    h += '<h2>Datenschutz</h2><div class="card">' +
      sw('onDevice', 'Wegeerkennung auf dem Gerät', 'Bewegungsdaten verlassen das Handy nicht, nur die Punkte werden übertragen.') +
      sw('shareStats', 'Anonyme Statistik für den Verkehrsverbund', 'Hilft bei der Angebotsplanung.') +
      sw('leaderboard', 'In Bestenlisten anzeigen', 'Vergleich mit Kolleg:innen und Nachbarschaft.') + '</div>';
    h += '<p class="small muted" style="margin:14px 4px">Prototyp zum Artikel „Vereinheitlichte Mobilität“. Alle Daten sind erfunden; die App verbindet sich mit keinem Dienst.</p></div>';
    view.innerHTML = h;
  }

  function co2Info() {
    const rows = Object.values(A.MODES).filter(m => m.co2 >= 0).sort((a, b) => a.co2 - b.co2)
      .map(m => '<div class="row small" style="padding:4px 0"><span>' + m.icon + ' ' + m.label + '</span><span class="spacer"></span><b>' + m.co2 + ' g/km</b></div>').join('');
    openSheet('<h3>So rechnet die App</h3><p class="small">Für jeden Weg schätzt die App die Emissionen pro Personenkilometer und vergleicht sie mit derselben Strecke im eigenen Auto (' + A.CAR_BASELINE.co2 + ' g/km). Die Differenz ist das „gesparte“ CO₂.</p>' +
      rows + '<p class="small muted">Die Werte im Prototyp sind gerundete Beispielwerte, keine amtlichen Faktoren. Die App weiß nicht, ob du den Weg sonst wirklich mit dem Auto gefahren wärst; die Ersparnis ist deshalb eine Obergrenze.</p>', 'CO₂-Berechnung');
  }

  function fixTrip(i) {
    const t = A.USER.history[i];
    openSheet('<h3>Weg korrigieren</h3><p class="small muted" style="margin-top:0">' + esc(t.when) + ' · ' + F.km(t.km) + '</p><p class="small">Die Erkennung war sich unsicher. Womit warst du unterwegs?</p><div class="chips">' +
      ['bus', 'tram', 'bike', 'car', 'walk'].map(m => '<button class="chip" data-action="fix-trip-set" data-i="' + i + '" data-mode="' + m + '">' + A.MODES[m].icon + ' ' + (m === 'car' ? 'Auto' : A.MODES[m].label) + '</button>').join('') + '</div>' +
      '<p class="small muted">Korrekturen bleiben auf dem Gerät und verbessern die Erkennung.</p>', 'Weg korrigieren');
  }

  function disruptionsSheet() {
    const list = A.DISRUPTIONS.map(d => '<div class="list-item"><span class="li-icon">' + (d.severity === 'high' ? '🔴' : d.severity === 'medium' ? '🟠' : d.severity === 'low' ? '🟡' : 'ℹ️') + '</span><div class="li-main"><b>' + esc(d.title) + '</b><div class="small">' + esc(d.text) + '</div>' +
      '<div class="small muted">' + esc(d.source) + ' · gilt: ' + d.days.map(dayLabel).join(', ') + '</div></div></div>').join('');
    openSheet('<h3>Störungen &amp; Baustellen</h3><p class="small muted" style="margin-top:0">Zusammengeführt aus den Meldungen von Regionalverkehr, Fernverkehr und Verkehrsbetrieben. Der Planer rechnet Verspätungen automatisch ein.</p>' + list, 'Störungen');
  }

  // ───────────────────────── Navigation ─────────────────────────
  function render() {
    view.classList.toggle('map-mode', S.tab === 'map');
    document.querySelectorAll('.tab[data-tab]').forEach(b => b.setAttribute('aria-current', b.dataset.tab === S.tab ? 'page' : 'false'));
    if (S.tab === 'plan') renderPlan();
    else if (S.tab === 'map') A.map.render(view);
    else if (S.tab === 'tickets') renderTickets();
    else if (S.tab === 'profile') renderProfile();
  }
  function go(tab) {
    if (A.map && A.map.leave && S.tab === 'map' && tab !== 'map') A.map.leave();
    S.tab = tab; closeSheet(); render(); view.scrollTop = 0;
  }

  // ───────────────────────── Ereignisse ─────────────────────────
  const actions = (A.actions = A.actions || {});
  Object.assign(actions, {
    'tab': el => go(el.dataset.tab),
    'close-sheet': () => closeSheet(),
    'toast': el => toast(el.dataset.msg),
    'swap': () => { const p = S.plan; [p.from, p.to] = [p.to, p.from]; renderPlan(); },
    'day': el => { S.plan.day = el.dataset.day; renderPlan(); },
    'pt-only': el => { S.plan.ptOnly = el.dataset.val === '1'; renderPlan(); },
    'mode': el => { const m = el.dataset.mode, s = S.plan.modes; s.has(m) ? s.delete(m) : s.add(m); renderPlan(); },
    'focus': el => { S.plan.focus = el.dataset.focus; renderPlan(); },
    'example': el => {
      const e = EXAMPLES[+el.dataset.i];
      Object.assign(S.plan, { from: e.from, to: e.to, day: e.day || 'heute', time: e.time || S.plan.time });
      renderPlan();
      const r = $('.results-head'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    'disruptions': () => disruptionsSheet(),
    'open-it': el => openItinerary(el.dataset.id),
    'book': el => openBooking(el.dataset.id),
    'confirm-book': el => confirmBooking(el.dataset.id),
    'guarantee-taxi': el => guaranteeTaxi(el.dataset.id),
    'show-qr': el => openSheet('<h3>' + esc(el.dataset.title) + '</h3><p class="small muted" style="margin-top:0">Alex Beispiel · Dezember 2026</p><div class="qr-wrap">' + qr(el.dataset.seed) + '<div class="stamp">MUSTER</div></div><p class="small muted" style="text-align:center">Musterticket aus dem Prototyp, nicht gültig.</p>', 'Ticket'),
    'open-booking-tickets': el => showBookingTickets(el.dataset.id),
    'claim-send': el => { const c = S.claims.find(x => x.id === el.dataset.id); c.status = 'Eingereicht'; renderTickets(); toast('Antrag eingereicht (Demo)'); },
    'redeem': el => {
      const r = A.USER.rewards.find(x => x.id === el.dataset.id);
      if (S.points < r.cost) return;
      S.points -= r.cost; renderProfile();
      openSheet('<div style="text-align:center"><div style="font-size:44px">' + r.icon + '</div><h3 style="margin:6px 0">' + esc(r.name) + '</h3><p class="muted small">Gutscheincode</p><p style="font:700 22px ui-monospace,monospace;letter-spacing:2px">DEMO-' + Math.random().toString(36).slice(2, 7).toUpperCase() + '</p><p class="small muted">Musterbeleg aus dem Prototyp, nicht einlösbar.</p></div>', 'Gutschein');
    },
    'co2-info': () => co2Info(),
    'fix-trip': el => fixTrip(+el.dataset.i),
    'fix-trip-set': el => {
      const t = A.USER.history[+el.dataset.i], m = el.dataset.mode;
      t.modes = [m]; t.conf = 100; t.unsure = false; t.text = 'Korrigiert: ' + (m === 'car' ? 'Auto' : A.MODES[m].label);
      t.points = m === 'car' ? 0 : 10; if (m !== 'car') S.points += 10;
      closeSheet(); renderProfile(); toast('Danke! Weg korrigiert.');
    },
    'chat-open': () => A.chat.open(),
  });

  const changes = (A.changes = A.changes || {});
  Object.assign(changes, {
    'from': el => { S.plan.from = el.value; renderPlan(); },
    'to': el => { S.plan.to = el.value; renderPlan(); },
    'time': el => { if (el.value) { S.plan.time = el.value; renderPlan(); } },
    'stepfree': el => { S.plan.stepFree = el.checked; renderPlan(); },
    'maxtr': el => { S.plan.maxTransfers = +el.value; renderPlan(); },
    'abo': el => { const a = A.abo(el.dataset.id); a.active = el.checked; renderTickets(); toast(a.name + (a.active ? ' aktiviert' : ' pausiert') + ' · Preise neu berechnet'); },
    'privacy': el => { A.USER.privacy[el.dataset.key] = el.checked; toast('Einstellung gespeichert (nur in dieser Sitzung)'); },
  });

  root.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.action];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  root.addEventListener('change', e => {
    const el = e.target.closest('[data-change]');
    if (el && changes[el.dataset.change]) changes[el.dataset.change](el, e);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if ($('#sheet-root').classList.contains('open')) closeSheet();
    else if (!$('#chat').hidden) A.chat.close();
  });

  function tick() { const d = new Date(); $('#clock').textContent = hhmm(d.getHours() * 60 + d.getMinutes()); }
  tick(); setInterval(tick, 20000);

  A.ui = { openSheet, closeSheet, toast, go, esc, itCard, strip, openItinerary, qr, dayLabel, render,
    setPlan(params) { Object.assign(S.plan, params); go('plan'); } };

  document.addEventListener('DOMContentLoaded', render);
})();
