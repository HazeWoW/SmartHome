/* =====================================================================
   SmartHome – Grundriss, Demo-Geräte und Standardwerte
   =====================================================================

   ============================ HIER ANPASSEN ============================
   Standardwerte. Alles hier lässt sich auch in der App unter
   „Verwaltung“ ändern – die Werte dort haben Vorrang.
   ===================================================================== */
const DEFAULTS = {
  appName: 'SmartHome',
  ortName: 'Berlin', lat: 52.52, lon: 13.405,
  style: 'modern',              // 'modern' | 'steam' (Steampunk) | 'cyber' (Cyberpunk)
  themeMode: 'auto',            // 'auto' (Anthrazit) | 'autoBlue' | 'light' | 'dark' (Anthrazit) | 'darkBlue'
  // Lampengruppen: schalten alle Mitglieder gemeinsam; collapse = im Grundriss nur ein gemeinsamer Knopf
  groups: [
    { id: 'g_ess', name: 'Essbereich', room: 'wohnen', members: ['l_ess1', 'l_ess2', 'l_ess3'], collapse: true },
    { id: 'g_tv', name: 'Fernseher-Licht', room: 'wohnen', members: [], collapse: true },
  ],
  // Hue Sync Box: Namen der HDMI-Eingänge 1–4
  syncInputs: ['TV', 'frei', 'frei', 'frei'],
  // Kaffeevollautomat: Favorit (für „Guten Morgen“ und Schnellwahl), Brüh-Erkennung an der Mess-Steckdose ab … Watt
  coffee: { fav: 'cappuccino', favStrength: 3, favMl: 0, thr: 800 },
  status: ['solar', 'akku', 'verbrauch', 'innen', 'warnung'],
  quick: [
    { id: 'q_morgen', name: 'Guten Morgen', icon: 'sunrise', acts: {
      c_wz: 'pos:100', c_sz: 'pos:100', c_kind: 'pos:100',
      l_diele: 'on:60', s_kueche: 'on', t_wz: 'target:22' } },
    { id: 'q_abend', name: 'Guten Abend', icon: 'moon', acts: {
      c_wz: 'pos:0', c_sz: 'pos:0', c_kind: 'pos:0',
      l_wz: 'on:40', l_steh: 'on:60', g_ess: 'on:50', l_diele: 'on:30', s_terrasse: 'on' } },
    { id: 'q_aus', name: 'Alles aus', icon: 'power', acts: {
      l_wz: 'off', l_steh: 'off', g_ess: 'off', l_sz: 'off', l_nacht: 'off', l_kind: 'off', l_diele: 'off',
      s_bad: 'off', s_kueche: 'off', s_terrasse: 'off', p_tv: 'off', p_desk: 'off',
      sp_bad: 'pause', sp_kind: 'pause', sp_sz: 'pause', sp_wz: 'pause', tv_wz: 'off', tv_sz: 'off', hs_box: 'sync:off' } },
    { id: 'q_kino', name: 'Kino', icon: 'film', acts: {
      c_wz: 'pos:0', l_wz: 'off', g_ess: 'off', l_steh: 'on:20', p_tv: 'on', sp_wz: 'play', tv_wz: 'app:Netflix', hs_box: 'sync:on' } },
  ],
  // Raumklima: Luftfeuchte-Grenzen (%) und Wohlfühltemperatur je Raum (°C von–bis)
  climate: { ok: 60, warn: 60, urgent: 70, dry: 35,
    temps: { wohnen: [22, 24], schlafen: [16, 19], bad: [22, 24], kind: [20, 22], kueche: [20, 22], diele: [19, 22], hwr: [16, 22] } },
  batWarn: 20,                  // Batterie-Warnung unter … %
  roomZoom: 100,                // Grundriss: Zoom beim Raum antippen in % (100 = Raum füllt die Fläche)
  planIdle: 30,                 // Grundriss: nach … Sekunden ohne Bedienung zurück zur Gesamtansicht (0 = nie)
  plugHigh: 300,                // Grundriss: Steckdose zeigt „viel Verbrauch“ ab … Watt
  // Müllabfuhr: Rhythmus je Tonne (every = Wochen, start = Datum einer Abholung), Erinnerung am Vortag
  waste: { remind: '18:00', rules: [], ics: [] },
  wxShow: true,                 // Wetter in der Gesamtansicht des Grundrisses
  hostWarn: { temp: 75, disk: 85, ram: 90, backupDays: 7 }, // HA-Rechner: Warnung ab … °C / % / Tage ohne Backup
  tvApps: [                     // Fire TV: App-Schnellstart (Name, Paketname für Home Assistant)
    ['Netflix', 'com.netflix.ninja'], ['YouTube', 'com.amazon.firetv.youtube'], ['Prime Video', 'com.amazon.avod'], ['Disney+', 'com.disney.disneyplus'],
    ['ARD Mediathek', 'de.swr.avp.ard.tv'], ['ZDFmediathek', 'com.zdf.android.mediathek'], ['Joyn', 'de.prosiebensat1digital.seventv'], ['Spotify', 'com.spotify.tv.android']],
  power: { price: 35, base: 12, abschlag: 60, start: '01-01', changes: [] }, // Strom: ct/kWh, €/Monat Grundpreis, €/Monat Abschlag, Beginn Abrechnungsjahr (MM-TT)
  people: [],                   // Wer ist zu Hause – Personen werden in der App angelegt
  // Kachel-Seiten (Tab „Kacheln“). Typen: light, speaker, plug, cover, heat, sensor, energy, weather, transit, quick, clock, calendar,
  // run, climate, status, air, list, sun, waste, cam, people
  // size: 's' = klein, 'w' = breit · room: optionaler Raumfilter · q: Schnellaktion · stop: Haltestelle (in der App wählen)
  tiles: { pages: [{ id: 'p1', name: 'Start', tiles: [
    { id: 't1', type: 'clock', size: 'w' }, { id: 't2', type: 'weather', size: 'w' },
    { id: 't3', type: 'light', size: 's' }, { id: 't4', type: 'speaker', size: 's' },
    { id: 't5', type: 'plug', size: 's' }, { id: 't6', type: 'cover', size: 's' },
    { id: 't7', type: 'heat', size: 's' }, { id: 't8', type: 'sensor', size: 's' },
    { id: 't9', type: 'energy', size: 'w' }, { id: 't10', type: 'transit', size: 'w' },
    { id: 't11', type: 'quick', size: 's', q: 'q_morgen' }, { id: 't12', type: 'quick', size: 's', q: 'q_abend' },
    { id: 't13', type: 'calendar', size: 'w' },
  ] }] },
};
/* ========================== ENDE HIER ANPASSEN ========================== */


