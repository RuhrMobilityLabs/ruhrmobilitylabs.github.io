// "AI" travel assistant of the prototype. There is no language model here:
// a small rule-based parser turns the message into router parameters, the
// mock router computes the connections, and the answer only repeats what the
// router returned. That mirrors the division of labour described in the
// article (the language model translates, the router calculates).
(function () {
  'use strict';
  const A = window.Anschluss;
  const F = A.fmt;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const el = document.getElementById('chat');
  let log, input, started = false, lastParams = null;

  const SUGGESTIONS = [
    'Samstagvormittag nach Lyon, mit Kinderwagen, höchstens zweimal umsteigen',
    'Morgen um 8 schnell zur Arbeit',
    'Günstig nach Köln, gern mit dem Rad zum Bahnhof',
    'Nur Bus und Bahn zur Uni',
    'Gibt es gerade Störungen?',
    'Wie viel CO₂ habe ich gespart?',
    'Welches Abo lohnt sich für mich?',
  ];

  function build() {
    el.innerHTML = '<div class="chat-head"><button class="link" data-action="chat-close" aria-label="Assistent schließen" style="font-size:22px;padding:0 6px">←</button>' +
      '<span class="ai-orb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3l1.9 4.9L18 10l-5.1 2.1L11 17l-1.9-4.9L4 10l5.1-2.1z"/></svg></span>' +
      '<div style="flex:1"><b>Reiseassistent</b><span class="small muted">Demo · regelbasiert, ohne echte KI</span></div></div>' +
      '<div class="chat-log" id="chat-log" aria-live="polite"></div>' +
      '<div class="chat-foot"><div class="chips scroll">' + SUGGESTIONS.map(s => '<button class="chip" data-action="chat-say" data-text="' + esc(s) + '">' + esc(s) + '</button>').join('') + '</div>' +
      '<form class="chat-form" autocomplete="off"><input id="chat-in" placeholder="Beschreib deine Fahrt …" aria-label="Nachricht an den Assistenten" maxlength="300">' +
      '<button type="submit" aria-label="Senden">➤</button></form></div>';
    log = el.querySelector('#chat-log');
    input = el.querySelector('#chat-in');
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); send(input.value); });
  }

  function add(html, who, wide) {
    const d = document.createElement('div');
    d.className = 'msg ' + who + (wide ? ' wide' : '');
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  function send(text) {
    text = (text || '').trim();
    if (!text) return;
    input.value = '';
    add(esc(text), 'user');
    const typing = add('<span class="typing" aria-label="Assistent schreibt"><span></span><span></span><span></span></span>', 'bot');
    setTimeout(() => { typing.remove(); answer(text); }, 650 + Math.random() * 400);
  }

  // ───── Verstehen ─────
  function findPlaces(t) {
    const hits = [];
    A.PLACES.filter(p => !p.hidden).forEach(p => {
      [p.name.toLowerCase(), ...p.aliases].forEach(a => {
        const re = new RegExp('(^|[^a-zäöüß])(' + escRe(a) + ')(?=$|[^a-zäöüß])', 'g');
        let m;
        while ((m = re.exec(t))) hits.push({ p, idx: m.index + m[1].length, len: a.length });
      });
    });
    hits.sort((a, b) => b.len - a.len);
    const taken = [];
    const out = [];
    hits.forEach(h => {
      if (taken.some(r => h.idx < r[1] && h.idx + h.len > r[0])) return;
      taken.push([h.idx, h.idx + h.len]);
      out.push(h);
    });
    return out.sort((a, b) => a.idx - b.idx);
  }

  function parse(text) {
    const t = text.toLowerCase();
    const P = A.state.plan;
    const q = { from: null, to: null, day: P.day, time: null, focus: null, stepFree: false, maxTransfers: -1, ptOnly: false, modes: new Set(P.modes), prefer: null, notes: [] };
    // Orte
    const home = /nach hause|heimweg|heimfahren/.test(t);
    const hits = findPlaces(t);
    hits.forEach(h => {
      const before = t.slice(0, h.idx).trim().split(/\s+/).pop();
      h.role = ['von', 'ab', 'aus'].includes(before) ? 'from' : ['nach', 'zur', 'zum', 'zu', 'bis', 'in', 'richtung', 'an'].includes(before) ? 'to' : null;
    });
    const toHit = hits.find(h => h.role === 'to') || hits.filter(h => !h.role).pop();
    const fromHit = hits.find(h => h.role === 'from') || hits.find(h => !h.role && h !== toHit);
    if (home) {
      q.to = 'here';
      q.from = fromHit && fromHit.p.id !== 'here' ? fromHit.p.id : toHit && toHit.p.id !== 'here' ? toHit.p.id : 'essenRue';
      if (!fromHit && !toHit) q.notes.push('Ich nehme an, du startest bei der Arbeit.');
    } else {
      q.to = toHit ? toHit.p.id : null;
      q.from = fromHit ? fromHit.p.id : 'here';
    }
    // Tag und Uhrzeit
    if (/morgen(?!s)/.test(t) && !/morgens/.test(t)) q.day = 'morgen';
    if (/samstag|wochenende|\bsa\b/.test(t)) q.day = 'sa';
    if (/heute/.test(t)) q.day = 'heute';
    if (/sonntag|montag|dienstag|mittwoch|donnerstag|freitag/.test(t)) q.notes.push('Die Demo kennt nur heute, morgen und Samstag; ich nehme ' + A.ui.dayLabel(q.day) + '.');
    let m = t.match(/(\d{1,2})[:.](\d{2})/) || t.match(/(?:um|ab|gegen)\s+(\d{1,2})(?:\s*uhr)?/) || t.match(/(\d{1,2})\s*uhr/);
    if (m) {
      let h = +m[1]; const mi = m[2] ? +m[2] : 0;
      if (/abend|nachmittag/.test(t) && h < 12) h += 12;
      if (h < 24 && mi < 60) q.time = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0');
    } else if (/nachmittag/.test(t)) q.time = '15:00';
    else if (/vormittag/.test(t)) q.time = '09:30';
    else if (/mittag/.test(t)) q.time = '12:00';
    else if (/früh|morgens|morgen früh/.test(t)) q.time = '07:00';
    else if (/abend/.test(t)) q.time = '19:00';
    else if (/nacht/.test(t)) q.time = '23:00';
    else if (/jetzt|sofort|gleich/.test(t)) { const d = new Date(); q.time = String(d.getHours()).padStart(2, '0') + ':' + String(Math.ceil(d.getMinutes() / 5) * 5 % 60).padStart(2, '0'); }
    if (/ankomm|ankunft|da sein|spätestens/.test(t) && q.time) q.notes.push('Ankunftszeiten kann die Demo noch nicht; ich suche ab ' + q.time + ' Uhr.');
    // Fokus
    if (/schnell|eilig|zügig/.test(t)) q.focus = 'fastest';
    else if (/günstig|billig|preiswert|spar|wenig geld|kostenlos/.test(t)) q.focus = 'cheapest';
    else if (/klima|co2|co₂|umwelt|grün|nachhaltig|öko/.test(t)) q.focus = 'green';
    else if (/wenig umst|ohne umst|direkt/.test(t)) q.focus = 'transfers';
    // Umstiege
    const nums = { ein: 1, einmal: 1, eins: 1, zwei: 2, zweimal: 2, drei: 3, dreimal: 3 };
    m = t.match(/(?:höchstens|maximal|max\.?|nicht mehr als)\s*(\d|einmal|ein|zweimal|zwei|dreimal|drei)\s*(?:mal|x|×)?\s*umst/);
    if (m) q.maxTransfers = /\d/.test(m[1]) ? +m[1] : nums[m[1]];
    if (/ohne umsteigen/.test(t)) q.maxTransfers = 0;
    // Bedürfnisse und Verkehrsmittel
    if (/kinderwagen|rollstuhl|rollator|barrierefrei|koffer|gepäck/.test(t)) q.stepFree = true;
    if (/nur (bus|bahn|öpnv|öffentlich)|ohne auto|kein auto|nur mit bus/.test(t)) q.ptOnly = true;
    const modeWords = [['bike', /\b(leih)?rad\b|fahrrad|bike/], ['scooter', /scooter|roller/], ['car', /carsharing|teilwagen|mietauto/], ['taxi', /taxi/], ['rufbus', /rufbus|holmich|on.?demand/], ['shuttle', /shuttle|autonom/], ['rideshare', /mitfahr/], ['long', /fernzug|fernverkehr|\bte\b/]];
    modeWords.forEach(([id, re]) => {
      const neg = new RegExp('(ohne|kein|keine|keinen|nicht mit dem?)\\s+(e-)?(' + re.source + ')');
      if (neg.test(t)) { q.modes.delete(id); q.notes.push(A.MODE_FILTERS.find(f => f.id === id).label + ' ausgeschlossen.'); }
      else if (re.test(t)) { q.modes.add(id); q.prefer = id; }
    });
    return q;
  }

  // ───── Antworten ─────
  function answer(text) {
    const t = text.toLowerCase();
    const q = parse(text);
    if (!q.to) {
      if (/störung|baustelle|verspät|ausfall|probleme/.test(t)) return disruptions();
      if (/abo|deutschlandticket|lohnt|flat/.test(t)) return abos();
      if (/co2|co₂|punkte|serie|gespart|statistik/.test(t)) return stats();
      if (/garantie|erstatt|entschädig/.test(t)) return guarantee();
      if (/danke/.test(t)) return add('Gern! Gute Fahrt. 🚆', 'bot');
      return add('Wohin möchtest du? In dieser Demo kenne ich diese Ziele:<div class="chips" style="margin-top:8px">' +
        A.PLACES.filter(p => !p.hidden && p.id !== 'here').map(p => '<button class="chip" data-action="chat-say" data-text="' + esc('Nach ' + p.name + (p.sub ? ' ' + p.sub : '')) + '">' + esc(p.name + (p.sub ? ' · ' + p.sub : '')) + '</button>').join('') + '</div>', 'bot', true);
    }
    if (q.from === q.to) return add('Start und Ziel sind gleich. Von wo aus möchtest du los?', 'bot');
    plan(q);
  }

  function plan(q) {
    const P = A.state.plan;
    const params = { from: q.from, to: q.to, day: q.day, time: q.time || P.time, focus: q.focus || 'balanced', stepFree: q.stepFree, maxTransfers: q.maxTransfers, ptOnly: q.ptOnly, modes: q.modes };
    lastParams = params;
    const res = A.router.plan(params);
    let its = res.itineraries.slice();
    if (q.prefer) {
      const i = its.findIndex(it => it.legs.some(l => A.MODE_FILTERS.find(f => f.id === q.prefer).groups.includes(A.MODES[l.mode].group)));
      if (i > 0) its.unshift(its.splice(i, 1)[0]);
    }
    its = its.slice(0, 3);
    const from = A.place(params.from), to = A.place(params.to);
    const chips = ['📍 ' + from.name + (from.sub ? ' · ' + from.sub : ''), '🏁 ' + to.name + (to.sub ? ' · ' + to.sub : ''), '📅 ' + A.ui.dayLabel(params.day) + ', ' + params.time];
    if (q.focus) chips.push('🎯 ' + A.FOCUS.find(f => f.id === q.focus).label);
    if (q.stepFree) chips.push('♿ ohne Leihrad/Scooter');
    if (q.maxTransfers >= 0) chips.push('🔁 max. ' + q.maxTransfers + '× umsteigen');
    if (q.ptOnly) chips.push('🚆 nur Bus & Bahn');
    if (q.prefer) chips.push('➕ ' + A.MODE_FILTERS.find(f => f.id === q.prefer).label);
    const req = { from: params.from, to: params.to, day: params.day, departure: params.time, sort: params.focus, step_free: params.stepFree, max_transfers: params.maxTransfers, public_transport_only: params.ptOnly, modes: [...params.modes] };

    let h = 'Verstanden:<div class="parsed">' + chips.map(c => '<span>' + esc(c) + '</span>').join('') + '</div>';
    q.notes.forEach(n => { h += '<div class="small muted">' + esc(n) + '</div>'; });
    h += '<details class="more"><summary>Anfrage an den Routenplaner</summary><pre class="small" style="white-space:pre-wrap;background:var(--card-2);padding:8px;border-radius:8px;margin:6px 0 0">' + esc(JSON.stringify(req, null, 1)) + '</pre></details>';
    if (!its.length) {
      h += '<p>Mit diesen Vorgaben findet der Planer keine Verbindung.' + (q.ptOnly || q.maxTransfers >= 0 ? ' Die Einschränkungen sind wahrscheinlich zu streng.' : '') + '</p>' +
        '<div class="chips"><button class="chip" data-action="chat-say" data-text="' + esc('Nach ' + to.name + ', egal wie oft umsteigen') + '">Ohne Umstiegsgrenze</button>' +
        '<button class="chip" data-action="chat-open-planner">Im Planer anpassen</button></div>';
      return add(h, 'bot', true);
    }
    const best = its[0];
    h += '<p style="margin:8px 0 0">' + summary(best, q) + '</p>';
    its.forEach(it => { h += A.ui.itCard(it); });
    h += '<div class="src">Quelle: Routenplaner (Mockdaten), Stand ' + F.time(nowMin()) + '. Zeiten, Preise und Störungen stammen aus dem Planer, nicht aus dem Sprachmodell.</div>' +
      '<button class="btn secondary small" style="margin-top:8px" data-action="chat-open-planner">Im Planer öffnen</button>';
    add(h, 'bot', true);
  }
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

  function summary(it, q) {
    const parts = [];
    const lead = q.focus === 'cheapest' ? 'Am günstigsten' : q.focus === 'green' ? 'Am klimafreundlichsten' : q.focus === 'fastest' ? 'Am schnellsten' : 'Mein Vorschlag';
    const modes = [...new Set(it.legs.filter(l => l.mode !== 'walk').map(l => l.line || A.MODES[l.mode].label))];
    parts.push(lead + ': ab ' + F.time(it.dep) + ' mit ' + modes.join(', ') + ', an ' + F.time(it.arr) + ' (' + F.dur(it.duration) + ', ' + (it.transfers ? it.transfers + '× umsteigen' : 'ohne Umstieg') + ', ' + F.eur(it.price) + ').');
    if (it.guarantee) parts.push(it.guarantee.leg.line + ' hat ' + it.guarantee.leg.delay + ' Minuten Verspätung; damit greift die Mobilitätsgarantie und du darfst ein Taxi bis ' + it.guarantee.cap + ' € nehmen.');
    else if (it.delayed.length) parts.push('Eingerechnet: ' + it.delayed.map(l => l.line + ' +' + l.delay + ' min').join(', ') + '.');
    if (it.external.length) parts.push('Für ' + it.external.map(l => l.line).join(', ') + ' brauchst du ein Ticket vom Anbieter vor Ort.');
    if (it.rail.length >= 2) parts.push('Die Zugabschnitte laufen auf einem Durchgangsticket, ein verpasster Anschluss ist also abgesichert.');
    if (q.stepFree) parts.push('Leihräder und E-Scooter habe ich wegen des Kinderwagens weggelassen.');
    return esc(parts.join(' '));
  }

  function disruptions() {
    const list = A.DISRUPTIONS.filter(d => d.days.includes('heute'));
    add('Heute liegen ' + list.length + ' Meldungen vor, zusammengeführt aus mehreren Quellen:<ul style="padding-left:18px;margin:6px 0">' +
      list.map(d => '<li><b>' + esc(d.title) + '</b><br><span class="small">' + esc(d.text) + '</span></li>').join('') + '</ul>' +
      '<div class="src">Quellen: ' + esc([...new Set(list.map(d => d.source))].join(', ')) + '</div>', 'bot', true);
  }
  function abos() {
    const act = A.ABOS.filter(a => a.active);
    const fl = A.abo('flitz');
    add('Aktiv: ' + esc(act.map(a => a.name + ' (' + F.eur(a.price) + ')').join(', ')) + '.<br><br>' +
      'Von deiner Flitz Flat hast du ' + fl.used + ' von ' + fl.minutes + ' Minuten genutzt. Bei 0,25 €/min plus 1 € je Fahrt hätten dich ' + fl.used + ' Minuten ohne Abo etwa ' + F.eur(fl.used * 0.25 + 6) + ' gekostet, das Abo kostet ' + F.eur(fl.price) + '.<br><br>' +
      'Beim Leihrad würde sich das Pedalwerk-Jahresabo lohnen: Im November wärst du etwa 12 € günstiger gefahren.' +
      '<div class="src">Berechnet aus deinen Fahrten in der App (Mock).</div><button class="btn secondary small" style="margin-top:8px" data-action="chat-goto" data-tab="tickets">Abos verwalten</button>', 'bot', true);
  }
  function stats() {
    const U = A.USER;
    add('Diesen Monat hast du gegenüber dem eigenen Auto etwa <b>' + String(U.month.co2Kg).replace('.', ',') + ' kg CO₂</b> und <b>' + U.month.moneyEur + ' €</b> gespart. Dein Wochenziel (5 Tage ohne Auto) steht bei ' +
      U.week.days.filter(d => d.s === 'ok').length + ' von 5, die Serie läuft seit ' + U.streakWeeks + ' Wochen. Punkte: ' + F.num(A.state.points) + '.' +
      '<div class="src">Die Ersparnis setzt voraus, dass du die Wege sonst mit dem Auto gefahren wärst.</div><button class="btn secondary small" style="margin-top:8px" data-action="chat-goto" data-tab="profile">Zum Profil</button>', 'bot', true);
  }
  function guarantee() {
    add('Fährt dein Bus oder Zug in NRW mindestens 20 Minuten später ab, darfst du nach der Mobilitätsgarantie auf Taxi, Sharing oder einen Fernzug ausweichen. Taxi und Sharing werden bis 30 € erstattet, zwischen 20 und 5 Uhr bis 60 €. ' +
      'Ich erkenne die Verspätung aus den Echtzeitdaten, biete dir das Taxi an und fülle den Antrag vor.', 'bot');
  }

  // ───── Öffnen / Schließen ─────
  A.chat = {
    open() {
      if (!started) {
        build();
        add('Hallo Alex! Beschreib mir deine Fahrt in eigenen Worten, zum Beispiel mit Uhrzeit, Gepäck oder Vorlieben. Ich übersetze das in eine Anfrage an den Routenplaner. Alle Verbindungen, Preise und Störungen kommen von dort.', 'bot');
        started = true;
      }
      el.hidden = false;
      A.ui.closeSheet();
      setTimeout(() => input.focus({ preventScroll: true }), 50);
    },
    close() { el.hidden = true; },
  };
  Object.assign(A.actions, {
    'chat-close': () => A.chat.close(),
    'chat-say': b => send(b.dataset.text),
    'chat-open-planner': () => { if (lastParams) { A.chat.close(); A.ui.setPlan(Object.assign({}, lastParams, { modes: new Set(lastParams.modes) })); } },
    'chat-goto': b => { A.chat.close(); A.ui.go(b.dataset.tab); },
  });
})();
