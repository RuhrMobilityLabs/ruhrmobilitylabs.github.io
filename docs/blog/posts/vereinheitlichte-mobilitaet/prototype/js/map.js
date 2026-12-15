// Schematic map of a made-up neighbourhood: stops with live departures and
// shared vehicles that can be reserved and "ridden" (time-lapse, mock only).
// Drawn as inline SVG, so no map tiles are requested.
(function () {
  'use strict';
  const A = window.Anschluss;
  const F = A.fmt;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MAP = A.MAP;
  const UNIT_M = 2.5; // 1 SVG-Einheit ≈ 2,5 m

  const st = {
    vb: null, filters: new Set(['stations', 'scooter', 'bike', 'car', 'taxi']),
    reserved: null, ride: null, timer: null, drag: null, moved: false, container: null,
  };
  const M = (A.map = {});

  const FILTERS = [
    { id: 'stations', label: 'Haltestellen', icon: '🚏' },
    { id: 'scooter', label: 'E-Scooter', icon: '🛴' },
    { id: 'bike', label: 'Leihräder', icon: '🚲' },
    { id: 'car', label: 'Carsharing', icon: '🚗' },
    { id: 'taxi', label: 'Taxi', icon: '🚕' },
  ];
  const LINE_MODE = { 'RE 1': 'regional', 'S 1': 'sbahn', 'TE 9': 'long', 'U 35': 'ubahn', 'Tram 308': 'tram', 'Bus 345': 'bus', 'HolMich': 'rufbus', 'Pendel-Pilot': 'shuttle' };
  const KIND_ICON = { rail: '🚆', tram: '🚋', ubahn: '🚇', bus: '🚌', rufbus: '🚐', shuttle: '🚍' };
  const KIND_COLOR = { rail: '#1864ab', tram: '#e03131', ubahn: '#2f9e44', bus: '#c2255c', rufbus: '#9c36b5', shuttle: '#364fc7' };

  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; };
  const dist = o => Math.hypot(o.x - MAP.me.x, o.y - MAP.me.y) * UNIT_M;
  const distTxt = o => { const m = Math.round(dist(o) / 10) * 10; return m + ' m · ' + Math.max(1, Math.round(m / 80)) + ' min zu Fuß'; };

  // ───── Grundkarte ─────
  function baseMap() {
    let s = '<rect x="-200" y="-200" width="1300" height="1500" fill="var(--map-land)"/>';
    // Baublöcke zwischen den Straßen
    const xs = [0, 150, 300, 420, 560, 700, 820, 900], ys = [0, 200, 360, 600, 740, 880, 1100];
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
      const x0 = xs[i] + 14, x1 = xs[i + 1] - 14, y0 = ys[j] + 14, y1 = ys[j + 1] - 14;
      if (x1 - x0 < 30 || y1 - y0 < 30) continue;
      const nx = 1 + Math.floor(rnd() * 2), ny = 1 + Math.floor(rnd() * 2);
      const w = (x1 - x0) / nx, h = (y1 - y0) / ny;
      for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++)
        s += '<rect x="' + (x0 + a * w + 4) + '" y="' + (y0 + b * h + 4) + '" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="4" fill="var(--map-block)"/>';
    }
    // Parks und Wasser
    s += '<path d="M160 890 L410 890 L410 1090 L160 1090 Z" fill="var(--map-park)"/>';
    s += '<ellipse cx="260" cy="990" rx="60" ry="34" fill="var(--map-water)"/>';
    s += '<path d="M710 160 L890 160 L890 350 L710 350 Z" fill="var(--map-park)"/>';
    s += '<text x="285" y="1060" font-size="15" fill="var(--map-label)" text-anchor="middle">Stadtpark</text>';
    s += '<text x="800" y="260" font-size="15" fill="var(--map-label)" text-anchor="middle">Zechenpark</text>';
    // Rufbus-Gebiet
    s += '<path d="M0 760 L330 700 L520 820 L560 1100 L0 1100 Z" fill="#9c36b5" opacity=".07" stroke="#9c36b5" stroke-opacity=".35" stroke-dasharray="8 6" stroke-width="2"/>';
    s += '<text x="40" y="800" font-size="13" fill="#9c36b5" opacity=".8">Rufbus-Gebiet HolMich</text>';
    // Straßen
    const road = (d, w) => '<path d="' + d + '" stroke="var(--map-road-edge)" stroke-width="' + (w + 3) + '" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="var(--map-road)" stroke-width="' + w + '" fill="none" stroke-linecap="round"/>';
    let roads = '';
    xs.slice(1, -1).forEach(x => { roads += road('M' + x + ' 0 V1100', x === 560 || x === 300 ? 16 : 10); });
    ys.slice(1, -1).forEach(y => { roads += road('M0 ' + y + ' H900', y === 600 || y === 360 ? 16 : 10); });
    roads += road('M200 1100 L330 760 L470 610 L585 480', 18);
    s += roads;
    s += '<text x="306" y="560" font-size="12" fill="var(--map-label)" transform="rotate(-90 306 560)">Bergstraße</text>';
    s += '<text x="60" y="595" font-size="12" fill="var(--map-label)">Wittener Straße</text>';
    s += '<text x="356" y="805" font-size="12" fill="var(--map-label)" transform="rotate(-56 356 805)">Königsallee</text>';
    // Bahntrasse
    s += '<path d="M-20 396 L900 509" stroke="#6b7480" stroke-width="9" fill="none"/><path d="M-20 396 L900 509" stroke="#fff" stroke-width="3" stroke-dasharray="14 12" fill="none" opacity=".9"/>';
    // Linienverläufe
    s += '<path d="M420 640 L470 600 L585 480 L540 360 L560 200 L600 -10" stroke="#e03131" stroke-width="5" fill="none" opacity=".55" stroke-linejoin="round"/>';
    s += '<path d="M600 470 L470 620 L360 740 L290 1110" stroke="#2f9e44" stroke-width="5" fill="none" opacity=".6" stroke-dasharray="10 7"/>';
    s += '<path d="M255 520 L400 450 L540 360 L820 330" stroke="#c2255c" stroke-width="3.5" fill="none" opacity=".55" stroke-dasharray="4 5"/>';
    s += '<path d="M500 690 L520 610 L585 480" stroke="#364fc7" stroke-width="3.5" fill="none" opacity=".6" stroke-dasharray="2 6" stroke-linecap="round"/>';
    return s;
  }

  // ───── Marker ─────
  function markers() {
    let s = '';
    const f = st.filters;
    if (f.has('stations')) MAP.stations.forEach(o => {
      const c = KIND_COLOR[o.kind];
      const big = o.kind === 'rail';
      s += '<g class="mk" tabindex="0" role="button" aria-label="Haltestelle ' + esc(o.name) + '" data-action="map-select" data-id="' + o.id + '" transform="translate(' + o.x + ' ' + o.y + ')">' +
        (big ? '<rect x="-26" y="-17" width="52" height="34" rx="9" fill="' + c + '" stroke="#fff" stroke-width="3"/><text y="6" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">Hbf</text>'
          : '<circle r="15" fill="#fff" stroke="' + c + '" stroke-width="4"/><text y="6" text-anchor="middle" font-size="15">' + KIND_ICON[o.kind] + '</text>') +
        '<text y="' + (big ? 34 : 31) + '" text-anchor="middle" font-size="12" font-weight="700" fill="var(--map-text)" stroke="var(--map-land)" stroke-width="3" paint-order="stroke">' + esc(o.name) + '</text></g>';
    });
    MAP.vehicles.forEach(v => {
      if (!f.has(v.type)) return;
      const res = st.reserved && st.reserved.id === v.id;
      const inUse = st.ride && st.ride.id === v.id;
      if (inUse) return;
      const ring = res ? ' stroke="#0b7a5c" stroke-width="4"' : ' stroke="#fff" stroke-width="2.5"';
      const lbl = v.type === 'scooter' ? 'E-Scooter ' + A.PROVIDERS[v.provider].name + ', Akku ' + v.battery + ' %' :
        v.type === 'bike' ? v.station + ', ' + v.count + ' Räder' : v.type === 'car' ? 'Carsharing ' + v.model : v.station;
      let g;
      if (v.type === 'scooter') g = '<circle r="12" fill="' + (v.provider === 'flitz' ? '#f08c00' : '#12b886') + '"' + ring + '/><text y="5" text-anchor="middle" font-size="13">🛴</text>';
      else if (v.type === 'bike') g = '<rect x="-17" y="-13" width="34" height="26" rx="8" fill="#74b816"' + ring + '/><text x="-4" y="5" text-anchor="middle" font-size="12">🚲</text><text x="10" y="5" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">' + v.count + '</text>';
      else if (v.type === 'car') g = '<rect x="-15" y="-13" width="30" height="26" rx="8" fill="#495057"' + ring + '/><text y="5" text-anchor="middle" font-size="13">🚗</text>';
      else g = '<rect x="-17" y="-13" width="34" height="26" rx="8" fill="#e6a700"' + ring + '/><text x="-4" y="5" text-anchor="middle" font-size="12">🚕</text><text x="10" y="5" text-anchor="middle" font-size="11" font-weight="800" fill="#222">' + v.count + '</text>';
      s += '<g class="mk" tabindex="0" role="button" aria-label="' + esc(lbl) + '" data-action="map-select" data-id="' + v.id + '" transform="translate(' + v.x + ' ' + v.y + ')">' + g + '</g>';
    });
    // eigener Standort
    s += '<g transform="translate(' + MAP.me.x + ' ' + MAP.me.y + ')" aria-label="Dein Standort"><circle r="22" fill="#3a7bd5" opacity=".18"><animate attributeName="r" values="14;30;14" dur="2.4s" repeatCount="indefinite"/></circle>' +
      '<circle r="9" fill="#3a7bd5" stroke="#fff" stroke-width="3"/></g>';
    return s;
  }

  // ───── Abfahrten ─────
  function departures(o) {
    const t = nowMin(), out = [];
    o.lines.forEach(line => {
      const mode = LINE_MODE[line], m = A.MODES[mode];
      if (!m.headway) return;
      const dis = A.DISRUPTIONS.find(d => d.line === line && d.delay && d.days.includes('heute'));
      (A.LINE_DEST[line] || ['–']).forEach((dest, k) => {
        const off = (m.offset + k * Math.round(m.headway / 2) + o.x % 7) % m.headway;
        let dep = Math.ceil((t - off) / m.headway) * m.headway + off;
        for (let n = 0; n < 2; n++, dep += m.headway) out.push({ line, mode, dest, dep, delay: dis ? (n === 0 ? dis.delay : Math.round(dis.delay * .6)) : 0 });
      });
    });
    return out.sort((a, b) => a.dep + a.delay - b.dep - b.delay).filter(d => d.dep + d.delay >= t).slice(0, 7);
  }

  function lineBadge(line) {
    const mode = LINE_MODE[line];
    const c = mode ? A.MODES[mode].color : '#666';
    return '<span class="line-badge" style="background:' + c + '">' + esc(line) + '</span>';
  }

  function selectStation(o) {
    let h = '<h3>' + KIND_ICON[o.kind] + ' ' + esc(o.name) + '</h3><div class="small muted">' + distTxt(o) + '</div>' +
      '<div class="chips" style="margin:8px 0">' + o.lines.map(lineBadge).join('') + '</div>';
    if (o.kind === 'rufbus') {
      h += '<p class="small">Virtuelle Haltestelle des Rufbusses HolMich. Fahrten auf Bestellung, im Deutschlandticket mit 1,50 € Komfortzuschlag.</p>' +
        '<button class="btn" data-action="map-order" data-what="rufbus">🚐 Rufbus hierher bestellen</button>';
    } else if (o.kind === 'shuttle') {
      h += '<p class="small">Testbetrieb mit autonomen Kleinbussen zwischen Ehrenfeld und Hauptbahnhof. Mo–Fr 6–20 Uhr, kostenlos, mit Sicherheitsfahrer:in an Bord.</p>' +
        '<button class="btn" data-action="map-order" data-what="shuttle">🚍 Platz im nächsten Shuttle reservieren</button>';
    } else {
      const t = nowMin();
      h += '<div class="card flat" style="padding:4px 10px">' + departures(o).map(d =>
        '<div class="dep-row">' + lineBadge(d.line) + '<span>' + esc(d.dest) + '</span><span style="text-align:right"><b>' +
        (d.dep + d.delay - t < 1 ? 'jetzt' : Math.round(d.dep + d.delay - t) + ' min') + '</b>' + (d.delay ? '<br><span class="delay small">+' + d.delay + '</span>' : '') + '</span></div>').join('') + '</div>';
      const dis = A.DISRUPTIONS.filter(d => o.lines.includes(d.line) && d.days.includes('heute') && d.delay);
      dis.forEach(d => { h += '<div class="banner amber"><span class="b-icon">⚠️</span><span><b>' + esc(d.title) + '</b>' + esc(d.text) + '</span></div>'; });
      h += o.place ? '<button class="btn" data-action="map-route" data-place="' + o.place + '">Verbindung ab hier planen</button>'
        : '<p class="small muted">Echtzeitdaten (Mock), aktualisiert vor wenigen Sekunden.</p>';
    }
    A.ui.openSheet(h, o.name);
  }

  function priceText(v) {
    if (v.type === 'scooter') {
      const fl = A.abo('flitz');
      if (v.provider === 'flitz' && fl.active) return 'Flitz Flat: noch ' + (fl.minutes - fl.used) + ' Freiminuten, Entsperren gratis';
      return '1,00 € Entsperren + 0,25 €/min';
    }
    if (v.type === 'bike') return A.abo('pedal').active ? '30 min frei (Jahresabo), danach 1 € je 15 min' : '1 € je 15 min';
    if (v.type === 'car') return A.abo('teilwagen').active ? '2,90 €/h + 0,25 €/km (Teilwagen Basis)' : '4,90 €/h + 0,39 €/km';
    return 'Festpreis bei Bestellung in der App';
  }

  function selectVehicle(v) {
    const P = A.PROVIDERS[v.provider].name;
    let h = '';
    const res = st.reserved && st.reserved.id === v.id;
    if (v.type === 'scooter') {
      h += '<h3>🛴 E-Scooter · ' + esc(P) + '</h3><div class="small muted">' + distTxt(v) + '</div>' +
        '<div class="card flat" style="margin-top:10px"><div class="row"><span>Akku</span><span class="spacer"></span><b>' + v.battery + ' % · ca. ' + Math.round(v.battery * 0.35) + ' km</b></div>' +
        '<div class="meter" style="--c:' + (v.battery < 30 ? '#c92a2a' : '#0b7a5c') + '"><i style="width:' + v.battery + '%"></i></div>' +
        '<p class="small" style="margin:8px 0 0">' + esc(priceText(v)) + '</p></div>';
    } else if (v.type === 'bike') {
      h += '<h3>🚲 ' + esc(v.station) + '</h3><div class="small muted">' + esc(P) + ' · ' + distTxt(v) + '</div>' +
        '<div class="card flat" style="margin-top:10px"><div class="row"><span>Verfügbar</span><span class="spacer"></span><b>' + v.count + ' Räder, davon ' + Math.floor(v.count / 2) + ' E-Bikes</b></div>' +
        '<p class="small" style="margin:8px 0 0">' + esc(priceText(v)) + '</p></div>';
    } else if (v.type === 'car') {
      h += '<h3>🚗 ' + esc(v.model) + '</h3><div class="small muted">' + esc(P) + ' · ' + distTxt(v) + '</div>' +
        '<div class="card flat" style="margin-top:10px"><div class="row"><span>' + (v.battery ? 'Akku' : 'Tank') + '</span><span class="spacer"></span><b>' + (v.battery || v.fuel) + ' %</b></div>' +
        '<div class="row" style="margin-top:4px"><span>Sitze</span><span class="spacer"></span><b>' + v.seats + '</b></div>' +
        '<p class="small" style="margin:8px 0 0">' + esc(priceText(v)) + '</p></div>';
    } else {
      h += '<h3>🚕 ' + esc(v.station) + '</h3><div class="small muted">' + esc(P) + ' · ' + distTxt(v) + '</div><p>' + v.count + ' Taxis warten am Stand.</p>' +
        '<button class="btn" data-action="map-order" data-what="taxi">Taxi zu meinem Standort rufen</button>';
      A.ui.openSheet(h, v.station);
      return;
    }
    if (st.ride) h += '<p class="small muted">Du hast gerade eine Fahrt aktiv.</p>';
    else if (res) {
      const left = Math.max(0, Math.ceil((st.reserved.until - Date.now()) / 60000));
      h += '<div class="banner ok"><span class="b-icon">⏳</span><span><b>Reserviert</b>Noch ' + left + ' Minuten kostenlos für dich gehalten.</span></div>' +
        '<button class="btn" data-action="map-unlock" data-id="' + v.id + '">' + (v.type === 'car' ? 'Auto öffnen' : 'Entsperren &amp; losfahren') + '</button>' +
        '<button class="btn secondary" style="margin-top:8px" data-action="map-unreserve">Reservierung aufheben</button>';
    } else {
      h += '<div class="row" style="gap:8px"><button class="btn" data-action="map-reserve" data-id="' + v.id + '">Reservieren (' + (v.type === 'car' ? 15 : 10) + ' min gratis)</button>' +
        (v.type === 'scooter' ? '<button class="btn secondary" style="width:auto" data-action="toast" data-msg="🔔 Der Scooter klingelt (Demo)">🔔</button>' : '') + '</div>' +
        '<button class="btn secondary" style="margin-top:8px" data-action="map-unlock" data-id="' + v.id + '">' + (v.type === 'car' ? 'Direkt öffnen' : 'Direkt entsperren') + '</button>';
    }
    A.ui.openSheet(h, 'Fahrzeug');
  }

  // ───── Fahrt (Zeitraffer: 1 Sekunde = 1 Minute) ─────
  function rideMinutes() { return st.ride ? Math.floor((Date.now() - st.ride.start) / 1000) : 0; }
  function rideCost(v, min) {
    if (v.type === 'scooter') {
      const fl = A.abo('flitz');
      if (v.provider === 'flitz' && fl.active) { const free = Math.max(0, fl.minutes - fl.used); return Math.max(0, min - free) * 0.19; }
      return 1 + min * 0.25;
    }
    if (v.type === 'bike') { const b = A.abo('pedal').active ? Math.max(0, min - 30) : min; return Math.ceil(b / 15); }
    if (v.type === 'car') return (A.abo('teilwagen').active ? 2.9 : 4.9) * Math.max(1, Math.ceil(min / 30) / 2);
    return 0;
  }
  function bottom() {
    const el = st.container && st.container.querySelector('.map-bottom');
    if (!el) return;
    if (st.ride) {
      const v = MAP.vehicles.find(x => x.id === st.ride.id), min = rideMinutes();
      el.innerHTML = '<div class="ride-banner"><span style="font-size:22px">' + (v.type === 'scooter' ? '🛴' : v.type === 'bike' ? '🚲' : '🚗') + '</span><div style="flex:1"><div class="small">Fahrt läuft · Zeitraffer</div><b>' + min + ' min · ' + F.eur(rideCost(v, min)) + '</b></div>' +
        '<button class="btn" data-action="map-end">Beenden</button></div>';
      return;
    }
    const f = A.MAP.vehicles;
    const n = t => f.filter(v => v.type === t).reduce((s, v) => s + (v.count || 1), 0);
    const ehrenfeld = MAP.stations[1];
    const next = departures(ehrenfeld)[0];
    const t = nowMin();
    el.innerHTML = '<div class="card"><div class="small muted">In der Nähe</div><div class="row small" style="flex-wrap:wrap;gap:4px 12px;margin:4px 0 8px">' +
      '<span>🚏 ' + MAP.stations.length + ' Haltestellen</span><span>🛴 ' + n('scooter') + '</span><span>🚲 ' + n('bike') + '</span><span>🚗 ' + n('car') + '</span><span>🚕 ' + n('taxi') + '</span></div>' +
      (next ? '<button class="row" data-action="map-select" data-id="s2" style="border:0;background:var(--card-2);border-radius:10px;padding:8px;width:100%;text-align:left">' + lineBadge(next.line) +
        '<span class="small" style="flex:1">Ehrenfeld → ' + esc(next.dest) + '</span><b>' + Math.max(0, Math.round(next.dep + next.delay - t)) + ' min</b></button>' : '') +
      (st.reserved ? '<p class="small" style="margin:8px 0 0;color:var(--brand)">⏳ Fahrzeug reserviert, auf der Karte grün umrandet.</p>' : '') + '</div>';
  }

  // ───── Ansicht ─────
  function applyVB() {
    const svg = st.container && st.container.querySelector('svg');
    if (svg) svg.setAttribute('viewBox', st.vb.x + ' ' + st.vb.y + ' ' + st.vb.w + ' ' + st.vb.h);
  }
  function clampVB() {
    const v = st.vb;
    v.x = Math.max(-100, Math.min(MAP.width + 100 - v.w, v.x));
    v.y = Math.max(-100, Math.min(MAP.height + 100 - v.h, v.y));
  }
  function center(w) {
    const box = st.container.getBoundingClientRect();
    const aspect = box.height / Math.max(1, box.width) || 1.6;
    w = w || 440;
    st.vb = { w, h: w * aspect, x: MAP.me.x - w / 2, y: MAP.me.y - (w * aspect) * 0.45 };
    clampVB(); applyVB();
  }
  function zoom(f) {
    const v = st.vb, cx = v.x + v.w / 2, cy = v.y + v.h / 2;
    const w = Math.max(260, Math.min(900, v.w * f)), h = v.h * (w / v.w);
    st.vb = { w, h, x: cx - w / 2, y: cy - h / 2 };
    clampVB(); applyVB();
  }
  function redrawMarkers() {
    const g = st.container && st.container.querySelector('#mk-layer');
    if (g) g.innerHTML = markers();
  }

  M.render = function (container) {
    st.container = container;
    container.innerHTML = '<div class="map-wrap"><svg role="application" aria-label="Schematische Umgebungskarte mit Haltestellen und Sharing-Fahrzeugen">' +
      '<g>' + baseMap() + '</g><g id="mk-layer">' + markers() + '</g></svg>' +
      '<div class="map-top"><button class="map-search" data-action="tab" data-tab="plan" style="width:100%;border:0;text-align:left">🔍 Wohin? · Bochum-Ehrenfeld</button>' +
      '<div class="chips scroll">' + FILTERS.map(f => '<button class="chip" data-action="map-filter" data-f="' + f.id + '" aria-pressed="' + st.filters.has(f.id) + '">' + f.icon + ' ' + f.label + '</button>').join('') + '</div></div>' +
      '<div class="map-ctrl"><button data-action="map-zoom" data-z="0.75" aria-label="Hineinzoomen">+</button><button data-action="map-zoom" data-z="1.33" aria-label="Herauszoomen">−</button><button data-action="map-center" aria-label="Auf Standort zentrieren">◎</button></div>' +
      '<div class="map-note">Schematische Karte · Mockdaten</div><div class="map-bottom"></div></div>';
    if (st.vb) applyVB(); else center();
    bottom();
    const svg = container.querySelector('svg');
    svg.addEventListener('pointerdown', e => {
      st.drag = { x: e.clientX, y: e.clientY, vx: st.vb.x, vy: st.vb.y, id: e.pointerId };
      st.moved = false;
    });
    svg.addEventListener('pointermove', e => {
      const d = st.drag;
      if (!d) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!st.moved && Math.hypot(dx, dy) < 6) return;
      if (!st.moved) { st.moved = true; svg.setPointerCapture(d.id); svg.classList.add('dragging'); }
      const r = svg.getBoundingClientRect(), k = st.vb.w / r.width;
      st.vb.x = d.vx - dx * k; st.vb.y = d.vy - dy * k;
      clampVB(); applyVB();
    });
    const end = () => { st.drag = null; svg.classList.remove('dragging'); };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('click', e => { if (st.moved) { e.stopPropagation(); e.preventDefault(); st.moved = false; } }, true);
    svg.addEventListener('keydown', e => {
      const g = e.target.closest && e.target.closest('.mk');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); A.actions['map-select'](g); }
    });
    clearInterval(st.timer);
    st.timer = setInterval(() => { if (st.ride) bottom(); }, 1000);
  };
  M.leave = function () { clearInterval(st.timer); st.timer = null; };

  // ───── Aktionen ─────
  Object.assign(A.actions, {
    'map-select': el => {
      const id = el.dataset ? el.dataset.id : el.getAttribute('data-id');
      const o = MAP.stations.find(x => x.id === id);
      if (o) return selectStation(o);
      const v = MAP.vehicles.find(x => x.id === id);
      if (v) selectVehicle(v);
    },
    'map-filter': el => {
      const f = el.dataset.f;
      st.filters.has(f) ? st.filters.delete(f) : st.filters.add(f);
      el.setAttribute('aria-pressed', st.filters.has(f));
      redrawMarkers();
    },
    'map-zoom': el => zoom(parseFloat(el.dataset.z)),
    'map-center': () => center(st.vb ? st.vb.w : 440),
    'map-route': el => A.ui.setPlan({ from: el.dataset.place, to: 'essenRue' }),
    'map-reserve': el => {
      const v = MAP.vehicles.find(x => x.id === el.dataset.id);
      st.reserved = { id: v.id, until: Date.now() + (v.type === 'car' ? 15 : 10) * 60000 };
      redrawMarkers(); bottom(); selectVehicle(v);
      A.ui.toast('Reserviert · ' + A.PROVIDERS[v.provider].name);
    },
    'map-unreserve': () => { st.reserved = null; redrawMarkers(); bottom(); A.ui.closeSheet(); },
    'map-unlock': el => {
      const v = MAP.vehicles.find(x => x.id === el.dataset.id);
      st.reserved = null;
      st.ride = { id: v.id, start: Date.now() };
      A.ui.closeSheet(); redrawMarkers(); bottom();
      A.ui.toast(v.type === 'car' ? '🔓 Auto geöffnet (Demo)' : '🔓 Entsperrt, gute Fahrt! (Demo)');
    },
    'map-end': () => {
      const v = MAP.vehicles.find(x => x.id === st.ride.id);
      const min = Math.max(1, rideMinutes()), cost = rideCost(v, min);
      if (v.type === 'scooter' && v.provider === 'flitz' && A.abo('flitz').active) A.abo('flitz').used = Math.min(A.abo('flitz').minutes, A.abo('flitz').used + min);
      st.ride = null;
      // Fahrzeug steht jetzt am Hauptbahnhof
      v.x = 560 + Math.round(Math.random() * 40); v.y = 500 + Math.round(Math.random() * 20);
      const pts = v.type === 'car' ? 0 : 10;
      A.state.points += pts;
      redrawMarkers(); bottom();
      A.ui.openSheet('<div style="text-align:center"><div style="font-size:44px">🏁</div><h3 style="margin:6px 0">Fahrt beendet</h3><p class="muted">' + min + ' min · ' + F.eur(cost) + '</p></div>' +
        (pts ? '<div class="banner ok"><span class="b-icon">⭐</span><span><b>+' + pts + ' Punkte</b>Die Fahrt endet an der Abstellfläche am Hauptbahnhof. Punkte gibt es für Sharing-Fahrten, die an einer Haltestelle beginnen oder enden.</span></div>'
          : '<p class="small muted">Für Carsharing gibt es keine Punkte, aber auch keinen Abzug.</p>') +
        '<button class="btn" data-action="close-sheet">Fertig</button>', 'Fahrt beendet');
    },
    'map-order': el => {
      const w = el.dataset.what;
      A.ui.closeSheet();
      A.ui.toast(w === 'taxi' ? '🚕 Taxi kommt in ca. 4 min (Demo)' : w === 'rufbus' ? '🚐 HolMich holt dich in ca. 12 min ab (Demo)' : '🚍 Platz im Shuttle um ' + F.time(Math.ceil(nowMin() / 15) * 15 + 15) + ' reserviert (Demo)');
    },
  });
})();