/* Grundriss in Metern. x = nach rechts (Osten), y = nach unten (Süden).
   Abgeleitet aus dem Bauplan + Raumflächen; wird später durch den Scan ersetzt. */
const PLAN = {
  floors: [{
    id: 'wohnung', name: 'Wohnung',
    rooms: [
      { id: 'kind',     name: 'Kind',      area: 11.85, floor: '#d9c4a4', zone: 'kind',     rects: [[2.5, 0, 7.6, 2.4]] },
      { id: 'hwr',      name: 'HWR',       area: 4.69,  floor: '#c9ced3', zone: 'hwr',      rects: [[7.6, 0, 9.7, 2.4]] },
      { id: 'schlafen', name: 'Schlafen',  area: 13.61, floor: '#d9c4a4', zone: 'schlafen', rects: [[9.7, 0, 12.8, 4.7]] },
      { id: 'diele',    name: 'Diele',     area: 11.55, floor: '#d9c4a4', zone: 'offen',    rects: [[2.5, 2.4, 9.7, 4.1], [2.6, 4.1, 5.6, 5.2]] },
      { id: 'wohnen',   name: 'Wohnen',    area: 20.08, floor: '#d9c4a4', zone: 'offen',    rects: [[5.6, 4.1, 9.7, 7.9], [9.7, 4.7, 11.8, 7.9]] },
      { id: 'kueche',   name: 'Küche',     area: 8.56,  floor: '#d3d7db', zone: 'offen',    rects: [[2.6, 5.2, 5.6, 7.9]] },
      { id: 'bad',      name: 'Bad',       area: 9.02,  floor: '#cfd5da', zone: 'bad',      rects: [[0, 4.1, 2.6, 7.9]] },
      { id: 'terrasse', name: 'Terrasse',  area: 29.10, floor: '#b49e80', zone: 'aussen',   rects: [[0.3, 7.9, 11.8, 10.5]], outdoor: true },
    ],
    // Wände: a/b = Endpunkte, t = Stärke. kind: wall | window | glassdoor | railing
    walls: [
      // Außenwand Nord
      { a: [2.5, 0], b: [4.0, 0], t: 0.3 },
      { a: [4.0, 0], b: [6.0, 0], t: 0.3, kind: 'window', id: 'w_kind', face: 'N' },
      { a: [6.0, 0], b: [8.4, 0], t: 0.3 },
      { a: [8.4, 0], b: [9.1, 0], t: 0.3, kind: 'window', id: 'w_hwr', face: 'N' },
      { a: [9.1, 0], b: [10.1, 0], t: 0.3 },
      { a: [10.1, 0], b: [12.1, 0], t: 0.3, kind: 'window', id: 'w_schlafen', face: 'N' },
      { a: [12.1, 0], b: [12.8, 0], t: 0.3 },
      // Ost
      { a: [12.8, 0], b: [12.8, 4.7], t: 0.3 },
      { a: [11.8, 4.7], b: [11.8, 7.9], t: 0.3 },
      // Außenwand Süd
      { a: [0, 7.9], b: [0.9, 7.9], t: 0.3 },
      { a: [0.9, 7.9], b: [2.4, 7.9], t: 0.3, kind: 'window', id: 'w_bad', face: 'S' },
      { a: [2.4, 7.9], b: [3.8, 7.9], t: 0.3 },
      { a: [3.8, 7.9], b: [4.8, 7.9], t: 0.3, kind: 'window', id: 'w_kueche', face: 'S' },
      { a: [4.8, 7.9], b: [5.8, 7.9], t: 0.3 },
      { a: [5.8, 7.9], b: [8.6, 7.9], t: 0.3, kind: 'glassdoor', id: 'w_wohnen', face: 'S' },
      { a: [8.6, 7.9], b: [11.8, 7.9], t: 0.3 },
      // West / Treppenhaus (Wohnungstür bei y 2.9–3.8)
      { a: [0, 4.1], b: [0, 7.9], t: 0.3 },
      { a: [0, 4.1], b: [2.6, 4.1], t: 0.25 },
      { a: [2.5, 0], b: [2.5, 2.9], t: 0.25 },
      { a: [2.5, 3.8], b: [2.5, 4.1], t: 0.25 },
      // Innenwände
      { a: [2.5, 2.4], b: [3.9, 2.4], t: 0.12 },
      { a: [4.8, 2.4], b: [8.6, 2.4], t: 0.12 },
      { a: [9.4, 2.4], b: [9.7, 2.4], t: 0.12 },
      { a: [7.6, 0], b: [7.6, 2.4], t: 0.12 },
      { a: [9.7, 0], b: [9.7, 2.9], t: 0.15 },
      { a: [9.7, 3.9], b: [9.7, 4.7], t: 0.15 },
      { a: [9.7, 4.7], b: [11.8, 4.7], t: 0.15 },
      { a: [11.8, 4.7], b: [12.8, 4.7], t: 0.3 },
      { a: [6.9, 4.1], b: [9.7, 4.1], t: 0.12 },
      { a: [2.6, 4.1], b: [2.6, 4.3], t: 0.12 },
      { a: [2.6, 5.1], b: [2.6, 7.9], t: 0.12 },
      { a: [2.6, 5.2], b: [3.1, 5.2], t: 0.12 },
      // Terrassengeländer
      { a: [0.3, 10.5], b: [11.8, 10.5], t: 0.06, kind: 'railing' },
      { a: [0.3, 7.9], b: [0.3, 10.5], t: 0.06, kind: 'railing' },
      { a: [11.8, 7.9], b: [11.8, 10.5], t: 0.06, kind: 'railing' },
    ],
    // Türen (nur Markierung am Boden): Mittelpunkt + Ausrichtung
    doors: [
      { a: [2.5, 2.9], b: [2.5, 3.8], main: true },
      { a: [3.9, 2.4], b: [4.8, 2.4] },
      { a: [8.6, 2.4], b: [9.4, 2.4] },
      { a: [9.7, 2.9], b: [9.7, 3.9] },
      { a: [2.6, 4.3], b: [2.6, 5.1] },
    ],
    // Möbel: [x1, y1, x2, y2, Höhe, Farbe]
    furniture: [
      // Schlafen
      [10.9, 1.0, 12.72, 2.9, 0.48, '#e9e2d6'], [12.2, 1.05, 12.7, 2.85, 0.62, '#f6f3ee'],
      [12.25, 0.5, 12.72, 0.95, 0.5, '#b89a78'], [12.25, 2.95, 12.72, 3.4, 0.5, '#b89a78'],
      [9.85, 4.1, 11.75, 4.62, 1.0, '#cdbfae'],
      // Kind
      [6.1, 0.18, 7.5, 1.15, 0.45, '#e6dccd'], [2.68, 0.18, 3.9, 0.75, 0.74, '#c8ab88'],
      [2.68, 1.55, 3.05, 2.3, 1.0, '#c8ab88'],
      // HWR
      [7.72, 0.18, 8.35, 0.8, 0.85, '#eef1f3'], [9.05, 0.6, 9.6, 2.25, 1.0, '#bfc4c9'],
      // Diele
      [5.0, 2.5, 6.4, 2.86, 0.95, '#c8ab88'],
      // Wohnen
      [5.85, 5.85, 7.1, 6.65, 0.75, '#a9845e'],
      [5.95, 5.4, 6.35, 5.78, 0.45, '#8c6b4a'], [6.6, 5.4, 7.0, 5.78, 0.45, '#8c6b4a'],
      [5.95, 6.72, 6.35, 7.1, 0.45, '#8c6b4a'], [6.6, 6.72, 7.0, 7.1, 0.45, '#8c6b4a'],
      [7.1, 4.18, 9.6, 4.55, 0.5, '#d8d2c8'], // Fernseher selbst: Gerät tv_wz
      [9.0, 5.8, 10.15, 6.45, 0.4, '#b8956d'],
      [8.6, 7.05, 10.65, 7.72, 0.72, '#8e9aa8'], [10.7, 5.25, 11.62, 7.72, 0.72, '#8e9aa8'],
      [7.8, 5.65, 8.55, 6.45, 0.7, '#a7b1bd'],
      // Küche
      [4.92, 5.3, 5.55, 7.72, 0.92, '#f1f1ef'], [3.15, 7.25, 4.9, 7.72, 0.92, '#f1f1ef'],
      [3.15, 5.6, 3.72, 7.2, 1.0, '#e4e6e8'], [2.65, 5.25, 3.1, 7.72, 1.0, '#dcdfe2'],
      // Bad
      [0.18, 6.05, 0.92, 7.72, 0.55, '#fbfbfb'], [0.18, 4.75, 0.62, 5.5, 0.85, '#f4f4f4'],
      [2.05, 6.9, 2.48, 7.4, 0.42, '#fbfbfb'], [1.85, 5.55, 2.5, 6.35, 0.06, '#e8edf0'],
      // Terrasse
      [3.0, 8.65, 4.3, 9.45, 0.72, '#5d646d'], [2.55, 8.85, 2.9, 9.25, 0.45, '#6f7780'],
      [4.4, 8.85, 4.75, 9.25, 0.45, '#6f7780'],
      [10.55, 8.2, 11.6, 8.7, 0.55, '#2a2f37'],
      [6.4, 10.25, 10.4, 10.45, 1.05, '#1e3a5f'],
      [0.45, 10.0, 1.0, 10.4, 0.6, '#5e8a4e'], [11.15, 10.0, 11.65, 10.4, 0.7, '#5e8a4e'],
    ],
  }],
};

