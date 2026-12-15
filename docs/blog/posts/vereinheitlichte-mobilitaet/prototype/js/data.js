// Mock data for the "Anschluss" prototype.
// Every provider, product, price, person and number in this file is invented.
// Place names are real towns and stations so the scenarios from the article
// (Bochum → Lyon, Bochum → Essen) read naturally, but timetables, lines,
// disruptions and vehicle positions are made up.
(function () {
  'use strict';
  const A = (window.Anschluss = window.Anschluss || {});

  // ───── Verkehrsmittel ─────
  // co2: Gramm CO₂-Äquivalent pro Personenkilometer (gerundete Beispielwerte, nicht amtlich)
  A.MODES = {
    walk:      { label: 'Fußweg',          icon: '🚶', color: '#868e96', co2: 0,   pt: true,  group: 'walk' },
    tram:      { label: 'Straßenbahn',     icon: '🚋', color: '#e03131', co2: 50,  pt: true,  group: 'local',   headway: 10, offset: 4 },
    ubahn:     { label: 'Stadtbahn',       icon: '🚇', color: '#2f9e44', co2: 50,  pt: true,  group: 'local',   headway: 10, offset: 2 },
    bus:       { label: 'Bus',             icon: '🚌', color: '#c2255c', co2: 75,  pt: true,  group: 'local',   headway: 20, offset: 6 },
    sbahn:     { label: 'S-Bahn',          icon: '🚈', color: '#0b7285', co2: 55,  pt: true,  group: 'rail',    headway: 20, offset: 3 },
    regional:  { label: 'Regionalzug',     icon: '🚆', color: '#1864ab', co2: 55,  pt: true,  group: 'rail',    headway: 30, offset: 7 },
    long:      { label: 'Fernzug',         icon: '🚄', color: '#4c1d95', co2: 30,  pt: true,  group: 'long',    headway: 60, offset: 37 },
    rufbus:    { label: 'Rufbus',          icon: '🚐', color: '#9c36b5', co2: 70,  pt: true,  group: 'rufbus' },
    shuttle:   { label: 'Autonomes Shuttle', icon: '🚍', color: '#364fc7', co2: 45, pt: true, group: 'shuttle' },
    bike:      { label: 'Leihrad',         icon: '🚲', color: '#74b816', co2: 10,  pt: false, group: 'bike' },
    scooter:   { label: 'E-Scooter',       icon: '🛴', color: '#f08c00', co2: 55,  pt: false, group: 'scooter' },
    car:       { label: 'Carsharing',      icon: '🚗', color: '#495057', co2: 140, pt: false, group: 'car' },
    taxi:      { label: 'Taxi',            icon: '🚕', color: '#e6a700', co2: 170, pt: false, group: 'taxi' },
    rideshare: { label: 'Mitfahrgelegenheit', icon: '🚙', color: '#8d6e63', co2: 55, pt: false, group: 'rideshare' },
  };
  // Vergleichswert für „CO₂ gespart“ und „Geld gespart“: eigenes Auto
  A.CAR_BASELINE = { co2: 165, costPerKm: 0.35 };

  // Auswahl-Chips im Planer → Modusgruppen
  A.MODE_FILTERS = [
    { id: 'long',      label: 'Fernverkehr',  icon: '🚄', groups: ['long'],      pt: true },
    { id: 'rufbus',    label: 'Rufbus',       icon: '🚐', groups: ['rufbus'],    pt: true },
    { id: 'shuttle',   label: 'Shuttle (Pilot)', icon: '🚍', groups: ['shuttle'], pt: true },
    { id: 'bike',      label: 'Leihrad',      icon: '🚲', groups: ['bike'],      pt: false },
    { id: 'scooter',   label: 'E-Scooter',    icon: '🛴', groups: ['scooter'],   pt: false },
    { id: 'car',       label: 'Carsharing',   icon: '🚗', groups: ['car'],       pt: false },
    { id: 'taxi',      label: 'Taxi',         icon: '🚕', groups: ['taxi'],      pt: false },
    { id: 'rideshare', label: 'Mitfahren',    icon: '🚙', groups: ['rideshare'], pt: false },
  ];

  A.FOCUS = [
    { id: 'balanced', label: 'Ausgewogen' },
    { id: 'fastest',  label: 'Schnellste' },
    { id: 'cheapest', label: 'Günstigste' },
    { id: 'green',    label: 'Klimafreundlichste' },
    { id: 'transfers', label: 'Wenig Umstiege' },
  ];

  // ───── Anbieter (alle erfunden) ─────
  A.PROVIDERS = {
    teb:      { name: 'Transeuropa Bahn',        short: 'TEB' },
    rlu:      { name: 'Rail Lumière',            short: 'RLU' },
    rrr:      { name: 'RheinRuhr Regio',         short: 'RRR' },
    ruhrtakt: { name: 'Ruhrtakt Verkehrsbetriebe', short: 'RTV' },
    rhone:    { name: 'Rhône Mobilité',          short: 'RHM' },
    flitz:    { name: 'Flitz',                   short: 'Flitz' },
    zoomi:    { name: 'Zoomi',                   short: 'Zoomi' },
    pedal:    { name: 'Pedalwerk',               short: 'Pedalwerk' },
    teilwagen:{ name: 'Teilwagen',               short: 'Teilwagen' },
    taxiruf:  { name: 'TaxiRuf Revier',          short: 'TaxiRuf' },
    holmich:  { name: 'HolMich (Rufbus)',        short: 'HolMich' },
    pendel:   { name: 'Pendel-Pilot (autonom)',  short: 'Pendel-Pilot' },
    platzfrei:{ name: 'PlatzFrei',               short: 'PlatzFrei' },
  };

  // ───── Orte ─────
  // station: nächster Bahnhof (id) mit Zubringer; area: Rufbus-/Shuttle-Gebiet
  A.PLACES = [
    { id: 'here', name: 'Mein Standort', sub: 'Bochum-Ehrenfeld', lat: 51.4705, lon: 7.2105, country: 'DE',
      station: 'boHbf', accessKm: 1.4, local: { mode: 'tram', line: 'Tram 308', provider: 'ruhrtakt', min: 6 },
      rufbus: true, shuttle: true, aliases: ['hier', 'zuhause', 'zu hause', 'standort', 'ehrenfeld', 'daheim'] },
    { id: 'boHbf', name: 'Bochum Hbf', lat: 51.4787, lon: 7.2232, country: 'DE', rail: true, longStop: true,
      aliases: ['bochum hbf', 'bochum hauptbahnhof', 'bochum'] },
    { id: 'rub', name: 'Ruhr-Universität', sub: 'Bochum', lat: 51.4447, lon: 7.2610, country: 'DE',
      station: 'boHbf', accessKm: 6.5, local: { mode: 'ubahn', line: 'U 35', provider: 'ruhrtakt', min: 12 },
      rufbus: true, aliases: ['uni', 'ruhr-uni', 'ruhruni', 'rub', 'universität', 'hörsaal'] },
    { id: 'essenRue', name: 'Arbeit', sub: 'Essen-Rüttenscheid', lat: 51.4370, lon: 7.0050, country: 'DE',
      station: 'essenHbf', accessKm: 2.6, local: { mode: 'ubahn', line: 'U 11', provider: 'ruhrtakt', min: 7 },
      aliases: ['arbeit', 'büro', 'job', 'rüttenscheid', 'ruettenscheid'] },
    { id: 'essenHbf', name: 'Essen Hbf', lat: 51.4514, lon: 7.0140, country: 'DE', rail: true, longStop: true,
      aliases: ['essen'] },
    { id: 'doHbf', name: 'Dortmund Hbf', lat: 51.5178, lon: 7.4593, country: 'DE', rail: true, longStop: true,
      aliases: ['dortmund'] },
    { id: 'geHbf', name: 'Gelsenkirchen Hbf', lat: 51.5050, lon: 7.1027, country: 'DE', rail: true,
      aliases: ['gelsenkirchen', 'schalke'] },
    { id: 'duHbf', name: 'Duisburg Hbf', lat: 51.4297, lon: 6.7757, country: 'DE', rail: true, longStop: true,
      aliases: ['duisburg'] },
    { id: 'hattingen', name: 'Hattingen', sub: 'Altstadt', lat: 51.3990, lon: 7.1860, country: 'DE',
      station: 'boHbf', accessKm: 11, local: { mode: 'bus', line: 'Bus SB37', provider: 'ruhrtakt', min: 28 },
      rufbus: true, aliases: ['hattingen'] },
    { id: 'dusFlughafen', name: 'Düsseldorf Flughafen', lat: 51.2895, lon: 6.7668, country: 'DE', rail: true, longStop: true,
      aliases: ['flughafen', 'düsseldorf flughafen', 'airport', 'dus'] },
    { id: 'koelnHbf', name: 'Köln Hbf', lat: 50.9430, lon: 6.9589, country: 'DE', rail: true, longStop: true,
      aliases: ['köln', 'koeln', 'cologne'] },
    { id: 'berlinHbf', name: 'Berlin Hbf', lat: 52.5250, lon: 13.3690, country: 'DE', rail: true, longStop: true,
      aliases: ['berlin'] },
    { id: 'lyonPD', name: 'Lyon Part-Dieu', lat: 45.7606, lon: 4.8594, country: 'FR', rail: true, longStop: true,
      aliases: ['lyon part-dieu', 'part-dieu'] },
    { id: 'lyonVaulx', name: 'Lyon, Stadtrand', sub: 'Vaulx-en-Velin', lat: 45.7780, lon: 4.9210, country: 'FR',
      station: 'lyonPD', accessKm: 6, local: { mode: 'tram', line: 'Tram T3', provider: 'rhone', min: 16, foreign: true },
      aliases: ['lyon', 'vaulx', 'vaulx-en-velin', 'frankreich'] },
    // nur Umsteigeknoten, nicht im Auswahlmenü
    { id: 'ffmHbf', name: 'Frankfurt (Main) Hbf', lat: 50.1070, lon: 8.6630, country: 'DE', rail: true, longStop: true, hidden: true, aliases: [] },
  ];
  A.place = id => A.PLACES.find(p => p.id === id);

  // ───── Abos ─────
  A.ABOS = [
    { id: 'dticket', name: 'Deutschlandticket', provider: 'Bundesweiter Nahverkehr', price: 63, active: true,
      desc: 'Bus, Straßenbahn, S-Bahn und Regionalzüge in ganz Deutschland. Fernzüge und Verkehr im Ausland sind nicht enthalten.',
      covers: ['local', 'rail'], color: '#1864ab', since: 'seit März 2024', usage: { label: 'Fahrten diesen Monat', value: 31 } },
    { id: 'flitz', name: 'Flitz Flat 100', provider: 'Flitz (E-Scooter)', price: 19.9, active: true,
      desc: '100 Freiminuten pro Monat, Entsperren kostenlos. Danach 0,19 €/min.',
      covers: ['scooter'], color: '#f08c00', minutes: 100, used: 37, since: 'seit Mai 2026' },
    { id: 'pedal', name: 'Pedalwerk Jahresabo', provider: 'Pedalwerk (Leihrad)', price: 6, active: false,
      desc: 'Die ersten 30 Minuten jeder Fahrt sind kostenlos.',
      covers: ['bike'], color: '#74b816' },
    { id: 'teilwagen', name: 'Teilwagen Basis', provider: 'Teilwagen (Carsharing)', price: 9, active: false,
      desc: 'Günstigere Stunden- und Kilometerpreise: 2,90 €/h und 0,25 €/km statt 4,90 €/h und 0,39 €/km.',
      covers: ['car'], color: '#495057' },
    { id: 'teb25', name: 'Spar25', provider: 'Transeuropa Bahn (Fernverkehr)', price: 4.9, active: false,
      desc: '25 % Rabatt auf alle Fernverkehrstickets der Transeuropa Bahn.',
      covers: ['long'], color: '#4c1d95' },
  ];
  A.abo = id => A.ABOS.find(a => a.id === id);

  // ───── Störungen und Baustellen ─────
  // Zusammengeführt aus mehreren (erfundenen) Quellen, wie im Artikel beschrieben.
  A.DISRUPTIONS = [
    { id: 'd1', line: 'RE 1', mode: 'regional', delay: 22, days: ['heute'], severity: 'high',
      title: 'RE 1: Weichenstörung bei Bochum-Wattenscheid',
      text: 'Züge zwischen Bochum Hbf und Essen Hbf fahren rund 20 Minuten später ab. Die S 1 ist nicht betroffen.',
      source: 'Meldungen Regionalverkehr (Mock)' },
    { id: 'd2', line: 'U 35', mode: 'ubahn', delay: 9, days: ['sa'], severity: 'medium',
      title: 'U 35: Bauarbeiten am Wochenende',
      text: 'Samstag und Sonntag Ersatzbusse zwischen Bochum Hbf und Ruhr-Universität, etwa 9 Minuten längere Fahrzeit.',
      source: 'Ruhrtakt Verkehrsbetriebe (Mock)' },
    { id: 'd3', line: 'Tram 308', mode: 'tram', delay: 3, days: ['heute', 'morgen'], severity: 'low',
      title: 'Tram 308: Fahrzeugstörung',
      text: 'Einzelne Fahrten verspätet, im Schnitt 3 Minuten.',
      source: 'Ruhrtakt Verkehrsbetriebe (Mock)' },
    { id: 'd4', line: 'TE 9', mode: 'long', delay: 0, days: ['heute', 'morgen', 'sa'], severity: 'info',
      title: 'TE 9: Baustelle Köln–Frankfurt ab Januar',
      text: 'Ab dem 10.01. fallen einzelne Züge aus. Die Reiseplanung berücksichtigt das ab dem Termin automatisch.',
      source: 'Transeuropa Bahn (Mock)' },
  ];

  // ───── Nutzerkonto und Gamification ─────
  A.USER = {
    name: 'Alex Beispiel', initials: 'AB', points: 1240,
    week: { goal: 5, // Tage ohne eigenes Auto
      days: [
        { d: 'Mo', s: 'ok', m: '🚆' }, { d: 'Di', s: 'ok', m: '🚲' }, { d: 'Mi', s: 'car', m: '🚘' },
        { d: 'Do', s: 'ok', m: '🚋' }, { d: 'Fr', s: 'ok', m: '🚆' }, { d: 'Sa', s: 'open', m: '' }, { d: 'So', s: 'open', m: '' } ] },
    streakWeeks: 6, shields: 1,
    month: { co2Kg: 38.4, moneyEur: 112, trips: 46, km: 623 },
    kmByMode: [
      { mode: 'regional', km: 318 }, { mode: 'long', km: 94 }, { mode: 'tram', km: 61 }, { mode: 'ubahn', km: 25 },
      { mode: 'bike', km: 54 }, { mode: 'walk', km: 41 }, { mode: 'car', km: 18 }, { mode: 'scooter', km: 12 } ],
    badges: [
      { icon: '🌱', name: 'Erste 10 kg', desc: '10 kg CO₂ gespart', earned: true },
      { icon: '🚲', name: 'Rad-Pendler', desc: '20 Wege mit dem Rad', earned: true },
      { icon: '🌍', name: 'Grenzgänger', desc: 'Eine Reise ins Ausland mit der Bahn', earned: false },
      { icon: '🔁', name: 'Umsteiger', desc: 'Leihrad und Zug auf einem Weg kombiniert', earned: true },
      { icon: '🌙', name: 'Nachtschicht', desc: 'Nach 23 Uhr mit Bus oder Bahn heim', earned: false },
      { icon: '📅', name: '10 Wochen', desc: 'Zehn Wochenziele in Folge', earned: false },
    ],
    rewards: [
      { id: 'r1', icon: '☕', name: 'Kaffee im Café Förderturm', cost: 300 },
      { id: 'r2', icon: '🛴', name: '10 Freiminuten bei Flitz', cost: 200 },
      { id: 'r3', icon: '🏊', name: 'Tageskarte Freibad am Kanal', cost: 500 },
      { id: 'r4', icon: '🏛️', name: 'Eintritt Industriemuseum Zeche Morgenrot', cost: 800 },
      { id: 'r5', icon: '🌳', name: 'Spende: 10 Stadtbäume', cost: 1000 },
    ],
    // automatisch erkannte Wege (Erkennung auf dem Gerät, Mock)
    history: [
      { when: 'Heute, 08:12', modes: ['tram', 'regional'], text: 'Ehrenfeld → Essen-Rüttenscheid', km: 19.2, points: 40, co2: 2.1, conf: 96 },
      { when: 'Gestern, 17:40', modes: ['bike'], text: 'Rüttenscheid → Essen Hbf', km: 2.9, points: 15, co2: 0.4, conf: 81 },
      { when: 'Mi, 18:05', modes: ['car'], text: 'Privates Auto erkannt', km: 23, points: 0, co2: 0, conf: 93, note: 'Keine Punkte, aber auch kein Abzug' },
      { when: 'Di, 07:58', modes: ['bike', 'regional'], text: 'Ehrenfeld → Essen Hbf', km: 18.4, points: 45, co2: 2.0, conf: 88 },
      { when: 'Mo, 12:30', modes: ['bus'], text: 'Erkannt: Bus, eventuell Auto', km: 4.1, points: 10, co2: 0.4, conf: 62, unsure: true },
    ],
    privacy: { onDevice: true, shareStats: false, leaderboard: false },
  };

  // ───── Karte (schematisch, Koordinaten in SVG-Einheiten) ─────
  A.MAP = {
    width: 900, height: 1100, me: { x: 450, y: 590 },
    stations: [
      { id: 's1', name: 'Bochum Hbf', x: 585, y: 470, kind: 'rail', lines: ['RE 1', 'S 1', 'TE 9', 'U 35', 'Tram 308'], place: 'boHbf' },
      { id: 's2', name: 'Ehrenfeld', x: 420, y: 640, kind: 'tram', lines: ['Tram 308'] },
      { id: 's3', name: 'Schauspielhaus', x: 360, y: 740, kind: 'ubahn', lines: ['U 35'] },
      { id: 's4', name: 'Rathaus Süd', x: 540, y: 360, kind: 'tram', lines: ['Tram 308', 'Bus 345'] },
      { id: 's5', name: 'Bergstraße', x: 255, y: 520, kind: 'bus', lines: ['Bus 345'] },
      { id: 's6', name: 'Rufbus-Punkt Königsallee', x: 300, y: 860, kind: 'rufbus', lines: ['HolMich'] },
      { id: 's7', name: 'Pilot-Halt Ehrenfeld', x: 500, y: 690, kind: 'shuttle', lines: ['Pendel-Pilot'] },
    ],
    vehicles: [
      { id: 'v1', type: 'scooter', provider: 'flitz', x: 470, y: 560, battery: 82 },
      { id: 'v2', type: 'scooter', provider: 'zoomi', x: 395, y: 600, battery: 46 },
      { id: 'v3', type: 'scooter', provider: 'flitz', x: 520, y: 640, battery: 67 },
      { id: 'v4', type: 'scooter', provider: 'flitz', x: 610, y: 520, battery: 91 },
      { id: 'v5', type: 'scooter', provider: 'zoomi', x: 330, y: 680, battery: 23 },
      { id: 'v6', type: 'scooter', provider: 'flitz', x: 560, y: 410, battery: 74 },
      { id: 'v7', type: 'scooter', provider: 'zoomi', x: 280, y: 590, battery: 58 },
      { id: 'b1', type: 'bike', provider: 'pedal', x: 520, y: 505, count: 6, station: 'Radstation Hbf-West' },
      { id: 'b2', type: 'bike', provider: 'pedal', x: 375, y: 575, count: 2, station: 'Radstation Ehrenfeld' },
      { id: 'b3', type: 'bike', provider: 'pedal', x: 470, y: 790, count: 4, station: 'Radstation Stadtpark Süd' },
      { id: 'c1', type: 'car', provider: 'teilwagen', x: 500, y: 735, model: 'Kleinwagen elektrisch', battery: 78, seats: 4 },
      { id: 'c2', type: 'car', provider: 'teilwagen', x: 650, y: 560, model: 'Kombi', fuel: 64, seats: 5 },
      { id: 'c3', type: 'car', provider: 'teilwagen', x: 250, y: 650, model: 'Transporter', fuel: 80, seats: 3 },
      { id: 't1', type: 'taxi', provider: 'taxiruf', x: 625, y: 445, count: 3, station: 'Taxistand Hbf' },
    ],
  };

  // Ziele für Abfahrtstafeln
  A.LINE_DEST = {
    'RE 1': ['Aachen Hbf', 'Hamm (Westf) Hbf'],
    'S 1': ['Solingen Hbf', 'Dortmund Hbf'],
    'TE 9': ['Köln Hbf', 'Berlin Hbf'],
    'U 35': ['Ruhr-Universität', 'Herne Schloß Strünkede'],
    'Tram 308': ['Hattingen Mitte', 'Gerthe Schürbankstr.'],
    'Bus 345': ['Weitmar Mark', 'Bochum Hbf'],
  };
})();