/* Demo-Geräte – so wie Saschas echte Geräte, Positionen vorerst geschätzt. */
const DEVICES = [
  { id: 'l_wz',    type: 'light', name: 'Deckenlicht', room: 'wohnen',   x: 9.4,  y: 6.1,  brand: 'Philips Hue', model: 'White & Color', color: true, radius: 3.6, st: { on: false, bri: 80, color: '#ffd8a8' } },
  { id: 'l_steh',  type: 'light', name: 'Stehlampe',   room: 'wohnen',   x: 11.3, y: 4.95, brand: 'Philips Hue', model: 'White & Color', color: true, radius: 2.6, st: { on: true,  bri: 60, color: '#ffa25c' } },
  // Esstisch: 3 Hängelampen, gruppiert als „Essbereich“ (siehe groups oben)
  { id: 'l_ess1',  type: 'light', name: 'Esstisch links',  room: 'wohnen', x: 6.0,  y: 6.25, brand: 'Philips Hue', model: 'White Ambiance', ct: true, radius: 1.7, st: { on: false, bri: 70, color: '#ffe0b5' } },
  { id: 'l_ess2',  type: 'light', name: 'Esstisch Mitte',  room: 'wohnen', x: 6.45, y: 6.25, brand: 'Philips Hue', model: 'White Ambiance', ct: true, radius: 1.7, st: { on: false, bri: 70, color: '#ffe0b5' } },
  { id: 'l_ess3',  type: 'light', name: 'Esstisch rechts', room: 'wohnen', x: 6.9,  y: 6.25, brand: 'Philips Hue', model: 'White Ambiance', ct: true, radius: 1.7, st: { on: false, bri: 70, color: '#ffe0b5' } },
  { id: 'l_sz',    type: 'light', name: 'Deckenlicht', room: 'schlafen', x: 10.3, y: 2.0,  brand: 'Philips Hue', model: 'White & Color', color: true, radius: 3.2, st: { on: false, bri: 70, color: '#ffe0b5' } },
  { id: 'l_nacht', type: 'light', name: 'Nachttisch',  room: 'schlafen', x: 12.45, y: 0.72, brand: 'Philips Hue', model: 'Go', color: true, radius: 1.8, st: { on: false, bri: 40, color: '#ff8a6a' } },
  { id: 'l_kind',  type: 'light', name: 'Deckenlicht', room: 'kind',     x: 5.0,  y: 1.3,  brand: 'Philips Hue', model: 'White & Color', color: true, radius: 3.2, st: { on: false, bri: 80, color: '#ffe0b5' } },
  { id: 'l_diele', type: 'light', name: 'Spots',       room: 'diele',    x: 6.0,  y: 3.25, brand: 'Philips Hue', model: 'White Ambiance', ct: true,  radius: 3.4, st: { on: false, bri: 60, color: '#ffe8c8' } },
  { id: 's_bad',   type: 'switch', name: 'Licht',      room: 'bad',      x: 1.3,  y: 5.4,  brand: 'Bseed', model: 'Lichtschalter', radius: 2.8, watt: 18, st: { on: false } },
  { id: 's_kueche', type: 'switch', name: 'Licht',     room: 'kueche',   x: 4.1,  y: 6.4,  brand: 'Bseed', model: 'Lichtschalter', radius: 2.6, watt: 24, st: { on: false } },
  { id: 's_terrasse', type: 'switch', name: 'Außenlicht', room: 'terrasse', x: 1.2, y: 8.35, brand: 'Bseed', model: 'Lichtschalter', radius: 3.4, watt: 12, st: { on: false } },
  { id: 'c_wz',    type: 'cover', name: 'Rollo Terrassentür', room: 'wohnen', window: 'w_wohnen', x: 7.2, y: 7.45, brand: 'Refoss', model: 'Rollladen-Schalter', st: { pos: 100, target: 100 } },
  { id: 'c_sz',    type: 'cover', name: 'Rollo',       room: 'schlafen', window: 'w_schlafen', x: 11.1, y: 0.45, brand: 'Bseed', model: 'Rollladen-Schalter', st: { pos: 100, target: 100 } },
  { id: 'c_kind',  type: 'cover', name: 'Rollo',       room: 'kind',     window: 'w_kind', x: 5.0, y: 0.45, brand: 'Bseed', model: 'Rollladen-Schalter', st: { pos: 100, target: 100 } },
  { id: 't_wz',    type: 'thermostat', name: 'Fußbodenheizung', room: 'wohnen', x: 6.2, y: 4.5, brand: 'Refoss', model: 'Thermostat', st: { mode: 'heat', target: 22, cur: 21.4, floor: 25.8 } },
  { id: 'p_tv',    type: 'plug', name: 'Fernseher',    room: 'wohnen',   x: 8.3,  y: 4.5,  brand: 'Eightree', model: 'Steckdose', watt: 95, st: { on: false, w: 0, today: 0.31 } },
  { id: 'p_wm',    type: 'plug', name: 'Waschmaschine', room: 'hwr',     x: 8.05, y: 1.0,  brand: 'Eightree', model: 'Steckdose', watt: 0, run: 'wash', st: { on: true, w: 2, today: 0.84 } },
  { id: 'p_kaffee', type: 'plug', name: 'Kaffeemaschine', room: 'kueche', x: 5.22, y: 5.9, brand: 'Eightree', model: 'Steckdose', watt: 3, measure: true, st: { on: true, w: 3, today: 0.22 } },
  // Kaffeevollautomat (Home Connect) – Strom kommt von der Mess-Steckdose p_kaffee (Modus „Nur messen“)
  { id: 'co_kaffee', type: 'coffee', name: 'Kaffeevollautomat', room: 'kueche', x: 4.55, y: 5.45, brand: 'Siemens', model: 'EQ.9 plus connect s500', plug: 'p_kaffee',
    st: { on: true, state: 'ready', drink: '', left: 0, total: 0, strength: 3, two: false, water: 80, tray: 20, milkN: 0 } },
  { id: 'p_spuel', type: 'plug', name: 'Geschirrspüler', room: 'kueche',  x: 3.95, y: 7.45, brand: 'Eightree', model: 'Steckdose', watt: 0, run: 'dish', st: { on: true, w: 0.5, today: 0.42 } },
  { id: 'p_desk',  type: 'plug', name: 'Schreibtisch', room: 'kind',     x: 3.3,  y: 1.0,  brand: 'Eightree', model: 'Steckdose', watt: 45, st: { on: false, w: 0, today: 0.12 } },
  { id: 'm_diele', type: 'motion', name: 'Bewegungsmelder', room: 'diele', x: 3.25, y: 3.55, brand: 'Philips Hue', model: 'Motion Sensor', st: { motion: false, last: null, temp: 20.8, lux: 38, bat: 74 } },
  { id: 'm_bad',   type: 'motion', name: 'Bewegungsmelder', room: 'bad',   x: 0.6,  y: 4.6,  brand: 'Philips Hue', model: 'Motion Sensor', st: { motion: false, last: null, temp: 22.6, lux: 12, bat: 18 } },
  { id: 'pr_hwr',  type: 'presence', name: 'Präsenzmelder', room: 'hwr', x: 9.1,  y: 1.7,  brand: 'Sonoff', model: 'SNZB-06P', st: { occ: false, since: null } },
  { id: 'k_diele', type: 'camera', name: 'Kamera Eingang', room: 'diele', x: 2.9, y: 3.05, brand: 'Eufy', model: 'Indoor Cam', st: { online: true, last: null } },
  { id: 'sp_bad',  type: 'speaker', name: 'Sonos One', room: 'bad',     x: 1.75, y: 7.45, brand: 'Sonos', model: 'One (mit Alexa)', st: { playing: false, vol: 22, muted: false, idx: 0, pos: 0, group: null } },
  { id: 'sp_kind', type: 'speaker', name: 'Play:5',    room: 'kind',    x: 7.1,  y: 1.85, brand: 'Sonos', model: 'Play:5 (1. Generation)', s1: true, st: { playing: false, vol: 30, muted: false, idx: 5, pos: 0, group: null } },
  { id: 'sp_sz',   type: 'speaker', name: 'Play:5',    room: 'schlafen', x: 9.98, y: 0.6, brand: 'Sonos', model: 'Play:5 (2. Generation)', st: { playing: false, vol: 18, muted: false, idx: 3, pos: 0, group: null } },
  { id: 'sp_wz',   type: 'speaker', name: 'Heimkino',  room: 'wohnen',  x: 8.7,  y: 4.72, brand: 'Sonos', model: 'Soundbar + Sub + 2× Play:1', icon: 'soundbar', home: true,
    st: { playing: false, vol: 35, muted: false, idx: 8, pos: 0, group: null, sub: true, surround: true, night: false, speech: false, subLvl: 0, surLvl: 0, surMode: 'ambient' } },
  // Heimkino-Lautsprecher: gehören zur Soundbar (parent), Rolle sub | sl | sr
  { id: 'sp_sub',  type: 'satellite', name: 'Subwoofer',     room: 'wohnen', x: 9.35, y: 4.6,  brand: 'Sonos', model: 'Sub', parent: 'sp_wz', role: 'sub', st: {} },
  { id: 'sp_sl',   type: 'satellite', name: 'Surround links', room: 'wohnen', x: 6.3,  y: 7.4,  brand: 'Sonos', model: 'Play:1', parent: 'sp_wz', role: 'sl', st: {} },
  { id: 'sp_sr',   type: 'satellite', name: 'Surround rechts', room: 'wohnen', x: 9.4, y: 7.4,  brand: 'Sonos', model: 'Play:1', parent: 'sp_wz', role: 'sr', st: {} },
  // Demo-Kontakte (Tür/Fenster): zum Ausprobieren, darfst du löschen
  { id: 'k_tuer',  type: 'contact', name: 'Wohnungstür',  room: 'diele',  x: 2.75, y: 3.35, brand: 'Sonstige', model: 'Kontakt', door: 0, st: { open: false, bat: 92 } },
  { id: 'k_terr',  type: 'contact', name: 'Terrassentür', room: 'wohnen', x: 6.3,  y: 7.7,  brand: 'Sonstige', model: 'Kontakt', window: 'w_wohnen', st: { open: false, bat: 88 } },
  // Fernseher mit Fire TV Stick
  { id: 'tv_wz',   type: 'tv', name: 'Fernseher',      room: 'wohnen',   x: 8.3,  y: 4.27, brand: 'Amazon', model: 'Fire TV Stick', tvSize: 65, mount: 'sb', face: 'S', st: { on: false, app: '' } },
  { id: 'tv_sz',   type: 'tv', name: 'Fernseher',      room: 'schlafen', x: 9.95, y: 1.95, brand: 'Amazon', model: 'Fire TV Stick', tvSize: 45, mount: 'hsb', face: 'E', st: { on: false, app: '' } },
  // Hue Sync Box: steuert die Sync-Lampen hinter dem Fernseher (Lampen wählst du in der Verwaltung)
  { id: 'hs_box',  type: 'syncbox', name: 'Hue Sync Box',  room: 'wohnen',   x: 8.85, y: 4.35, brand: 'Philips Hue', model: 'Play HDMI Sync Box', tv: 'tv_wz', lights: [],
    st: { on: true, sync: false, mode: 'video', intensity: 'moderate', bri: 80, input: 1 } },
  { id: 'sol',     type: 'solar', name: 'Solarbank',   room: 'terrasse', x: 11.05, y: 8.45, brand: 'Anker', model: 'Solix', st: { pv: 0, soc: 46, out: 200, today: 0 } },
];
