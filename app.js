/* SmartHome v0.1 – Demo-Oberfläche (noch ohne Home Assistant) */
'use strict';
const VERSION = '0.14';
let curTab = 'v-plan';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const deep = o => JSON.parse(JSON.stringify(o));
const fmt1 = v => v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtW = w => w >= 1000 ? fmt1(w / 1000) + ' kW' : Math.round(w) + ' W';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hhmm = d => d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

/* ---------------- Icons ---------------- */
const IC = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  bulbs: '<path d="M3 3h18M6 3v4M12 3v6M18 3v4"/><path d="M3.5 11L6 7l2.5 4z"/><path d="M9.5 13L12 9l2.5 4z"/><path d="M15.5 11L18 7l2.5 4z"/><path d="M6 14v1M12 16v1M18 14v1"/>',
  sync: '<rect x="6" y="7" width="12" height="9" rx="1.5"/><path d="M3 9.5v4M21 9.5v4M9 3.5h6M12 19v2M9 21h6"/>',
  coffee: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3c-.6 1 .6 2 0 3M12 3c-.6 1 .6 2 0 3"/>',
  home: '<path d="M3 11l9-8 9 8v10H3z"/><path d="M9 21v-6h6v6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  switch: '<rect x="6" y="3" width="12" height="18" rx="2.5"/><rect x="9.5" y="7" width="5" height="10" rx="1.2"/>',
  blinds: '<path d="M4 4h16M6 4v13M18 4v13M6 8h12M6 12h12M6 16h12"/><path d="M12 17v3"/>',
  thermo: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
  plug: '<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0V8zM12 16v5"/>',
  motion: '<circle cx="13.5" cy="4.5" r="1.8"/><path d="M8 21l3-5 3 2.5V21M6 11l3.5-3h4l2 3.5 3 1M11 16l1.5-5"/>',
  presence: '<circle cx="12" cy="12" r="2"/><path d="M8 8a5.7 5.7 0 0 0 0 8M16 8a5.7 5.7 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
  camera: '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 11l5-3v8l-5-3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  battery: '<rect x="2.5" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><path d="M6 10v4M9.5 10v4"/>',
  grid2: '<path d="M12 2v20M7 6l5-4 5 4M5 10h14M3 15h18"/>',
  warn: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5M12 18v.01"/>',
  rotL: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  rotR: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  center: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  sunrise: '<path d="M3 18h18M7 15a5 5 0 0 1 10 0M12 4v5M9.5 6.5L12 4l2.5 2.5M4.5 10.5l1.5 1.5M19.5 10.5L18 12"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  power: '<path d="M12 3v9"/><path d="M6.3 7a8 8 0 1 0 11.4 0"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  door: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18"/><path d="M15 12v.01"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  chevL: '<path d="M15 6l-6 6 6 6"/>',
  tv: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  sub: '<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01M11 6.5h6M11 17.5h6"/>',
  gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-6"/><path d="M12 6v2M6.3 9.3l1.4 1.4M17.7 9.3l-1.4 1.4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
  euro: '<path d="M17.5 6.5A6.5 6.5 0 1 0 17.5 17.5"/><path d="M4 10.5h9M4 13.5h9"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7c1.9 0 3.5-.6 4.9-1.4"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  contact: '<rect x="4" y="3" width="10" height="18" rx="1.5"/><path d="M11 12v.01M18 7v10M21 5v14"/>',
  pencil: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  back: '<path d="M21 6H9l-6 6 6 6h12z"/><path d="M16 10l-4 4M12 10l4 4"/>',
  speaker: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><circle cx="12" cy="14.5" r="3.2"/><circle cx="12" cy="7" r="1.1"/>',
  soundbar: '<rect x="2" y="9" width="20" height="6" rx="2"/><path d="M6 12h.01M10 12h.01M14 12h.01M18 12h.01"/>',
  note: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  prev: '<path d="M18 5.5L9 12l9 6.5zM6 5v14"/>',
  next: '<path d="M6 5.5L15 12l-9 6.5zM18 5v14"/>',
  vol: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9.5l4.5 5M21.5 9.5l-4.5 5"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.9 1.4-1.8-.3-.9.3-1.8 1.3-1.8H17a4 4 0 0 0 4-4c0-5.6-4-10.4-9-10.4z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z"/>',
  cloudsun: '<path d="M10 2.5v1.5M4.6 4.6l1 1M2.5 10H4M15.4 5.6l1-1"/><path d="M6.6 11.5a3.6 3.6 0 0 1 6.8-2.6"/><path d="M8.5 20.5h9a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6 1.2 2.9 2.9 0 0 0 .2 5.8z"/>',
  rain: '<path d="M7 14h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 14z"/><path d="M8.5 17l-1 3M12.5 17l-1 3M16.5 17l-1 3"/>',
  snow: '<path d="M7 14h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 14z"/><path d="M8 18h.01M12 19.5h.01M16 18h.01M10 21.5h.01M14 21.5h.01"/>',
  fog: '<path d="M4 8h16M3 12h18M5 16h14M8 20h8"/>',
  storm: '<path d="M7 14h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 14z"/><path d="M12.5 13.5L10 18h4l-2.5 4.5"/>',
  wind: '<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h6"/>',
  transit: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10.5h14M8 21l1.5-4M16 21l-1.5-4"/><circle cx="8.5" cy="13.8" r=".9"/><circle cx="15.5" cy="13.8" r=".9"/>',
  tiles: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  walk: '<circle cx="13" cy="4" r="1.8"/><path d="M10 21l2-6-2-3 1-4 3 2 3 1M8.5 13.5L7 17"/>',
  washer: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4.5"/><path d="M7.5 6.5h.01M10.5 6.5h.01"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  leaf: '<path d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14z"/><path d="M5 19c3-4 6-7 10-10"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 5.5 5"/>',
  pin: '<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24">${IC[n] || IC.star}</svg>`;
const TYPE_IC = { light: 'bulb', switch: 'bulb', cover: 'blinds', thermostat: 'thermo', plug: 'plug', motion: 'motion', presence: 'presence', camera: 'camera', solar: 'sun', contact: 'contact', speaker: 'speaker', satellite: 'speaker', tv: 'tv', meter: 'gauge', coffee: 'coffee', group: 'bulbs', syncbox: 'sync' };
const devIcon = d => d.icon || (d.type === 'satellite' && d.role === 'sub' ? 'sub' : TYPE_IC[d.type]);
/* ---------- v0.13: Knopfleiste rechts – eingeklappt, Menüknopf ---------- */
const CTL = { open: false, timer: 0, sig: '' };
function ctlInit() {
  const pc = $('.planctl'); if (!pc || $('#ctlMenu')) return;
  const m = document.createElement('button'); m.className = 'round'; m.id = 'ctlMenu'; m.setAttribute('aria-label', 'Menü');
  m.innerHTML = ic('menu') + '<span class="cdot"></span>';
  pc.prepend(m); pc.classList.add('closed');
  m.onclick = e => { e.stopPropagation(); ctlSet(!CTL.open); };
  pc.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b !== m) setTimeout(() => ctlSet(false), 120); });
  wrap.addEventListener('pointerdown', e => { if (CTL.open && !e.target.closest('.planctl')) ctlSet(false); }, true);
  // Wisch vom rechten Rand öffnet
  let sx = null, sy = 0;
  wrap.addEventListener('touchstart', e => { const t = e.touches[0], r = wrap.getBoundingClientRect(); sx = t.clientX > r.right - 26 ? t.clientX : null; sy = t.clientY; }, { passive: true, capture: true });
  wrap.addEventListener('touchmove', e => { if (sx == null) return; const t = e.touches[0]; if (sx - t.clientX > 36 && Math.abs(t.clientY - sy) < 50) { sx = null; ctlSet(true); } }, { passive: true, capture: true });
  setInterval(ctlSync, 350); ctlSync();
}
function ctlSet(o) {
  CTL.open = o; clearTimeout(CTL.timer);
  if (o) CTL.timer = setTimeout(() => ctlSet(false), 6000);
  CTL.sig = ''; ctlSync();
}
function ctlSync() {
  const pc = $('.planctl'); if (!pc) return;
  const keep = new Set();
  if (REPLAY.on) keep.add('repBtn');
  else {
    if (editMode) ['rotL', 'rotR', 'recenter', 'editBtn'].forEach(k => keep.add(k));
    else if (PV.room) ['rotL', 'rotR'].forEach(k => keep.add(k));
    if (PV.layer) keep.add('layBtn');
  }
  const active = !!(PV.layer || REPLAY.on || PV.show);
  const sig = CTL.open + '|' + [...keep].join(',') + '|' + active;
  if (sig === CTL.sig) return; CTL.sig = sig;
  pc.classList.toggle('closed', !CTL.open); pc.classList.toggle('open', CTL.open);
  const m = $('#ctlMenu'); m.classList.toggle('dot', active && !CTL.open); m.classList.toggle('active', CTL.open);
  let i = 0;
  for (const b of pc.children) {
    if (b === m) continue;
    const k = keep.has(b.id);
    b.classList.toggle('keep', k);
    b.style.transitionDelay = CTL.open ? (i++ * 35) + 'ms' : '0ms';
    if (REPLAY.on && !k) b.classList.add('ctlhide'); else b.classList.remove('ctlhide');
  }
}


/* ---------- v0.14: Lampengruppen + Hue Sync Box ---------- */
const SYNC_MODE = { video: 'Video', music: 'Musik', game: 'Spiel' };
const SYNC_INT = { subtle: 'Dezent', moderate: 'Mittel', high: 'Hoch', intense: 'Intensiv' };
const SYNC_SPD = { subtle: 0.45, moderate: 0.8, high: 1.25, intense: 1.9 };
// Farbe einer Sync-Lampe: wechselt passend „zum Bild“ (Demo), je Lampe leicht versetzt
function syncCol(sb, i, t) {
  const st = sb ? sb.st : { mode: 'video', intensity: 'moderate', bri: 80 }, sp = SYNC_SPD[st.intensity] || 0.8;
  let hue, bri;
  if (st.mode === 'music') { const beat = Math.pow(Math.max(0, Math.sin(t * 7.5 * sp)), 6); hue = (t * 40 * sp + i * 70) % 360; bri = 0.35 + 0.65 * beat; }
  else if (st.mode === 'game') { hue = (200 + 160 * fxNoise(t * 2.2 * sp, i * 2.1)) % 360; bri = 0.6 + 0.4 * Math.abs(fxNoise(t * 4 * sp, i)); }
  else { hue = (210 + 120 * fxNoise(t * 0.35 * sp, i * 1.3) + 60 * Math.sin(t * 0.07)) % 360; bri = 0.65 + 0.3 * fxNoise(t * 1.1 * sp, i + 3); }
  const hx = hsvHex((hue + 360) % 360, 0.85, 1);
  return { c: hex(hx), hex: hx, bri: clamp(bri * (st.bri || 80) / 100, 0.05, 1) };
}
function syncSet(d, on, quiet) {
  if (REPLAY.on) return toast('Rückblick läuft – Steuern ist pausiert');
  const ls = (d.lights || []).map(id => BY[id]).filter(Boolean);
  if (on && !ls.length) { if (!quiet) toast('Erst Sync-Lampen wählen: Verwaltung → Geräte → Hue Sync Box'); return; }
  for (const l of ls) {
    if (on && !l.st.sync) { l._pre = { on: l.st.on, bri: l.st.bri, color: l.st.color }; Object.assign(l.st, { sync: true, on: true }); }
    if (!on && l.st.sync) { Object.assign(l.st, { sync: false }, l._pre || { on: false }); }
    histRec(l.id, { on: l.st.on });
  }
  setDev(d.id, { sync: on }, quiet); dirty = true;
}
// Wand hinter dem Fernseher: farbiges Licht der Sync-Lampen (links, rechts, oben)
function syncGlow(tv, tn) {
  const sb = DEV.find(x => x.type === 'syncbox' && x.tv === tv.id && x.st.sync); if (!sb) return false;
  const g = tvGeom(tv), b = g.tv, f = FACE_N[tvFace(tv)], nx = f[0], ny = f[1], lx = -ny, ly = nx;
  const cx = (b.r[0] + b.r[2]) / 2 - nx * 0.12, cy = (b.r[1] + b.r[3]) / 2 - ny * 0.12, w = Math.max(b.r[2] - b.r[0], b.r[3] - b.r[1]);
  const zm = (b.z1 + b.z2) / 2, t = tn / 1000, sc = view.scale;
  const spots = [[cx - lx * w * 0.5, cy - ly * w * 0.5, zm, 0], [cx + lx * w * 0.5, cy + ly * w * 0.5, zm, 1], [cx, cy, b.z2 + 0.08, 2]];
  if (FOCUS && devRoom(tv) !== FOCUS) return true;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, z, i] of spots) {
    const c = syncCol(sb, i, t), p = proj(x, y, z), r = sc * w * (0.75 + 0.15 * c.bri);
    const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    gr.addColorStop(0, rgb(c.c, 0.55 * c.bri)); gr.addColorStop(0.45, rgb(c.c, 0.22 * c.bri)); gr.addColorStop(1, rgb(c.c, 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore(); return true;
}
function openGroup(g) {
  const sb = g.st.sync ? DEV.find(x => x.type === 'syncbox' && g.members.some(id => (x.lights || []).includes(id))) : null;
  const h = shead('bulbs', g.name, `${roomName(g.room)} · ${g.members.length} Lampen`) + `<div class="card">
    <div class="row" data-gfull="1"><div class="ricon light">${ic('bulbs')}</div><div class="rtxt"><b>${esc(g.name)} (alle)</b><span data-val="${g.id}"></span></div><label class="tog"><input type="checkbox" data-tog="${g.id}"><span></span></label></div>
    ${sb ? `<div class="row" data-gsync="1"><div class="ricon">${ic('sync')}</div><div class="rtxt"><b>Hue Sync</b><span>${esc(valText(sb))}</span></div><span class="chev">${ic('chev')}</span></div>` : ''}</div>
    <div class="sectiontitle">Einzeln</div><div class="card">${g.members.map(id => BY[id]).filter(Boolean).map(devRow).join('')}</div>`;
  openSheet(h, r => {
    bindRows(r);
    const f = r.querySelector('[data-gfull]'); f.onclick = e => { if (e.target.closest('.tog')) return; g._full = true; openDevice(g); g._full = false; };
    const sy = r.querySelector('[data-gsync]'); if (sy) sy.onclick = () => openSync(sb);
  }, () => updateValues($('#sheetBody')));
}
function editGroup(i) {
  const g = S.groups[i]; if (!g) return;
  const h = shead('bulbs', 'Lampengruppe', 'Gemeinsam schalten') + `<div class="card">
    <div class="field"><label>Name</label><input type="text" id="gName" value="${esc(g.name)}"></div>
    <div class="field"><label>Raum</label><select id="gRoom">${opt(FLOOR.rooms.map(r => [r.id, r.name]), g.room)}</select></div>
    <div class="field"><label>Im Grundriss als ein Knopf</label><label class="tog"><input type="checkbox" id="gCol" ${g.collapse !== false ? 'checked' : ''}><span></span></label></div></div>
    <div class="sectiontitle">Lampen</div><div class="card">${DEV.filter(d => d.type === 'light').map(d => `<label class="check"><input type="checkbox" data-gm="${d.id}" ${(g.members || []).includes(d.id) ? 'checked' : ''}>${ic('bulb')}<span>${esc(d.name)} · ${roomName(d.room)}</span></label>`).join('')}</div>
    <div class="btnrow"><button class="btn danger" id="gDel">${ic('trash')} Gruppe löschen</button></div>`;
  openSheet(h, r => {
    const sv = () => { saveSettings(); rebuild(); };
    $('#gName', r).onchange = e => { g.name = e.target.value.trim() || g.name; sv(); };
    $('#gRoom', r).onchange = e => { g.room = e.target.value; sv(); };
    $('#gCol', r).onchange = e => { g.collapse = e.target.checked; sv(); };
    r.querySelectorAll('[data-gm]').forEach(c => c.onchange = () => { g.members = [...r.querySelectorAll('[data-gm]')].filter(x => x.checked).map(x => x.dataset.gm); sv(); });
    $('#gDel', r).onclick = () => { if (!confirm(`Gruppe „${g.name}“ löschen? Die Lampen bleiben.`)) return; S.groups.splice(i, 1); for (const q of S.quick) if (q.acts) delete q.acts[g.id]; saveSettings(); closeSheet(); rebuild(); };
  });
  $('#sheet').addEventListener('transitionend', () => { if (!$('#sheet').classList.contains('on') && curTab === 'v-admin') renderAdmin(); }, { once: true });
}
function openSync(d) {
  const chips = (k, map) => Object.entries(map).map(([v, n]) => `<button class="chip" data-${k}="${v}">${n}</button>`).join('');
  const h = shead('sync', d.name, `${roomName(d.room)} · ${d.model}`) + `
    <div class="ctl"><div class="ctlrow"><b data-val="${d.id}"></b><label class="tog"><input type="checkbox" id="sbOn"><span></span></label></div>
      ${(d.lights || []).length ? '' : '<div class="sub" style="margin-top:6px">Noch keine Sync-Lampen gewählt – Verwaltung → Geräte → Hue Sync Box.</div>'}</div>
    <div class="ctl"><div class="lbl">Modus</div><div class="chips wrap">${chips('sm', SYNC_MODE)}</div></div>
    <div class="ctl"><div class="lbl">Stärke</div><div class="chips wrap">${chips('si', SYNC_INT)}</div></div>
    <div class="ctl"><div class="lbl">Helligkeit <b id="sbBL"></b></div>${slider('sbB', d.st.bri, 1, 100)}</div>
    <div class="ctl"><div class="lbl">HDMI-Eingang</div><div class="chips wrap">${[1, 2, 3, 4].map(i => `<button class="chip" data-sin="${i}">${i} · ${esc((S.syncInputs || [])[i - 1] || '')}</button>`).join('')}</div></div>
    <div class="sectiontitle">Sync-Lampen</div><div class="card">${(d.lights || []).map(id => BY[id]).filter(Boolean).map(l => `<div class="row"><div class="ricon light">${ic('bulb')}</div><div class="rtxt"><b>${esc(l.name)}</b><span data-val="${l.id}"></span></div><i class="sbdot" data-sbd="${l.id}"></i></div>`).join('') || '<div class="note">keine</div>'}</div>`;
  openSheet(h, r => {
    $('#sbOn', r).onchange = e => syncSet(d, e.target.checked);
    r.querySelectorAll('[data-sm]').forEach(b => b.onclick = () => setDev(d.id, { mode: b.dataset.sm }));
    r.querySelectorAll('[data-si]').forEach(b => b.onclick = () => setDev(d.id, { intensity: b.dataset.si }));
    r.querySelectorAll('[data-sin]').forEach(b => b.onclick = () => setDev(d.id, { input: +b.dataset.sin }));
    bindSlider($('#sbB', r), (v, fin) => { $('#sbBL').textContent = v + ' %'; setDev(d.id, { bri: v }, !fin); });
  }, () => {
    if (!$('#sbOn')) return;
    $('#sbOn').checked = !!d.st.sync; $('#sbBL').textContent = d.st.bri + ' %';
    $$('[data-sm]').forEach(b => b.classList.toggle('on', b.dataset.sm === d.st.mode));
    $$('[data-si]').forEach(b => b.classList.toggle('on', b.dataset.si === d.st.intensity));
    $$('[data-sin]').forEach(b => b.classList.toggle('on', +b.dataset.sin === d.st.input));
    updateValues($('#sheetBody'));
    const t = performance.now() / 1000; $$('[data-sbd]').forEach(el => { const l = BY[el.dataset.sbd]; el.style.background = l && l.st.sync ? syncCol(d, d.lights.indexOf(l.id), t).hex : 'var(--surface2)'; });
  });
}

/* ---------- v0.13: Kaffeevollautomat Siemens EQ.9 plus connect s500 ---------- */
// [Schlüssel, Name, Standardmenge ml, min, max, Kaffee (Stärke wählbar), 2 Tassen möglich, Milch]
const COFFEE_DRINKS = [
  ['espresso', 'Espresso', 40, 35, 60, 1, 1, 0], ['ristretto', 'Ristretto', 25, 20, 40, 1, 1, 0], ['doppio', 'Doppio+', 80, 70, 120, 1, 0, 0],
  ['kaffee', 'Kaffee', 180, 100, 300, 1, 1, 0], ['cappuccino', 'Cappuccino', 200, 120, 300, 1, 1, 1], ['latte', 'Caffè Latte', 250, 150, 350, 1, 1, 1],
  ['macchiato', 'Latte Macchiato', 300, 200, 400, 1, 1, 1], ['flatwhite', 'Flat White', 200, 120, 280, 1, 1, 1],
  ['schaum', 'Milchschaum', 150, 80, 300, 0, 0, 1], ['warm', 'Warme Milch', 200, 100, 300, 0, 0, 1], ['heiss', 'Heiße Milch', 200, 100, 300, 0, 0, 1], ['wasser', 'Heißwasser', 200, 50, 400, 0, 0, 0]];
const CD = k => COFFEE_DRINKS.find(x => x[0] === k) || COFFEE_DRINKS[4];
const COFFEE_ST = { ready: 'Bereit', brew: 'Brüht', water: 'Wassertank leer', tray: 'Schale voll', milk: 'Milchsystem reinigen', off: 'Aus (Standby)' };
const fmtCt = v => (v ?? 0).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' ct';
function coffeeText(d) {
  const s = d.st;
  if (s.state === 'brew') return `${CD(s.drink)[1]}${s.two ? ' · 2 Tassen' : ''} · noch ${mmss(Math.max(0, s.left))}`;
  return COFFEE_ST[s.state] || 'Bereit';
}
const coffeeShort = d => d.st.state === 'brew' ? 'brüht' : d.st.state === 'ready' ? 'bereit' : d.st.state === 'off' ? 'aus' : '!';
// Leistung der Mess-Steckdose folgt dem Gerät: Mahlen → Aufheizen → Pumpe
function coffeePlugW(c) {
  if (!c || c.st.state === 'off') return 0.4;
  if (c.st.state !== 'brew') return 2.4 + 0.3 * Math.random();
  const p = 1 - c.st.left / Math.max(1, c.st.total);
  return p < 0.12 ? 140 + 30 * Math.random() : p < 0.78 ? 1340 + 60 * Math.random() : 55 + 20 * Math.random();
}
function coffeeBrew(d, k, strength, ml, two, quiet) {
  if (REPLAY.on) return toast('Rückblick läuft – Steuern ist pausiert');
  const s = d.st, dr = CD(k);
  if (s.state === 'off') s.state = 'ready', s.on = true;
  if (s.state === 'brew') return quiet || toast('Er brüht gerade schon');
  if (s.state !== 'ready') return toast(`${d.name}: ${COFFEE_ST[s.state]}`);
  const amount = ml || dr[2], n = two && dr[6] ? 2 : 1;
  const total = Math.round((dr[5] ? 22 : 14) + amount / 9) * (n === 2 ? 1.6 : 1);
  Object.assign(s, { state: 'brew', drink: dr[0], left: total, total, strength: strength || 3, ml: amount, two: n === 2 });
  d._cups = n; histRec(d.id, { state: 'brew' });
  log('switch', 'coffee', `${d.name}: ${dr[1]}${n === 2 ? ' (2 Tassen)' : ''} gestartet`);
  if (!quiet) toast(`${dr[1]} wird zubereitet`);
  dirty = true; refresh();
}
function coffeeTick(dt) {
  for (const d of DEV) if (d.type === 'coffee' && d.st.state === 'brew') {
    const s = d.st; s.left -= dt;
    if (s.left > 0) continue;
    const dr = CD(s.drink), n = s.two ? 2 : 1;
    s.water = Math.max(0, s.water - Math.round(s.ml * n / 18));
    if (dr[5]) s.tray = Math.min(100, s.tray + 9 * n);
    if (dr[7]) s.milkN = (s.milkN || 0) + n;
    s.state = s.water <= 0 ? 'water' : s.tray >= 100 ? 'tray' : s.milkN >= 8 ? 'milk' : 'ready';
    s.left = 0; histRec(d.id, { state: s.state });
    log('switch', 'coffee', `${d.name}: ${dr[1]} fertig${s.state !== 'ready' ? ' · ' + COFFEE_ST[s.state] : ''}`);
    if (s.state !== 'ready') toast(`${d.name}: ${COFFEE_ST[s.state]}`);
    dirty = true; refresh();
  }
}
// Brühvorgang an der Mess-Steckdose erkennen: Leistungsspitze ab S.coffee.thr Watt, Ende wenn < 100 W für 5 s
const CLOG_LS = 'wohnwerk.coffee.v1';
let CLOG = []; try { CLOG = JSON.parse(localStorage.getItem(CLOG_LS) || '[]'); } catch (e) { CLOG = []; }
function brewDetect(p, dt) {
  const c = p._cy || (p._cy = { run: false, e: 0, dur: 0, low: 0, hi: 0 }), w = p.st.w || 0;
  if (!c.run) { if (w >= (+S.coffee.thr || 800)) Object.assign(c, { run: true, e: 0, dur: 0, low: 0, hi: 0, t0: Date.now() }); else return; }
  c.e += w * dt / 3600 / 1000; c.dur += dt; if (w >= (+S.coffee.thr || 800)) c.hi += dt;
  c.low = w < 100 ? c.low + dt : 0;
  if (c.low >= 5 || c.dur > 600) {
    c.run = false;
    if (c.hi >= 6) {
      const m = DEV.find(x => x.type === 'coffee' && x.plug === p.id);
      CLOG.push({ t: c.t0, kwh: +c.e.toFixed(4), cups: (m && m._cups) || 1, dev: p.id });
      const cut = Date.now() - 400 * 86400000; CLOG = CLOG.filter(x => x.t > cut).slice(-3000);
      try { localStorage.setItem(CLOG_LS, JSON.stringify(CLOG)); } catch (e) {}
    }
  }
}
function coffeeDemo() { // Demo-Verlauf der letzten 13 Tage (nur bis Home Assistant läuft)
  const out = [], n0 = new Date(now());
  for (let i = 13; i >= 1; i--) {
    const d = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate() - i), key = ymd(d), cnt = 2 + Math.floor(hash01(key + 'c') * 3);
    for (let j = 0; j < cnt; j++) out.push({ t: d.getTime() + (7 + j * 3.5 + hash01(key + j) * 2) * 3600000, kwh: 0.011 + 0.006 * hash01(key + 'k' + j), cups: hash01(key + 't' + j) > 0.85 ? 2 : 1, demo: 1 });
  }
  return out;
}
function coffeeStats() {
  const list = (S.ha && S.ha.url ? [] : coffeeDemo()).concat(CLOG), n0 = new Date(now());
  const d0 = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate()).getTime(), w0 = d0 - ((n0.getDay() + 6) % 7) * 86400000;
  let today = 0, week = 0, cups = 0, kwh = 0, kwhT = 0;
  for (const x of list) { cups += x.cups; kwh += x.kwh; if (x.t >= d0) { today += x.cups; kwhT += x.kwh; } if (x.t >= w0) week += x.cups; }
  const per = cups ? kwh / cups : 0, price = pwPrice(ymd(n0)).price;
  return { today, week, cups, kwh: per, ct: per * price, costToday: kwhT * price / 100, list };
}
function openCoffee(d) {
  const s = d.st; let sel = s.drink || S.coffee.fav, str = s.strength || S.coffee.favStrength || 3, ml = 0, two = false;
  const h = shead('coffee', d.name, `${roomName(d.room)} · ${d.brand} ${d.model}`) + `
    <div class="ctl"><div class="ctlrow"><b id="cfSt"></b><label class="tog"><input type="checkbox" id="cfOn"><span></span></label></div>
      <div class="cfbars"><div><span>Wassertank</span><i><em id="cfW"></em></i></div><div><span>Tresterschale</span><i><em id="cfT"></em></i></div></div>
      <div class="cfprog hidden" id="cfP"><i><em id="cfPb"></em></i><button class="btn" id="cfStop">Abbrechen</button></div>
      <div class="btnrow" id="cfFix"></div></div>
    <div class="ctl"><div class="lbl">Getränk <button class="chip" id="cfFav">${ic('star')} Favorit</button></div><div class="cfgrid" id="cfG">${COFFEE_DRINKS.map(x => `<button class="cfd" data-cd="${x[0]}"><b>${x[1]}</b><span>${x[2]} ml</span></button>`).join('')}</div></div>
    <div class="ctl" id="cfStrC"><div class="ctlrow"><b>Stärke</b><div class="cfstr" id="cfStr">${[1, 2, 3, 4, 5].map(i => `<button data-s="${i}"><i></i></button>`).join('')}</div></div></div>
    <div class="ctl"><div class="lbl">Menge <b id="cfMlL"></b></div><input type="range" id="cfMl"></div>
    <div class="ctl" id="cfTwoC"><div class="ctlrow"><b>2 Tassen</b><label class="tog"><input type="checkbox" id="cfTwo"><span></span></label></div></div>
    <div class="btnrow"><button class="btn primary" id="cfGo">${ic('play')} Starten</button><button class="btn" id="cfSaveFav">${ic('star')} Als Favorit</button></div>
    <div class="sectiontitle">Verbrauch (Mess-Steckdose)</div><div class="card" id="cfStats"></div>
    <div class="sub" style="padding:6px 2px 0">Home Connect liefert keinen Stromverbrauch – die Werte kommen aus den Leistungsspitzen der Steckdose „${esc((BY[d.plug] || {}).name || '–')}“. Demo-Werte, bis Home Assistant läuft.</div>`;
  const pick = () => {
    const dr = CD(sel); if (!ml || ml < dr[3] || ml > dr[4]) ml = sel === S.coffee.fav && S.coffee.favMl ? S.coffee.favMl : dr[2];
    $$('#cfG .cfd').forEach(b => b.classList.toggle('on', b.dataset.cd === sel));
    $('#cfStrC').classList.toggle('off', !dr[5]); $('#cfTwoC').classList.toggle('off', !dr[6]);
    if (!dr[6]) { two = false; $('#cfTwo').checked = false; }
    $$('#cfStr button').forEach(b => b.classList.toggle('on', +b.dataset.s <= str));
    const r = $('#cfMl'); r.min = dr[3]; r.max = dr[4]; r.step = 5; r.value = ml; r.style.setProperty('--p', (ml - dr[3]) / (dr[4] - dr[3]) * 100 + '%');
    $('#cfMlL').textContent = ml + ' ml';
  };
  const upd = () => {
    if (!$('#cfSt')) return;
    $('#cfSt').textContent = coffeeText(d); $('#cfOn').checked = s.state !== 'off';
    $('#cfW').style.width = s.water + '%'; $('#cfW').classList.toggle('bad', s.water < 15);
    $('#cfT').style.width = s.tray + '%'; $('#cfT').classList.toggle('bad', s.tray > 85);
    const br = s.state === 'brew'; $('#cfP').classList.toggle('hidden', !br); if (br) $('#cfPb').style.width = (1 - s.left / s.total) * 100 + '%';
    $('#cfGo').disabled = s.state !== 'ready' && s.state !== 'off';
    const fix = { water: ['water', 'Wassertank gefüllt'], tray: ['tray', 'Schale geleert'], milk: ['milk', 'Milchsystem gereinigt'] }[s.state];
    const fx = $('#cfFix'); const want = fix ? `<button class="btn primary" data-fix="${fix[0]}">${fix[1]}</button>` : '';
    if (fx.dataset.k !== s.state) { fx.dataset.k = s.state; fx.innerHTML = want; const b = fx.querySelector('button'); if (b) b.onclick = () => { if (fix[0] === 'water') s.water = 100; if (fix[0] === 'tray') s.tray = 0; if (fix[0] === 'milk') s.milkN = 0; s.state = s.water <= 0 ? 'water' : s.tray >= 100 ? 'tray' : s.milkN >= 8 ? 'milk' : 'ready'; histRec(d.id, { state: s.state }); log('switch', 'coffee', `${d.name}: ${fix[1]}`); refresh(); upd(); }; }
    const cs = coffeeStats(), p = BY[d.plug];
    $('#cfStats').innerHTML = [['Leistung jetzt', p ? fmtW(p.st.w) : '–'], ['Tassen heute', cs.today], ['Tassen diese Woche', cs.week], ['Strom pro Tasse', Math.round(cs.kwh * 1000) + ' Wh'], ['Ø Kosten pro Tasse', fmtCt(cs.ct)], ['Kosten heute', eur(cs.costToday)]]
      .map(([a, b]) => `<div class="field"><label>${a}</label><b>${b}</b></div>`).join('');
  };
  openSheet(h, r => {
    r.querySelectorAll('[data-cd]').forEach(b => b.onclick = () => { sel = b.dataset.cd; ml = 0; pick(); });
    r.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { str = +b.dataset.s; pick(); });
    bindSlider($('#cfMl', r), v => { ml = v; $('#cfMlL').textContent = v + ' ml'; });
    $('#cfTwo', r).onchange = e => { two = e.target.checked; };
    $('#cfOn', r).onchange = e => { if (s.state === 'brew') { e.target.checked = true; return; } setDev(d.id, e.target.checked ? { on: true, state: 'ready' } : { on: false, state: 'off' }); upd(); };
    $('#cfFav', r).onclick = () => { sel = S.coffee.fav; str = S.coffee.favStrength || 3; ml = 0; pick(); };
    $('#cfSaveFav', r).onclick = () => { S.coffee.fav = sel; S.coffee.favStrength = str; S.coffee.favMl = ml; saveSettings(); toast(`Favorit: ${CD(sel)[1]}`); };
    $('#cfGo', r).onclick = () => { coffeeBrew(d, sel, str, ml, two); upd(); };
    $('#cfStop', r).onclick = () => { s.state = 'ready'; s.left = 0; histRec(d.id, { state: 'ready' }); log('switch', 'coffee', `${d.name}: abgebrochen`); refresh(); upd(); };
    pick(); upd();
  }, upd);
}

const TYPE_NAME = { light: 'Licht', switch: 'Lichtschalter', cover: 'Rollo', thermostat: 'Thermostat', plug: 'Steckdose', motion: 'Bewegungsmelder', presence: 'Präsenzmelder', camera: 'Kamera', solar: 'Solarspeicher', contact: 'Fenster-/Türkontakt', speaker: 'Lautsprecher', satellite: 'Heimkino-Lautsprecher', tv: 'Fernseher (Fire TV)', meter: 'Messkreis (z. B. Shelly)', coffee: 'Kaffeevollautomat', group: 'Lampengruppe', syncbox: 'Hue Sync Box' };

/* ---------------- Einstellungen ---------------- */
const LS = 'wohnwerk.settings.v1';
let S;
function loadSettings() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { s = {}; }
  S = Object.assign(deep(DEFAULTS), s);
  S.devices = s.devices || {};
  S.testTime = s.testTime || { on: false, h: 12 };
  S.ha = s.ha || { url: '', token: '' };
  S.customDevices = s.customDevices || [];
  S.deleted = s.deleted || [];
  S.pin = s.pin || null;
  if ((S.migr || 0) < 4 && S.appName === 'Wohnwerk') S.appName = 'SmartHome';
  if ((S.migr || 0) < 3) { // v0.3: Sonos in Schnellaktionen
    const add = { q_aus: { sp_bad: 'pause', sp_kind: 'pause', sp_sz: 'pause', sp_wz: 'pause' }, q_kino: { sp_wz: 'play' } };
    for (const q of S.quick) if (add[q.id]) q.acts = Object.assign({}, add[q.id], q.acts || {});
    if (!['modern', 'steam', 'cyber', 'matrix'].includes(S.style)) S.style = 'modern';
    S.migr = 3;
  }
  S.power = Object.assign({ price: 35, base: 12, abschlag: 60, start: '01-01', changes: [] }, s.power || {});
  if ((S.migr || 0) < 5) { // v0.10: Fire TV in Schnellaktionen
    const add = { q_aus: { tv_wz: 'off', tv_sz: 'off' }, q_kino: { tv_wz: 'app:Netflix' } };
    for (const q of S.quick) if (add[q.id]) q.acts = Object.assign({}, add[q.id], q.acts || {});
  }
  if ((S.migr || 0) < 6) { // v0.13: Kaffee-Steckdose ist jetzt „Nur messen“ – nicht mehr schalten
    for (const q of S.quick) if (q.acts) delete q.acts.p_kaffee;
  }
  S.coffee = Object.assign({ fav: 'cappuccino', favStrength: 3, favMl: 0, thr: 800 }, s.coffee || {});
  S.syncInputs = s.syncInputs || deep(DEFAULTS.syncInputs);
  if ((S.migr || 0) < 7) { // v0.14: Esstisch → 3 Lampen + Gruppe „Essbereich“, Hue Sync Box
    S.groups = deep(DEFAULTS.groups);
    const o = S.devices.l_ess; if (o && o.x != null) { [-0.45, 0, 0.45].forEach((dx, i) => { S.devices['l_ess' + (i + 1)] = { x: +(o.x + dx).toFixed(2), y: o.y, room: o.room }; }); }
    delete S.devices.l_ess;
    for (const q of S.quick) if (q.acts && q.acts.l_ess) { q.acts.g_ess = q.acts.l_ess; delete q.acts.l_ess; }
    const ad = { q_kino: { hs_box: 'sync:on' }, q_aus: { hs_box: 'sync:off' } };
    for (const q of S.quick) if (ad[q.id]) q.acts = Object.assign({}, ad[q.id], q.acts || {});
    // deine selbst angelegten Lampen direkt am Fernseher → Sync-Lampen und Gruppe „Fernseher-Licht“
    const tvo = S.devices.tv_wz || {}, tx = tvo.x ?? 8.3, ty = tvo.y ?? 4.27;
    const near = (S.customDevices || []).filter(d => d.type === 'light' && Math.hypot((S.devices[d.id]?.x ?? d.x) - tx, (S.devices[d.id]?.y ?? d.y) - ty) < 1.6).map(d => d.id);
    if (near.length) { S.groups.find(g => g.id === 'g_tv').members = near; S.devices.hs_box = Object.assign(S.devices.hs_box || {}, { lights: near }); }
  }
  S.groups = S.groups || deep(DEFAULTS.groups);
  S.migr = Math.max(S.migr || 0, 7);
}
function saveSettings() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }
loadSettings();

/* ---------------- Geräte ---------------- */
const FLOOR = PLAN.floors[0];
const ROOMS = Object.fromEntries(FLOOR.rooms.map(r => [r.id, r]));
let DEV = [], BY = {};
function buildDevices() {
  const prev = BY;
  const defs = DEVICES.filter(d => !S.deleted.includes(d.id)).concat(S.customDevices);
  DEV = defs.map(d => {
    const o = S.devices[d.id] || {};
    const dev = Object.assign(deep(d), {
      name: o.name ?? d.name, room: o.room ?? d.room, x: o.x ?? d.x, y: o.y ?? d.y, hidden: !!o.hidden,
      brand: o.brand ?? d.brand, window: o.window !== undefined ? o.window : d.window });
    if (dev.type === 'light' && o.color !== undefined) dev.color = o.color;
    if (o.kwh != null) dev.kwh = o.kwh;
    if (o.parent) dev.parent = o.parent;
    if (o.role) dev.role = o.role;
    if (o.door !== undefined) dev.door = o.door;
    if (o.measure !== undefined) dev.measure = o.measure;
    if (o.plug !== undefined) dev.plug = o.plug;
    if (o.lights) dev.lights = o.lights.slice();
    if (o.tv !== undefined) dev.tv = o.tv;
    for (const k of ['tvSize', 'mount', 'face']) if (o[k] != null) dev[k] = o[k];
    if (prev[d.id]) dev.st = prev[d.id].st;
    return dev;
  });
  // v0.14: Lampengruppen als eigene (virtuelle) Geräte
  for (const g of S.groups || []) {
    const mem = (g.members || []).filter(id => DEV.some(d => d.id === id && d.type === 'light'));
    DEV.push({ id: g.id, type: 'group', name: g.name, room: g.room || (DEV.find(d => d.id === mem[0])?.room) || 'wohnen', members: mem, collapse: g.collapse !== false,
      brand: 'Philips Hue', model: mem.length + ' Lampen', x: 0, y: 0, hidden: mem.length < 2, color: true, st: prev[g.id] ? prev[g.id].st : { on: false, bri: 70, color: '#ffe0b5' } });
  }
  BY = Object.fromEntries(DEV.map(d => [d.id, d]));
  for (const d of DEV) d._grp = null;
  for (const g of DEV) if (g.type === 'group' && !g.hidden && g.collapse) for (const id of g.members) if (BY[id] && !BY[id]._grp) BY[id]._grp = g.id;
  groupSync();
}
function groupSync() {
  for (const g of DEV) {
    if (g.type !== 'group') continue;
    const m = g.members.map(id => BY[id]).filter(Boolean); if (!m.length) continue;
    const vis = m.filter(d => !d.hidden), L = vis.length ? vis : m;
    g.x = L.reduce((a, d) => a + d.x, 0) / L.length; g.y = L.reduce((a, d) => a + d.y, 0) / L.length;
    const on = m.filter(d => d.st.on), r = on[0] || m[0];
    g.color = m.some(d => d.color);
    Object.assign(g.st, { on: on.length > 0, n: on.length, total: m.length, bri: on.length ? Math.round(on.reduce((a, d) => a + d.st.bri, 0) / on.length) : r.st.bri,
      color: r.st.color, ct: r.st.ct, fx: m.every(d => (d.st.fx || '') === (r.st.fx || '')) ? r.st.fx || '' : '', sync: m.some(d => d.st.sync) });
  }
}
const SOL = () => DEV.find(d => d.type === 'solar');
buildDevices();
const roomName = id => ROOMS[id]?.name || id;

/* Sonos-Demo: erfundene Titel */
const TRACKS = [['Morgenlicht', 'Café Lounge'], ['Kupferstadt', 'The Brass Valves'], ['Neonregen', 'Synthwave FM'], ['Dämmerung', 'Lo-Fi Berlin'],
  ['Taktgeber', 'Elektro Kollektiv'], ['Sonntag', 'Acoustic Room'], ['Nachtzug', 'Midnight Drive'], ['Hinterhof', 'Indie Radio'], ['Filmabend', 'TV-Ton']];
const trackOf = s => TRACKS[(s.idx || 0) % TRACKS.length];
const durOf = s => 175 + ((s.idx || 0) * 37) % 95;
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function syncGroup(leader) {
  for (const m of DEV) if (m.type === 'speaker' && m.st.group === leader.id) { m.st.playing = leader.st.playing; m.st.idx = leader.st.idx; m.st.pos = leader.st.pos; }
}
function isOn(d) {
  const s = d.st;
  switch (d.type) {
    case 'light': case 'switch': case 'plug': return !!s.on;
    case 'cover': return s.pos > 0;
    case 'thermostat': return s.mode === 'heat' && s.cur < s.target - 0.05;
    case 'motion': return !!s.motion;
    case 'presence': return !!s.occ;
    case 'camera': return !!s.online;
    case 'solar': return s.pv > 0;
    case 'contact': return !!s.open;
    case 'speaker': return !!s.playing;
    case 'satellite': return satOn(d);
    case 'tv': return !!s.on;
    case 'meter': return (s.w || 0) > 5;
    case 'coffee': return s.state === 'brew';
    case 'group': return !!s.on;
    case 'syncbox': return !!s.sync;
  }
}
const satEnabled = d => { const p = BY[d.parent]; return !!p && (d.role === 'sub' ? p.st.sub !== false : p.st.surround !== false); };
const satOn = d => satEnabled(d) && !!BY[d.parent].st.playing;
const ROLE = { sub: 'Subwoofer', sl: 'Surround links', sr: 'Surround rechts' };
function coverText(s) {
  if (s.pos !== s.target) return s.target > s.pos ? 'Fährt auf …' : 'Fährt zu …';
  return s.pos >= 100 ? 'Offen' : s.pos <= 0 ? 'Zu' : `${Math.round(s.pos)} % offen`;
}
function valText(d) {
  const s = d.st;
  switch (d.type) {
    case 'light': return s.sync ? 'Hue Sync' : s.on ? `An · ${s.bri} %${s.fx ? ' · ' + FXN[s.fx] : ''}` : 'Aus';
    case 'switch': return s.on ? 'An' : 'Aus';
    case 'plug': return d.measure ? `Misst · ${fmtW(s.w)}` : s.on ? `An · ${fmtW(s.w)}` : 'Aus';
    case 'cover': return coverText(s);
    case 'thermostat': return s.mode === 'heat' ? `${fmt1(s.cur)} °C → ${fmt1(s.target)} °C` : `Aus · ${fmt1(s.cur)} °C`;
    case 'motion': return (s.motion ? 'Bewegung' : 'Ruhe') + ` · ${fmt1(s.temp)} °C`;
    case 'presence': return s.occ ? 'Anwesend' : 'Frei';
    case 'camera': return s.online ? 'Online' + (s.last ? ' · ' + hhmm(s.last) : '') : 'Offline';
    case 'solar': return `${fmtW(s.pv)} · Akku ${Math.round(s.soc)} %`;
    case 'contact': return s.open ? 'Offen' : 'Geschlossen';
    case 'satellite': { const p = BY[d.parent]; if (!p) return 'keine Soundbar'; return !satEnabled(d) ? 'ausgeschaltet' : p.st.playing ? 'spielt mit ' + p.name : 'bereit'; }
    case 'tv': return s.on ? (s.app ? '▶ ' + s.app : 'An') : 'Aus';
    case 'meter': return fmtW(s.w || 0) + ' · heute ' + fmt1(s.today || 0) + ' kWh';
    case 'coffee': return coffeeText(d);
    case 'group': return s.sync ? 'Hue Sync läuft' : !s.on ? `Aus · ${s.total} Lampen` : s.n < s.total ? `${s.n} von ${s.total} an · ${s.bri} %` : `Alle an · ${s.bri} %`;
    case 'syncbox': return s.sync ? `Sync läuft · ${SYNC_MODE[s.mode]} · ${SYNC_INT[s.intensity]}` : 'Sync aus' + ` · HDMI ${s.input} (${(S.syncInputs || [])[s.input - 1] || '–'})`;
    case 'speaker': { const t = trackOf(s); return (s.playing ? '▶ ' + t[0] : 'Pausiert') + ' · ' + (s.muted ? 'stumm' : s.vol + ' %') + (s.group ? ' · Gruppe' : ''); }
  }
}
function badgeText(d) {
  const s = d.st;
  switch (d.type) {
    case 'light': return s.sync ? 'Sync' : s.on ? s.bri + '%' : '';
    case 'group': return s.sync ? 'Sync' : s.on ? (s.n < s.total ? s.n + '/' + s.total : s.bri + '%') : '';
    case 'syncbox': return s.sync ? 'Sync' : '';
    case 'plug': return s.on ? fmtW(s.w) : '';
    case 'cover': return Math.round(s.pos) + '%';
    case 'thermostat': return fmt1(s.cur) + '°';
    case 'motion': return fmt1(s.temp) + '°';
    case 'solar': return fmtW(s.pv);
    case 'speaker': return s.playing ? (s.muted ? 'stumm' : s.vol + '%') : '';
    case 'satellite': return d.role === 'sub' ? 'Sub' : d.role === 'sl' ? 'L' : 'R';
    case 'tv': return s.on ? (s.app || 'an') : '';
    case 'meter': return fmtW(s.w || 0);
    case 'coffee': return s.state === 'brew' ? mmss(Math.max(0, s.left)) : COFFEE_ST[s.state] && s.state !== 'ready' && s.state !== 'off' ? '!' : '';
    default: return '';
  }
}

/* ---------------- Verlauf ---------------- */
const LOG = [];
function log(type, icon, text, t) {
  LOG.unshift({ t: t || now(), type, icon, text });
  if (LOG.length > 300) LOG.pop();
  if (curTab === 'v-log') renderLog();
}

/* ---------------- Zeit & Sonne ---------------- */
var REPLAY = { on: false, t: 0, play: false, speed: 1 };
function now() {
  if (typeof REPLAY !== 'undefined' && REPLAY.on) return new Date(REPLAY.t);
  const d = new Date();
  if (S.testTime.on) { const h = S.testTime.h; d.setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0); }
  return d;
}
function sunElev(date, lat, lon) {
  const R = Math.PI / 180;
  const d = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
  const g = (357.529 + 0.98560028 * d) * R;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * R;
  const e = (23.439 - 0.00000036 * d) * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / R;
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = ((18.697374558 + 24.06570982441908 * d) % 24 + 24) % 24;
  const H = (gmst * 15 + lon - ra) * R;
  const la = lat * R;
  return Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H)) / R;
}
let SCENE = { elev: 0, day: 1, amb: 1, dark: false };
/* v0.13: Schlicht-Design – Nacht in Anthrazit statt Blau; „Immer dunkel“ dämpft den Grundriss auch tagsüber */
const MV = {};
function modernVariant(anth, forced) {
  const key = (anth ? 'a' : 'b') + (forced ? 'f' : '');
  if (MV[key]) return MV[key];
  const b = THEMES.modern, v = Object.assign({}, b, { sky: Object.assign({}, b.sky) });
  if (anth) {
    v.night = [22, 23, 26]; v.sky.nightTop = [18, 19, 21]; v.sky.nightBot = [31, 33, 36];
    v.glass = n => [lerp(168, 58, n), lerp(205, 62, n), lerp(230, 68, n)];
  }
  if (forced) {
    v.amb = [0.42, 0.6]; v.sun = [235, 228, 212];
    v.sky.dayTop = anth ? [26, 28, 31] : [12, 17, 26]; v.sky.dayBot = anth ? [36, 38, 42] : [22, 30, 44];
    v.sky.dusk = anth ? [60, 58, 56] : [40, 46, 70];
    v.wall = [192, 192, 194]; v.slab = [92, 90, 88]; v.door = [96, 86, 74]; v.door2 = [132, 124, 112];
    const fl = anth ? [44, 46, 50] : [26, 34, 48];
    v.floor = rm => mixC(hex(rm.floor), fl, 0.42);
    v.furn = c => mixC(c, fl, 0.3);
    const g = v.glass; v.glass = n => mixC(g(Math.max(n, 0.6)), anth ? [70, 74, 80] : [50, 70, 100], 0.3);
  }
  return (MV[key] = v);
}
function updateScene() {
  T = THEMES[S.style] || THEMES.modern;
  const el = sunElev(now(), S.lat, S.lon);
  const md = S.themeMode || 'auto';
  const forced = md === 'dark' || md === 'darkBlue';
  const night = forced || ((md === 'auto' || md === 'autoBlue') && el < -3);
  const anth = S.style === 'modern' && (md === 'auto' || md === 'dark');
  if (S.style === 'modern') T = modernVariant(anth, forced);
  let day = smooth(-7, 8, el);
  const dark = S.style === 'cyber' || S.style === 'matrix' ? true : night;
  let cl0 = 0; try { cl0 = wxNow().cloud || 0; } catch (e) {}
  SCENE = { elev: el, day, amb: lerp(T.amb[0], T.amb[1], day * (1 - 0.28 * cl0)), dark, cloud: cl0 };
  const cl = document.documentElement.classList;
  for (const k of Object.keys(THEMES)) cl.toggle('th-' + k, S.style === k);
  cl.toggle('dark', dark); cl.toggle('day', !night);
  cl.toggle('anth', anth && dark); cl.toggle('mute', S.style === 'modern' && forced);
  const m = $('meta[name=theme-color]');
  if (m) { const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); if (bg) m.content = bg; }
}
function applyTheme(anim) {
  updateScene(); dirty = true;
  if (anim && (S.style === 'cyber' || S.style === 'matrix')) { const a = $('#app'); a.classList.remove('glitch'); void a.offsetWidth; a.classList.add('glitch'); setTimeout(() => a.classList.remove('glitch'), 520); }
  refresh(); if (curTab === 'v-energy') renderEnergy();
}

/* ---------------- Simulation ---------------- */
let sim = { cons: 0, grid: 0 };
const noise = t => (Math.sin(t * 0.0011) + Math.sin(t * 0.0037 + 1.3) * 0.6 + Math.sin(t * 0.0173 + 2.1) * 0.25) / 1.85;
function pvAt(date) {
  const el = sunElev(date, S.lat, S.lon);
  if (el <= 0) return 0;
  const cloud = 0.72 + 0.28 * noise(date.getTime() / 1000);
  return 860 * Math.pow(Math.sin(el * Math.PI / 180), 1.15) * cloud;
}
const gauss = (h, m, s) => Math.exp(-((h - m) ** 2) / (2 * s * s));
function consModel(h, seed) {
  return 170 + 380 * gauss(h, 7.2, 0.7) + 120 * gauss(h, 12.6, 1.2) + 520 * gauss(h, 19.4, 1.7) + 35 * noise(seed);
}
function consumption() {
  let w = 120;
  for (const d of DEV) {
    if (d.type === 'light' && d.st.on) w += 1 + 8.5 * d.st.bri / 100;
    else if (d.type === 'light') w += 0.4;
    if (d.type === 'switch' && d.st.on) w += d.watt || 15;
    if (d.type === 'plug') w += d.st.on ? d.st.w : 0;
    if (d.type === 'speaker') w += d.home ? (d.st.playing ? 38 + d.st.vol * 0.4 : 9) : (d.st.playing ? 9 + d.st.vol * 0.12 : 3.5);
  }
  return w;
}
let dwCycle = 2400, lastTick = Date.now(), wmCycle = 600, coffeeSpike = 0;
function simTick() {
  if (REPLAY.on) { lastTick = Date.now(); return; }
  const t = Date.now(), dt = (t - lastTick) / 1000; lastTick = t;
  const nd = now();
  // Solar
  for (const sol of DEV.filter(x => x.type === 'solar')) {
    sol.st.pv = Math.round(pvAt(nd));
    const target = sol.st.soc > 8 ? clamp(Math.max(sol.st.pv, 200), 0, 600) : sol.st.pv;
    sol.st.out = Math.round(target);
    sol.st.soc = clamp(sol.st.soc + (sol.st.pv - sol.st.out) * dt / 3600 / 1600 * 100, 0, 100);
    sol.st.today += sol.st.pv * dt / 3600 / 1000;
  }
  const sol = SOL();
  for (const d of DEV.filter(x => x.type === 'meter')) { const avg = (d.kwh ?? 1) / 24 * 1000; d.st.w = Math.max(0, avg * (0.5 + Math.random())); d.st.today = (d.st.today || 0) + d.st.w * dt / 3600 / 1000; }
  // Steckdosen
  for (const d of DEV.filter(x => x.type === 'plug')) {
    if (!d.st.on) { d.st.w = 0; continue; }
    if (d.id === 'p_spuel') { dwCycle = (dwCycle + dt) % 3600; d.st.w = dwCycle < 200 ? 1950 + 80 * Math.random() : dwCycle < 900 ? 40 + 25 * Math.random() : dwCycle < 1100 ? 1800 + 80 * Math.random() : dwCycle < 1600 ? 1 : dwCycle < 1700 ? 30 + 10 * Math.random() : 0.5; }
    else if (d.id === 'p_wm') { wmCycle = (wmCycle + dt) % 900; d.st.w = wmCycle < 140 ? 1900 + 150 * Math.random() : wmCycle < 520 ? 120 + 260 * Math.random() : 2; }
    else if (DEV.some(c => c.type === 'coffee' && c.plug === d.id)) d.st.w = coffeePlugW(DEV.find(c => c.type === 'coffee' && c.plug === d.id));
    else d.st.w = (d.watt || 20) * (0.92 + 0.16 * Math.random());
    d.st.today += d.st.w * dt / 3600 / 1000;
    if (d.measure || DEV.some(c => c.type === 'coffee' && c.plug === d.id)) brewDetect(d, dt);
  }
  coffeeTick(dt);
  // Sonos
  for (const d of DEV) if (d.type === 'speaker' && d.st.playing && !d.st.group) {
    d.st.pos += dt; if (d.st.pos >= durOf(d.st)) { d.st.pos = 0; d.st.idx = (d.st.idx || 0) + 1; }
    syncGroup(d);
  }
  // Thermostat
  for (const d of DEV.filter(x => x.type === 'thermostat')) {
    const heat = d.st.mode === 'heat' && d.st.cur < d.st.target;
    d.st.cur = clamp(d.st.cur + (heat ? 0.012 : -0.006) * dt / 2, 15, 28);
    d.st.floor = lerp(d.st.floor, heat ? 27 : d.st.cur + 1, 0.02);
    d.st.cur = Math.round(d.st.cur * 100) / 100;
  }
  // Bewegung / Präsenz
  for (const d of DEV.filter(x => x.type === 'motion')) {
    if (d.st.motion && t - d._mt > 6000) { d.st.motion = false; histRec(d.id, { motion: false }); }
    else if (!d.st.motion && Math.random() < 0.012 * dt) {
      d.st.motion = true; d._mt = t; d.st.last = now(); histRec(d.id, { motion: true });
      ripple(d);
      log('motion', 'motion', `Bewegung erkannt · ${roomName(d.room)}`);
      if (d.room === 'diele' && BY.k_diele) BY.k_diele.st.last = now();
    }
    d.st.temp = Math.round((d.st.temp + (Math.random() - 0.5) * 0.04) * 100) / 100;
    d.st.lux = Math.max(0, Math.round(SCENE.day * 180 + (DEV.some(l => l.room === d.room && (l.type === 'light' || l.type === 'switch') && l.st.on) ? 140 : 2) + Math.random() * 6));
  }
  const pr = DEV.find(x => x.type === 'presence');
  if (pr) {
    if (pr.st.occ && t - pr._pt > 25000) { pr.st.occ = false; histRec(pr.id, { occ: false }); log('motion', 'presence', 'HWR wieder frei'); }
    else if (!pr.st.occ && Math.random() < 0.004 * dt) { pr.st.occ = true; pr._pt = t; pr.st.since = now(); histRec(pr.id, { occ: true }); log('motion', 'presence', 'Anwesenheit erkannt · HWR'); }
  }
  for (const d of DEV) if (d.type === 'plug' && d.st.on) { const lw = d._hw ?? -999; if (Math.abs(d.st.w - lw) > 60 || (d._ht || 0) < t - 300000) { d._hw = d.st.w; d._ht = t; histRec(d.id, { w: Math.round(d.st.w) }); } }
  sim.cons = consumption();
  sim.grid = sim.cons - (sol ? sol.st.out : 0);
  if (typeof checkEvents === 'function') { checkEvents(); runTick(); climateTick(dt); wasteTick(); }
  if (S.wxShow !== false) try { weather(); } catch (e) {}
  updateScene();
  refresh();
}

/* ---------------- Gerätesteuerung ---------------- */
function setDev(id, patch, quiet) {
  const d = BY[id]; if (!d) return;
  if (REPLAY.on) { toast('Rückblick läuft – Steuern ist pausiert'); return; }
  if (d.type === 'group') { // Gruppe: an alle Lampen weitergeben
    const was = valText(d); patch = Object.assign({}, patch);
    for (const id of d.members) if (BY[id] && !BY[id].st.sync) setDev(id, patch, true);
    groupSync(); if (!quiet && was !== valText(d)) log('switch', 'bulbs', `${d.name} (${roomName(d.room)}) · ${valText(d)}`);
    sim.cons = consumption(); refresh(); return;
  }
  if (d.type === 'plug' && d.measure && 'on' in patch) { // „Nur messen“: Schalten gesperrt
    if (patch.on === false && !quiet) toast(`${d.name}: nur messen – Schalten gesperrt`);
    patch = Object.assign({}, patch); delete patch.on; if (!Object.keys(patch).length) { refresh(); return; }
  }
  const was = valText(d);
  if (d.type === 'cover' && 'pos' in patch) { d.st.target = clamp(patch.pos, 0, 100); delete patch.pos; startCover(); }
  Object.assign(d.st, patch);
  histRec(d.id, patch);
  if (d.type === 'speaker' && ('playing' in patch || 'idx' in patch || 'pos' in patch)) {
    const lead = d.st.group && BY[d.st.group] ? BY[d.st.group] : d;
    if (lead !== d) for (const k of ['playing', 'idx', 'pos']) if (k in patch) lead.st[k] = patch[k];
    syncGroup(lead);
  }
  if (d.type === 'plug' && patch.on === false) d.st.w = 0;
  if (d.type === 'plug' && patch.on === true) d.st.w = d.id === 'p_wm' ? 2 : (d.watt || 20);
  if (!quiet && was !== valText(d)) log('switch', devIcon(d), `${d.name} (${roomName(d.room)}) · ${d.type === 'cover' ? (d.st.target >= 100 ? 'öffnen' : d.st.target <= 0 ? 'schließen' : 'auf ' + d.st.target + ' %') : valText(d)}`);
  sim.cons = consumption();
  refresh();
}
function toggleDev(d) {
  if (d.type === 'speaker') return setDev(d.id, { playing: !d.st.playing });
  if (d.type === 'cover') return setDev(d.id, { pos: d.st.target > 0 ? 0 : 100 });
  if ('on' in d.st) setDev(d.id, { on: !d.st.on });
}
let coverTimer = null;
function startCover() {
  if (coverTimer) return;
  coverTimer = setInterval(() => {
    let moving = false;
    for (const d of DEV) if (d.type === 'cover' && d.st.pos !== d.st.target) {
      const step = 2.5, diff = d.st.target - d.st.pos;
      d.st.pos = Math.abs(diff) <= step ? d.st.target : d.st.pos + Math.sign(diff) * step;
      moving = true;
    }
    refresh();
    if (!moving) { clearInterval(coverTimer); coverTimer = null; }
  }, 100);
}
function applyAct(d, a) {
  if (!a) return;
  const [k, v] = a.split(':');
  if (d.type === 'syncbox') { if (k === 'sync') return syncSet(d, v === 'on', true); if (k === 'mode') return setDev(d.id, { mode: v }, true); return; }
  if (d.type === 'coffee') { if (k === 'brew') return coffeeBrew(d, S.coffee.fav, S.coffee.favStrength, S.coffee.favMl, false, true); return setDev(d.id, k === 'off' ? { on: false, state: 'off' } : { on: true, state: d.st.state === 'off' ? 'ready' : d.st.state }, true); }
  if (k === 'app') return setDev(d.id, { on: true, app: v }, true);
  if (k === 'play') return setDev(d.id, { playing: true }, true);
  if (k === 'pause') return setDev(d.id, { playing: false }, true);
  if (k === 'vol') return setDev(d.id, { vol: +v, muted: false }, true);
  if (k === 'off') return setDev(d.id, { on: false }, true);
  if (k === 'on') return setDev(d.id, v ? { on: true, bri: +v } : { on: true }, true);
  if (k === 'pos') return setDev(d.id, { pos: +v }, true);
  if (k === 'target') return setDev(d.id, { mode: 'heat', target: +v }, true);
  if (k === 'mode') return setDev(d.id, { mode: v }, true);
}
function runQuick(q, el) {
  if (REPLAY.on) return toast('Rückblick läuft – erst beenden');
  for (const [id, a] of Object.entries(q.acts || {})) if (BY[id]) applyAct(BY[id], a);
  log('switch', q.icon, `Schnellaktion „${q.name}“ ausgeführt`);
  toast(`„${q.name}“ ausgeführt`);
  if (el) { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 600); }
}

/* ---------------- Warnungen ---------------- */
function warnings() {
  const w = [];
  for (const d of DEV) {
    if (d.st.bat != null && d.st.bat < (S.batWarn || 20)) w.push({ d, text: `${d.name} ${roomName(d.room)}: Batterie ${d.st.bat} %` });
    if (d.type === 'camera' && !d.st.online) w.push({ d, text: `${d.name} offline` });
    if (d.type === 'coffee' && ['water', 'tray', 'milk'].includes(d.st.state)) w.push({ d, text: `${d.name}: ${COFFEE_ST[d.st.state]}` });
  }
  for (const t of hostWarnings()) w.push({ d: null, host: true, text: t });
  return w;
}

/* =====================================================================
   ISOMETRISCHE ANSICHT
   ===================================================================== */
const cv = $('#plan'), ctx = cv.getContext('2d');
const wrap = $('#planWrap'), overlay = $('#overlay');
const COS = Math.cos(Math.PI / 6), SIN = 0.58, WALL_H = 1.1;
const view = { rot: 0, scale: 30, ox: 0, oy: 0 };
let BOUNDS, DPR = 1, W = 0, H = 0, dirty = true;
const flashes = {}; // room -> timestamp
const PV = { show: false, room: null, last: Date.now(), anim: null, layer: '' }; // Grundriss: Geräte zeigen, Raum-Zoom, Ebene
let ANIM = false, FOCUS = null;
const BOX_ROOMS = new WeakMap();
function boxRooms(b) { // Räume, an die ein Bauteil grenzt (Wände: beide Seiten)
  let r = BOX_ROOMS.get(b); if (r) return r;
  r = new Set(); const e = b.wall || b.glass || b.rollo ? 0.2 : 0, q = b.r;
  for (const rm of FLOOR.rooms) for (const x of rm.rects) if (e ? (q[0] - e < x[2] && q[2] + e > x[0] && q[1] - e < x[3] && q[3] + e > x[1]) : ((q[0] + q[2]) / 2 >= x[0] && (q[0] + q[2]) / 2 <= x[2] && (q[1] + q[3]) / 2 >= x[1] && (q[1] + q[3]) / 2 <= x[3])) r.add(rm.id);
  BOX_ROOMS.set(b, r); return r;
}
const dimTo = () => SCENE.day > 0.5 && S.style === 'modern' ? [238, 242, 247] : [8, 10, 16];

(function bounds() {
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  for (const r of FLOOR.rooms) for (const q of r.rects) { x1 = Math.min(x1, q[0]); y1 = Math.min(y1, q[1]); x2 = Math.max(x2, q[2]); y2 = Math.max(y2, q[3]); }
  BOUNDS = { x1, y1, x2, y2, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2 };
})();
function rot(x, y) { let dx = x - BOUNDS.cx, dy = y - BOUNDS.cy; for (let i = 0; i < view.rot; i++) { const t = dx; dx = -dy; dy = t; } return [dx, dy]; }
function unrot(dx, dy) { for (let i = 0; i < view.rot; i++) { const t = dx; dx = dy; dy = -t; } return [dx + BOUNDS.cx, dy + BOUNDS.cy]; }
const projR = (X, Y, z) => [(X - Y) * COS * view.scale + view.ox, (X + Y) * SIN * view.scale - z * view.scale + view.oy];
const proj = (x, y, z = 0) => { const [X, Y] = rot(x, y); return projR(X, Y, z); };
function toWorld(sx, sy, z = 0) {
  const a = (sx - view.ox) / (COS * view.scale), b = (sy - view.oy + z * view.scale) / (SIN * view.scale);
  return unrot((a + b) / 2, (b - a) / 2);
}
function rotRect(x1, y1, x2, y2) {
  const p = [rot(x1, y1), rot(x2, y1), rot(x2, y2), rot(x1, y2)];
  return [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];
}

/* Statische Geometrie: Wände in kurze Stücke teilen (für saubere Zeichenreihenfolge) */
const roomAt = (x, y) => FLOOR.rooms.find(r => r.rects.some(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]));
const zoneAt = (x, y) => roomAt(x, y)?.zone;
const BOXES = [];
function addBox(x1, y1, x2, y2, z1, z2, col, extra = {}) {
  const lx = x2 - x1, ly = y2 - y1, n = Math.max(1, Math.ceil(Math.max(lx, ly) / 0.35)), horiz = lx >= ly;
  for (let i = 0; i < n; i++) {
    const b = horiz ? [x1 + lx * i / n, y1, x1 + lx * (i + 1) / n, y2] : [x1, y1 + ly * i / n, x2, y1 + ly * (i + 1) / n];
    BOXES.push(Object.assign({ r: b, z1, z2, col: hex(col), horiz, first: i === 0, last: i === n - 1, rnd: Math.random() }, extra));
  }
}
function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
(function buildGeo() {
  for (const w of FLOOR.walls) {
    const h = w.t / 2, horiz = w.a[1] === w.b[1];
    const x1 = Math.min(w.a[0], w.b[0]) - (horiz ? 0 : h), x2 = Math.max(w.a[0], w.b[0]) + (horiz ? 0 : h);
    const y1 = Math.min(w.a[1], w.b[1]) - (horiz ? h : 0), y2 = Math.max(w.a[1], w.b[1]) + (horiz ? h : 0);
    const mx = (w.a[0] + w.b[0]) / 2, my = (w.a[1] + w.b[1]) / 2;
    const rIn = roomAt(mx + (horiz ? 0 : -0.3), my + (horiz ? -0.3 : 0)) || roomAt(mx + (horiz ? 0 : 0.3), my + (horiz ? 0.3 : 0));
    const zone = rIn?.zone, room = rIn?.id;
    const kind = w.kind || 'wall';
    if (kind === 'wall') addBox(x1, y1, x2, y2, 0, WALL_H, '#ece7df', { wall: true, zone, room, full: true });
    else if (kind === 'railing') addBox(x1, y1, x2, y2, 0, 0.55, '#9fb4c4', { glass: true, rail: true, zone: 'aussen' });
    else {
      const sill = kind === 'glassdoor' ? 0 : 0.55;
      if (sill > 0) addBox(x1, y1, x2, y2, 0, sill, '#ece7df', { wall: true, zone, room });
      addBox(x1 + (horiz ? 0 : h * 0.6), y1 + (horiz ? h * 0.6 : 0), x2 - (horiz ? 0 : h * 0.6), y2 - (horiz ? h * 0.6 : 0), sill, WALL_H, '#a8cde6', { glass: true, win: w.id, sill, zone });
      addBox(x1, y1, x2, y2, sill, WALL_H, '#8d939c', { rollo: w.id, sill, zone });
    }
  }
  for (const f of FLOOR.furniture) {
    const z = zoneAt((f[0] + f[2]) / 2, (f[1] + f[3]) / 2);
    addBox(f[0], f[1], f[2], f[3], 0, f[4], f[5], { zone: z, furn: true });
  }
})();

/* ---------------- Design-Paletten für den Grundriss ---------------- */
const mixC = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const TILE_ROOMS = ['bad', 'kueche', 'hwr'];
const THEMES = {
  modern: {
    name: 'Schlicht & modern',
    amb: [0.42, 1], night: [18, 26, 46], nightK: 0.22,
    sky: { dayTop: [220, 231, 242], dayBot: [240, 244, 248], nightTop: [8, 13, 24], nightBot: [18, 26, 42], dusk: [244, 190, 150] },
    wall: [236, 231, 223], rail: [159, 180, 196], rollo: [141, 147, 156], slab: [143, 135, 124],
    floor: rm => hex(rm.floor), furn: c => c,
    glass: night => [lerp(168, 40, night), lerp(205, 62, night), lerp(230, 96, night)], glassA: 0.6,
    door: [125, 106, 85], door2: [187, 169, 143], lines: [0, 0, 0], tiles: true, planks: false, grid: false,
    lamp: c => c, glow: 1, sun: [255, 238, 205], heat: '#ff7a1a', flash: '#4c8dff', edges: null,
  },
  steam: {
    name: 'Steampunk',
    amb: [0.4, 1], night: [34, 18, 10], nightK: 0.3,
    sky: { dayTop: [226, 208, 172], dayBot: [240, 226, 196], nightTop: [20, 12, 8], nightBot: [44, 28, 18], dusk: [214, 120, 70] },
    wall: [150, 70, 44], rail: [176, 138, 62], rollo: [110, 74, 44], slab: [74, 46, 28],
    floor: rm => rm.outdoor ? [112, 80, 52] : TILE_ROOMS.includes(rm.id) ? [86, 92, 74] : [104, 66, 38],
    furn: c => mixC(c, [128, 82, 44], 0.55).map((v, i) => v * [1.02, 0.94, 0.82][i]),
    glass: night => mixC([214, 170, 96], [70, 44, 20], night), glassA: 0.55,
    door: [70, 40, 22], door2: [176, 138, 62], lines: [30, 16, 8], tiles: true, planks: true, grid: false,
    lamp: c => mixC(c, [255, 168, 78], 0.4), glow: 1.15, sun: [255, 206, 140], heat: '#d2691e', flash: '#e0a040',
    edges: null, brick: true,
  },
  cyber: {
    name: 'Cyberpunk',
    amb: [0.42, 0.62], night: [8, 6, 18], nightK: 0.25,
    sky: { dayTop: [28, 30, 38], dayBot: [44, 36, 50], nightTop: [4, 5, 9], nightBot: [26, 8, 30], dusk: [120, 30, 60] },
    wall: [40, 42, 52], rail: [2, 215, 242], rollo: [30, 30, 40], slab: [12, 12, 18],
    floor: rm => rm.outdoor ? [22, 22, 30] : [18, 19, 27],
    furn: c => mixC(c, [30, 31, 42], 0.86),
    glass: () => [2, 180, 230], glassA: 0.2,
    door: [60, 50, 20], door2: [34, 36, 48], lines: [0, 0, 0], tiles: false, planks: false, grid: false,
    lamp: c => { const m = Math.max(...c); return c.map(v => clamp((v / m) ** 2.2 * 255, 0, 255)); }, glow: 1.4,
    sun: [150, 230, 255], heat: '#ff9f1c', flash: '#ff003c', edges: null, strip: true, wet: true,
  },
  matrix: {
    name: 'Matrix',
    amb: [0.5, 0.58], night: [0, 6, 2], nightK: 0.15,
    sky: { dayTop: [0, 5, 2], dayBot: [0, 14, 6], nightTop: [0, 3, 1], nightBot: [0, 11, 4], dusk: [0, 24, 8] },
    wall: [6, 26, 12], rail: [0, 255, 65], rollo: [4, 34, 14], slab: [1, 9, 4],
    floor: rm => rm.outdoor ? [2, 12, 5] : [3, 15, 7],
    furn: c => mixC(c, [4, 26, 12], 0.88),
    glass: () => [0, 210, 70], glassA: 0.14,
    door: [0, 140, 45], door2: [0, 80, 28], lines: [0, 255, 65], tiles: false, planks: false, grid: true,
    lamp: c => c, glow: 1.3, sun: [120, 255, 160], heat: '#b4ff3c', flash: '#00ff41',
    edges: { wall: [0, 255, 65], rollo: [0, 190, 60], glass: [140, 255, 180], furn: [0, 200, 70] }, edgeFloor: [0, 255, 65], code: true,
  },
};
let T = THEMES.modern;
const NEON = { wohnen: '#ff2a6d', kueche: '#fcee0a', bad: '#02d7f2', schlafen: '#b84dff', kind: '#ff2bd6', diele: '#39ff88', hwr: '#ff9f1c', terrasse: '#02d7f2' };
const neonOf = id => NEON[id] || '#02d7f2';
const FLK = {};
function flick(id, t) { // Leuchtreklame: ab und zu kurzes Flackern
  let f = FLK[id]; if (!f) f = FLK[id] = { next: t + 1500 + Math.random() * 9000, until: 0 };
  if (t > f.next) { f.until = t + 220 + Math.random() * 500; f.next = t + 4000 + Math.random() * 15000; }
  if (t < f.until) return Math.sin(t * 0.11 + id.length * 3) > -0.1 ? 1 : 0.12 + Math.random() * 0.2;
  return 1;
}
/* ---------- Matrix: fallender Code ---------- */
const CODE = { cols: [], t: 0, w: 0 };
const GLY = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789:=+*<>¦';
const rg = () => GLY[Math.floor(Math.random() * GLY.length)];
function drawCode(tn) {
  const fs = 15, n = Math.ceil(W / fs), dt = Math.min(0.05, (tn - (CODE.t || tn)) / 1000); CODE.t = tn;
  if (CODE.w !== W) { CODE.w = W; CODE.cols = Array.from({ length: n }, (_, i) => ({ x: i * fs + 2, y: Math.random() * H, v: 40 + Math.random() * 90, len: 8 + Math.floor(Math.random() * 18), g: Array.from({ length: 40 }, rg), a: 0.35 + Math.random() * 0.5 })); }
  ctx.save(); ctx.font = `${fs}px 'Share Tech Mono', ui-monospace, monospace`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  for (const c of CODE.cols) {
    c.y += c.v * dt; if (c.y - c.len * fs > H) { c.y = -Math.random() * H * 0.5; c.v = 40 + Math.random() * 90; c.len = 8 + Math.floor(Math.random() * 18); }
    if (Math.random() < 0.06) c.g[Math.floor(Math.random() * c.g.length)] = rg();
    const head = Math.floor(c.y / fs);
    for (let k = 0; k < c.len; k++) {
      const row = head - k; if (row < 0) continue; const y = row * fs; if (y > H) continue;
      const f = 1 - k / c.len;
      ctx.fillStyle = k === 0 ? `rgba(200,255,215,${0.75 * c.a + 0.2})` : `rgba(0,255,70,${f * f * 0.5 * c.a})`;
      ctx.fillText(c.g[(row + c.x) % c.g.length], c.x, y);
    }
  }
  ctx.restore();
}

/* ---------- Wetter im Grundriss (nur Gesamtansicht) ---------- */
const WX_KINDS = [['clear', 'Klar'], ['clouds', 'Bewölkt'], ['drizzle', 'Niesel'], ['rain', 'Regen'], ['freeze', 'Gefrierender Regen'], ['snow', 'Schnee'], ['graupel', 'Graupel'], ['hail', 'Hagel'], ['fog', 'Nebel'], ['storm', 'Gewitter']];
const WX_CODE = { 51: ['drizzle', .25], 53: ['drizzle', .45], 55: ['drizzle', .65], 56: ['freeze', .3], 57: ['freeze', .6], 61: ['rain', .3], 63: ['rain', .55], 65: ['rain', .9],
  66: ['freeze', .45], 67: ['freeze', .8], 71: ['snow', .25], 73: ['snow', .5], 75: ['snow', .85], 77: ['graupel', .45], 80: ['rain', .4], 81: ['rain', .65], 82: ['rain', .95],
  85: ['snow', .45], 86: ['snow', .8], 95: ['storm', .75], 96: ['hail', .8], 99: ['hail', 1], 45: ['fog', .6], 48: ['fog', .75] };
function wxNow() {
  const T0 = S.wxTest;
  if (T0 && T0.on) { const k = T0.kind || 'rain', i = +T0.int || 0.5; return { kind: k, int: i, wind: +T0.wind || 0, dir: 270, cloud: ['clear'].includes(k) ? 0.05 : k === 'clouds' ? i : Math.max(0.6, i), fogI: k === 'fog' ? i : 0, snowDepth: k === 'snow' ? i * 0.12 : 0, vis: k === 'fog' ? Math.round((1 - i) * 1500 / 50) * 50 + 50 : null, mm: i * 8, cm: i * 3, test: true }; }
  const c = WX.data?.current; if (!c) return { kind: 'clear', int: 0, wind: 0, dir: 0, cloud: 0, fogI: 0, snowDepth: 0 };
  let [kind, int] = WX_CODE[c.weather_code] || (c.weather_code >= 2 ? ['clouds', (c.cloud_cover ?? 60) / 100] : ['clear', 0]);
  const mm = (c.rain || 0) + (c.showers || 0), cm = c.snowfall || 0;
  if (['rain', 'drizzle', 'freeze', 'storm'].includes(kind)) int = Math.max(int, clamp(mm / 5, 0, 1));
  if (kind === 'snow') int = Math.max(int, clamp(cm / 2, 0, 1));
  let fogI = kind === 'fog' ? int : 0;
  if (c.visibility != null && c.visibility < 4000) fogI = Math.max(fogI, clamp(1 - c.visibility / 4000, 0, 1) * 0.9);
  if (kind === 'clear' && fogI > 0.3) kind = 'fog';
  return { kind, int, wind: c.wind_speed_10m || 0, gust: c.wind_gusts_10m || 0, dir: c.wind_direction_10m || 0, cloud: (c.cloud_cover ?? 0) / 100, fogI, snowDepth: c.snow_depth || 0, vis: c.visibility ?? null, mm, cm };
}
const WXP = { t: 0, p: [], splash: [], fog: [], clouds: [], bolt: null, flash: 0, next: 0, kind: '' };
function windScreen(w) { // Windrichtung → Bildschirm-Schräge
  const to = (w.dir + 180) * Math.PI / 180; let dx = Math.sin(to), dy = -Math.cos(to);
  for (let i = 0; i < view.rot; i++) { const t = dx; dx = -dy; dy = t; }
  const sx = (dx - dy) * COS, sy = (dx + dy) * SIN, n = Math.hypot(sx, sy) || 1;
  const k = clamp(w.wind / 35, 0, 1.4); return { x: sx / n * k, y: sy / n * k * 0.4 };
}
function indoorClip() { // Niederschlag nur draußen und auf der Terrasse
  ctx.beginPath(); ctx.rect(0, 0, W, H);
  for (const rm of FLOOR.rooms) if (!rm.outdoor) for (const q of rm.rects) { const p = rectPath(q, 0); ctx.moveTo(...p[0]); for (let i = 1; i < 4; i++) ctx.lineTo(...p[i]); ctx.closePath(); }
  ctx.clip('evenodd');
}
const isTerrace = (x, y) => { const [wx, wy] = toWorld(x, y); return !!roomAt(wx, wy)?.outdoor; };
const WX_IC = { clouds: 'cloud', drizzle: 'rain', rain: 'rain', freeze: 'rain', snow: 'snow', graupel: 'snow', hail: 'storm', fog: 'fog', storm: 'storm' };
const fmtN = (v, d = 1) => (+v).toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: 0 });
function wxText(w) {
  const n = (WX_KINDS.find(x => x[0] === w.kind) || [, w.kind])[1];
  let t = n;
  if (w.kind === 'fog') t = w.vis != null ? `Nebel · Sicht ${w.vis >= 1000 ? fmtN(w.vis / 1000) + ' km' : Math.round(w.vis / 10) * 10 + ' m'}` : 'Nebel';
  else if (['rain', 'drizzle', 'freeze', 'storm'].includes(w.kind)) t = `${n} · ${fmtN(w.mm || 0)} mm/h`;
  else if (w.kind === 'snow') t = `Schnee · ${fmtN(w.cm || 0)} cm/h`;
  else if (w.kind === 'clouds') t = `Bewölkt · ${Math.round(w.cloud * 100)} %`;
  if (w.wind >= 25) t += ` · Wind ${Math.round(w.wind)} km/h`;
  return (w.test ? 'Test: ' : '') + t;
}
function wxChip(w) {
  let el = $('#wxChip');
  if (!el) { el = document.createElement('button'); el.id = 'wxChip'; el.className = 'wxchip'; wrap.appendChild(el); el.onclick = () => openWeather(); }
  const show = w && w.kind !== 'clear' && !PV.room && S.wxShow !== false && curTab === 'v-plan';
  el.classList.toggle('hidden', !show); if (!show) return;
  const h = ic(WX_IC[w.kind] || 'cloud') + `<span>${esc(wxText(w))}</span>`;
  if (el._h !== h) { el.innerHTML = h; el._h = h; }
  el.classList.toggle('test', !!w.test);
}
function drawWeather(tn) {
  const w = wxNow(), dt = Math.min(0.05, (tn - (WXP.t || tn)) / 1000); WXP.t = tn;
  const wind = windScreen(w), cyber = S.style === 'cyber' || S.style === 'matrix', night = 1 - SCENE.day;
  let anim = false;
  if (WXP.kind !== w.kind) { WXP.p = []; WXP.splash = []; WXP.kind = w.kind; }
  // Wolkenschatten
  const cl = w.cloud * (w.kind === 'clear' ? 0.4 : 1);
  if (cl > 0.15) {
    anim = true; const want = Math.round(2 + cl * 5);
    while (WXP.clouds.length < want) WXP.clouds.push({ x: Math.random() * W * 1.4 - W * 0.2, y: Math.random() * H, r: (0.25 + Math.random() * 0.35) * Math.max(W, H), s: 0.4 + Math.random() * 0.6 });
    WXP.clouds.length = want;
    ctx.save();
    for (const c of WXP.clouds) {
      c.x += (6 + w.wind * 0.9) * c.s * dt * (wind.x >= 0 ? 1 : -1); if (c.x > W + c.r) c.x = -c.r; if (c.x < -c.r) c.x = W + c.r;
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r), a = (0.05 + 0.1 * cl) * (0.35 + 0.65 * SCENE.day);
      g.addColorStop(0, `rgba(20,26,40,${a})`); g.addColorStop(1, 'rgba(20,26,40,0)');
      ctx.fillStyle = g; ctx.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
    }
    ctx.restore();
  }
  // Niederschlag
  const k = w.kind, I = w.int;
  const rainy = ['rain', 'drizzle', 'freeze', 'storm'].includes(k), icy = ['graupel', 'hail'].includes(k), snow = k === 'snow';
  if (rainy || icy || snow) {
    anim = true;
    const dens = rainy ? (k === 'drizzle' ? 1.4 : 0.35 + 1.4 * I) : snow ? 0.25 + 1.1 * I : 0.3 + 0.8 * I;
    const want = Math.round(W * H / 2000 * dens);
    while (WXP.p.length < want) WXP.p.push({ x: Math.random() * W * 1.3 - W * 0.15, y: Math.random() * H, gy: H * (0.25 + Math.random() * 0.8), r: Math.random(), ph: Math.random() * 6.28 });
    WXP.p.length = want;
    ctx.save(); indoorClip();
    if (rainy) {
      const v = k === 'drizzle' ? 340 : 620 + 520 * I, len = k === 'drizzle' ? 5 : 9 + 16 * I;
      const col = cyber ? `rgba(150,230,255,${0.25 + 0.25 * I})` : night > 0.5 ? `rgba(190,210,240,${0.25 + 0.25 * I})` : `rgba(90,110,140,${0.28 + 0.3 * I})`;
      ctx.strokeStyle = col; ctx.lineWidth = k === 'drizzle' ? 0.8 : 1 + 0.4 * I; ctx.beginPath();
      for (const d of WXP.p) {
        const vv = v * (0.8 + 0.4 * d.r); d.y += vv * dt; d.x += vv * dt * (wind.x + 0.08);
        if (d.y > d.gy) { if (k !== 'drizzle' && I > 0.25 && Math.random() < 0.6 && isTerrace(d.x, d.y)) WXP.splash.push({ x: d.x, y: d.y, a: 0 }); d.y = -20 - Math.random() * 40; d.x = Math.random() * W * 1.3 - W * 0.15; d.gy = H * (0.25 + Math.random() * 0.8); }
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - (wind.x + 0.08) * len, d.y - len);
      }
      ctx.stroke();
    } else if (snow) {
      ctx.fillStyle = cyber ? 'rgba(220,245,255,.85)' : 'rgba(255,255,255,.92)';
      for (const d of WXP.p) {
        const vv = 28 + 40 * d.r + 25 * I; d.y += vv * dt; d.ph += dt * (1 + d.r); d.x += (Math.sin(d.ph) * 14 + wind.x * 70) * dt;
        if (d.y > d.gy + 20) { d.y = -10; d.x = Math.random() * W * 1.3 - W * 0.15; }
        ctx.beginPath(); ctx.arc(d.x, d.y, 1.1 + 1.8 * d.r * (0.6 + I * 0.6), 0, Math.PI * 2); ctx.fill();
      }
    } else { // Graupel / Hagel
      const big = k === 'hail';
      ctx.fillStyle = 'rgba(240,248,255,.95)';
      for (const d of WXP.p) {
        const vv = (big ? 620 : 420) * (0.85 + 0.3 * d.r); d.y += vv * dt; d.x += vv * dt * wind.x * 0.5;
        if (d.y > d.gy) { if (isTerrace(d.x, d.y)) WXP.splash.push({ x: d.x, y: d.y, a: 0, bounce: true, r: big ? 2.4 : 1.5 }); d.y = -10; d.x = Math.random() * W * 1.3 - W * 0.15; d.gy = H * (0.25 + Math.random() * 0.8); }
        ctx.beginPath(); ctx.arc(d.x, d.y, big ? 1.8 + d.r * 1.6 : 1.1 + d.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Spritzer / aufspringende Körner
    if (WXP.splash.length > 160) WXP.splash.splice(0, WXP.splash.length - 160);
    for (let i = WXP.splash.length - 1; i >= 0; i--) {
      const s = WXP.splash[i]; s.a += dt * (s.bounce ? 2.2 : 3.2); if (s.a >= 1) { WXP.splash.splice(i, 1); continue; }
      if (s.bounce) { ctx.fillStyle = `rgba(240,248,255,${1 - s.a})`; ctx.beginPath(); ctx.arc(s.x + s.a * 6, s.y - Math.sin(s.a * Math.PI) * 9, s.r, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.strokeStyle = cyber ? `rgba(150,230,255,${0.6 * (1 - s.a)})` : `rgba(160,185,215,${0.7 * (1 - s.a)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(s.x, s.y, 2 + s.a * 7, 1 + s.a * 2.5, 0, 0, Math.PI * 2); ctx.stroke(); }
    }
    ctx.restore();
  }
  // Nebel: Schwaden, die sichtbar über den Boden ziehen – draußen dichter, über der Wohnung lichter
  if (w.fogI > 0.05) {
    anim = true; const F = w.fogI, fc = cyber ? [70, 80, 110] : night > 0.5 ? [85, 95, 115] : [232, 236, 242];
    const want = Math.round(5 + 11 * F);
    while (WXP.fog.length < want) WXP.fog.push({ x: Math.random() * W * 1.6 - W * 0.3, y: Math.random() * H, rx: (0.35 + Math.random() * 0.55) * W, ry: 18 + Math.random() * 46, s: 8 + Math.random() * 18, a: 0.55 + Math.random() * 0.45 });
    WXP.fog.length = want;
    for (const f of WXP.fog) { f.x += f.s * dt * (1 + w.wind / 25); if (f.x - f.rx > W) { f.x = -f.rx; f.y = Math.random() * H; } }
    const band = mul => { for (const f of WXP.fog) { ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.rx / f.ry, 1); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, f.ry); const a = (0.16 + 0.34 * F) * f.a * mul; g.addColorStop(0, rgb(fc, a)); g.addColorStop(0.6, rgb(fc, a * 0.5)); g.addColorStop(1, rgb(fc, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, f.ry, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } };
    ctx.save(); indoorClip(); ctx.fillStyle = rgb(fc, 0.08 + 0.22 * F); ctx.fillRect(0, 0, W, H); band(1); ctx.restore();
    ctx.save(); ctx.beginPath(); for (const rm of FLOOR.rooms) if (!rm.outdoor) for (const q of rm.rects) { const p = rectPath(q, 0); ctx.moveTo(...p[0]); for (let n = 1; n < 4; n++) ctx.lineTo(...p[n]); ctx.closePath(); } ctx.clip(); band(0.35); ctx.restore();
  }
  // Gewitter: Blitze
  if (k === 'storm' || k === 'hail') {
    anim = true;
    if (!WXP.next) WXP.next = tn + 2500 + Math.random() * 6000;
    if (tn > WXP.next) {
      WXP.next = tn + (3500 + Math.random() * 9000) * (1.4 - I * 0.6); WXP.flash = tn;
      const x0 = W * (0.15 + Math.random() * 0.7), pts = [[x0, -10]]; let x = x0, y = -10;
      while (y < H * (0.25 + Math.random() * 0.25)) { y += 14 + Math.random() * 22; x += (Math.random() - 0.5) * 34; pts.push([x, y]); }
      WXP.bolt = pts;
    }
    const age = (tn - WXP.flash) / 1000;
    if (age < 0.45) {
      const a = (age < 0.08 ? 1 : age < 0.16 ? 0.3 : age < 0.24 ? 0.85 : Math.max(0, 1 - (age - 0.24) / 0.21)) * (0.35 + 0.3 * I);
      ctx.save(); ctx.fillStyle = `rgba(235,240,255,${a * 0.55})`; ctx.fillRect(0, 0, W, H);
      if (WXP.bolt && age < 0.3) { ctx.beginPath(); ctx.moveTo(...WXP.bolt[0]); for (const q of WXP.bolt) ctx.lineTo(...q); ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, a * 2)})`; ctx.lineWidth = 2.2; ctx.shadowColor = 'rgba(170,190,255,.9)'; ctx.shadowBlur = 14; ctx.stroke(); }
      ctx.restore();
    }
  }
  wxChip(w);
  return anim;
}
// Boden: Schneedecke / Eisglanz / Nässe auf der Terrasse
function drawGroundWx(tn) {
  const w = wxNow(), snowCov = clamp(w.snowDepth * 12 + (w.kind === 'snow' ? 0.25 * w.int : 0), 0, 0.85), ice = w.kind === 'freeze' ? 0.3 + 0.4 * w.int : 0, wet = ['rain', 'storm', 'drizzle'].includes(w.kind) ? 0.12 + 0.18 * w.int : 0;
  if (!snowCov && !ice && !wet) return false;
  for (const rm of FLOOR.rooms) if (rm.outdoor) {
    ctx.save(); roomClip(rm);
    if (snowCov) { ctx.fillStyle = `rgba(250,252,255,${snowCov})`; ctx.fillRect(0, 0, W, H); }
    if (wet) { ctx.fillStyle = `rgba(40,60,90,${wet})`; ctx.fillRect(0, 0, W, H); }
    if (ice) {
      ctx.fillStyle = `rgba(200,230,255,${ice * 0.45})`; ctx.fillRect(0, 0, W, H);
      const x = (tn / 18) % (W * 1.6) - W * 0.3, g = ctx.createLinearGradient(x - 60, 0, x + 60, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${ice * 0.6})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }
  return !!ice;
}
function tube(pts, col, a) {
  ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
  const w = clamp(view.scale / 30, 0.7, 2.2);
  ctx.strokeStyle = rgb(col, 0.16 * a); ctx.lineWidth = 9 * w; ctx.stroke();
  ctx.strokeStyle = rgb(col, 0.55 * a); ctx.lineWidth = 3.6 * w; ctx.stroke();
  ctx.strokeStyle = rgb(mixC(col, [255, 255, 255], 0.65), 0.95 * a); ctx.lineWidth = 1.3 * w; ctx.stroke();
  ctx.restore();
}

/* Licht */
function lightsOn() {
  return DEV.filter(d => (d.type === 'light' || d.type === 'switch' || d.type === 'tv') && d.st.on && !d.hidden).map(d => ({
    x: d.x, y: d.y, zone: zoneAt(d.x, d.y) || ROOMS[d.room]?.zone, r: d.radius || 2.5,
    ...fxLight(d) }));
}
const fxNoise = (t, ph) => (Math.sin(t * 2.1 + ph) + Math.sin(t * 5.3 + ph * 1.7) * 0.6 + Math.sin(t * 11.7 + ph * 2.3) * 0.35) / 1.95;
function fxLight(d) {
  if (d.type === 'tv') { const t = performance.now() / 1000, n = fxNoise(t * 2.6, d.x); return { bri: 0.32 + 0.12 * n, c: T.lamp(mixC([110, 150, 255], [235, 240, 255], 0.5 + 0.5 * fxNoise(t * 1.3, d.y))), r: 1.7 }; }
  if (d.type !== 'light') return { bri: 0.9, c: T.lamp(hex('#fff0d8')) };
  if (d.st.sync) { const sb = DEV.find(x => x.type === 'syncbox' && (x.lights || []).includes(d.id)); const i = sb ? sb.lights.indexOf(d.id) : 0; const c = syncCol(sb, i, performance.now() / 1000); return { bri: c.bri, c: T.lamp(c.c) }; }
  let bri = d.st.bri / 100, c = hex(d.st.color || '#ffe0b5');
  const fx = d.st.fx; if (!fx) return { bri, c: T.lamp(c) };
  const t = performance.now() / 1000, ph = (d.x * 7.3 + d.y * 3.1) % 6.28, n = fxNoise(t, ph);
  if (fx === 'kerze') { bri *= 0.8 + 0.2 * n; c = mixC(c, [255, 160, 70], 0.55); }
  else if (fx === 'feuer') { const m = 0.5 + 0.5 * fxNoise(t * 1.6, ph + 1); bri *= 0.62 + 0.38 * (0.5 + 0.5 * n); c = mixC([255, 70, 20], [255, 175, 60], m); }
  else if (fx === 'funkeln') { const sp = Math.max(0, fxNoise(t * 3.2, ph + 2)); bri *= 0.65 + 0.6 * sp ** 3; c = mixC(c, [255, 255, 255], sp ** 4 * 0.6); }
  return { bri: clamp(bri, 0.02, 1.2), c: T.lamp(c) };
}
function lightAt(x, y, zone, L) {
  let r = 0, g = 0, b = 0;
  for (const l of L) {
    if (l.zone !== zone) continue;
    const f = l.bri * Math.pow(Math.max(0, 1 - Math.hypot(x - l.x, y - l.y) / (l.r * 1.25)), 1.4);
    r += f * l.c[0] / 255; g += f * l.c[1] / 255; b += f * l.c[2] / 255;
  }
  return [r, g, b];
}
function shade(col, face, x, y, zone, L) {
  const amb = SCENE.amb, k = amb * face;
  const [lr, lg, lb] = lightAt(x, y, zone, L);
  const add = (1 - amb * 0.75) * 1.4 * T.glow;
  const nt = (1 - SCENE.day) * T.nightK, N = T.night;
  const c = [col[0] * (k + lr * add * face), col[1] * (k + lg * add * face), col[2] * (k + lb * add * face)];
  return [lerp(c[0], N[0], nt), lerp(c[1], N[1], nt), lerp(c[2], N[2], nt)].map(v => clamp(Math.round(v), 0, 255));
}
const rgb = (c, a = 1) => a === 1 ? `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})` : `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;

function poly(pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = fill; ctx.lineWidth = 0.7; ctx.stroke();
}
function rectPath(q, z = 0) {
  const r = rotRect(q[0], q[1], q[2], q[3]);
  return [projR(r[0], r[1], z), projR(r[2], r[1], z), projR(r[2], r[3], z), projR(r[0], r[3], z)];
}
function zonePath(zone) {
  ctx.beginPath();
  for (const rm of FLOOR.rooms) if (rm.zone === zone) for (const q of rm.rects) {
    const p = rectPath(q); ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath();
  }
}
function boxBase(b) {
  if (b.wall) {
    if (T.brick) { const v = 0.9 + b.rnd * 0.2; return T.wall.map(c => c * v); }
    return T.wall;
  }
  if (b.rollo) return T.rollo;
  if (b.rail) return T.rail;
  if (b.furn) { b._fc = b._fc || {}; return b._fc[S.style] || (b._fc[S.style] = T.furn(b.col)); }
  return b.col;
}
function neonLine(pts, col, a) {
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
  ctx.strokeStyle = rgb(col, 0.18 * a); ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = rgb(col, 0.95 * a); ctx.lineWidth = 1.1; ctx.stroke();
}
function drawBox(b, L, override) {
  const [X1, Y1, X2, Y2] = rotRect(...b.r);
  const z1 = override?.z1 ?? b.z1, z2 = override?.z2 ?? b.z2;
  const cx = (b.r[0] + b.r[2]) / 2, cy = (b.r[1] + b.r[3]) / 2;
  const alpha = override?.alpha ?? 1;
  const col = override?.col || boxBase(b);
  const top = b.wall ? 1.08 : 1, fx = 0.84, fy = 0.7;
  const dim = FOCUS && !boxRooms(b).has(FOCUS), dt0 = dim ? dimTo() : null;
  const c = f => { const v = shade(col, f, cx, cy, b.zone, L); return rgb(dim ? mixC(v, dt0, 0.5) : v, alpha); };
  poly([projR(X2, Y1, z1), projR(X2, Y2, z1), projR(X2, Y2, z2), projR(X2, Y1, z2)], c(fx));
  poly([projR(X1, Y2, z1), projR(X2, Y2, z1), projR(X2, Y2, z2), projR(X1, Y2, z2)], c(fy));
  poly([projR(X1, Y1, z2), projR(X2, Y1, z2), projR(X2, Y2, z2), projR(X1, Y2, z2)], c(top));
  if (T.strip && b.wall && b.full) {
    const [x1, y1, x2, y2] = b.r, z = z2 + 0.01;
    const pts = b.horiz ? [proj(x1, (y1 + y2) / 2, z), proj(x2, (y1 + y2) / 2, z)] : [proj((x1 + x2) / 2, y1, z), proj((x1 + x2) / 2, y2, z)];
    tube(pts, hex(neonOf(b.room)), flick(b.room || 'x', performance.now()) * (FOCUS ? (boxRooms(b).has(FOCUS) ? 1.35 : 0.35) : 1));
  }
  if (T.edges) {
    const ec = b.wall ? T.edges.wall : b.rollo ? T.edges.rollo : b.glass ? T.edges.glass : T.edges.furn;
    const ea = b.furn ? 0.55 : b.glass ? 0.6 : 0.9;
    const [x1, y1, x2, y2] = b.r, P = (x, y, z) => proj(x, y, z);
    // lange Kanten oben immer, Stirnkanten nur am echten Ende (sonst Leiter-Muster)
    if (b.horiz) {
      neonLine([P(x1, y1, z2), P(x2, y1, z2)], ec, ea); neonLine([P(x1, y2, z2), P(x2, y2, z2)], ec, ea);
      if (b.first) { neonLine([P(x1, y1, z2), P(x1, y2, z2)], ec, ea); neonLine([P(x1, y2, z1), P(x1, y2, z2)], ec, ea * 0.6); }
      if (b.last) { neonLine([P(x2, y1, z2), P(x2, y2, z2)], ec, ea); neonLine([P(x2, y2, z1), P(x2, y2, z2)], ec, ea * 0.6); }
    } else {
      neonLine([P(x1, y1, z2), P(x1, y2, z2)], ec, ea); neonLine([P(x2, y1, z2), P(x2, y2, z2)], ec, ea);
      if (b.first) { neonLine([P(x1, y1, z2), P(x2, y1, z2)], ec, ea); neonLine([P(x2, y1, z1), P(x2, y1, z2)], ec, ea * 0.6); }
      if (b.last) { neonLine([P(x1, y2, z2), P(x2, y2, z2)], ec, ea); neonLine([P(x2, y2, z1), P(x2, y2, z2)], ec, ea * 0.6); }
    }
  }
}

function skyColors() {
  const e = SCENE.elev, day = SCENE.day, k = T.sky;
  const dusk = Math.max(0, 1 - Math.abs(e - 1) / 9) * 0.9;
  let top = mixC(k.nightTop, k.dayTop, day), bot = mixC(k.nightBot, k.dayBot, day);
  bot = mixC(bot, k.dusk, dusk * 0.55); top = mixC(top, [120, 110, 160], dusk * 0.2);
  return [rgb(top), rgb(bot)];
}
function roomFill(rm, color, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  for (const q of rm.rects) { const p = rectPath(q); ctx.beginPath(); ctx.moveTo(...p[0]); for (let i = 1; i < 4; i++) ctx.lineTo(...p[i]); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function roomClip(rm) { ctx.beginPath(); for (const q of rm.rects) { const p = rectPath(q); ctx.moveTo(...p[0]); for (let i = 1; i < 4; i++) ctx.lineTo(...p[i]); ctx.closePath(); } ctx.clip(); }
function gridLines(rm, step, col, a, dirs = 'xy') {
  ctx.save(); roomClip(rm); ctx.strokeStyle = rgb(col, a); ctx.lineWidth = 1;
  for (const q of rm.rects) {
    if (dirs.includes('x')) for (let x = q[0]; x <= q[2] + 0.01; x += step) { ctx.beginPath(); ctx.moveTo(...proj(x, q[1])); ctx.lineTo(...proj(x, q[3])); ctx.stroke(); }
    if (dirs.includes('y')) for (let y = q[1]; y <= q[3] + 0.01; y += step) { ctx.beginPath(); ctx.moveTo(...proj(q[0], y)); ctx.lineTo(...proj(q[2], y)); ctx.stroke(); }
  }
  ctx.restore();
}

function render() {
  dirty = false; groupSync();
  FOCUS = PV.room && !editMode && ROOMS[PV.room] ? PV.room : null;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const [st, sb] = skyColors();
  const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, st); gr.addColorStop(1, sb);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  if (T.code) drawCode(performance.now());
  const L = lightsOn();
  const tnow = performance.now();

  // Bodenplatten
  const slabs = [];
  for (const rm of FLOOR.rooms) for (const q of rm.rects) {
    const r = rotRect(...q); slabs.push({ rm, q, d: (r[0] + r[2]) / 2 + (r[1] + r[3]) / 2 });
  }
  slabs.sort((a, b) => a.d - b.d);
  for (const s of slabs) {
    const [X1, Y1, X2, Y2] = rotRect(...s.q), z1 = s.rm.outdoor ? -0.08 : -0.16;
    const base = T.floor(s.rm), side = T.slab;
    const sh = f => rgb(shade(side, f, 0, 0, null, []));
    poly([projR(X2, Y1, z1), projR(X2, Y2, z1), projR(X2, Y2, 0), projR(X2, Y1, 0)], sh(0.8));
    poly([projR(X1, Y2, z1), projR(X2, Y2, z1), projR(X2, Y2, 0), projR(X1, Y2, 0)], sh(0.66));
    poly([projR(X1, Y1, 0), projR(X2, Y1, 0), projR(X2, Y2, 0), projR(X1, Y2, 0)], rgb(shade(base, 1, 0, 0, null, [])));
    if (T.edges) neonLine([projR(X2, Y1, 0), projR(X2, Y2, 0), projR(X1, Y2, 0)], T.edgeFloor || [0, 229, 255], 0.35);
  }
  // Bodenstruktur je Design
  for (const rm of FLOOR.rooms) {
    if (T.grid) gridLines(rm, 0.5, T.lines, 0.16 + 0.06 * (1 - SCENE.day));
    else if (rm.outdoor) gridLines(rm, 0.25, T.lines, 0.09 * SCENE.amb + 0.03, 'x');
    else if (TILE_ROOMS.includes(rm.id)) { if (T.tiles) gridLines(rm, 0.4, T.lines, 0.06 * SCENE.amb + 0.03); }
    else if (T.planks) gridLines(rm, 0.22, T.lines, 0.18 * SCENE.amb + 0.05, 'y');
  }
  // Türen (Schwelle)
  for (const d of FLOOR.doors) {
    const horiz = d.a[1] === d.b[1], t = 0.1;
    const q = horiz ? [Math.min(d.a[0], d.b[0]), d.a[1] - t, Math.max(d.a[0], d.b[0]), d.a[1] + t] : [d.a[0] - t, Math.min(d.a[1], d.b[1]), d.a[0] + t, Math.max(d.a[1], d.b[1])];
    if (T.edges) neonLine([...rectPath(q, 0.005), rectPath(q, 0.005)[0]], d.main ? T.door : T.door2, 0.8);
    else poly(rectPath(q, 0.005), rgb(shade(d.main ? T.door : T.door2, 1, 0, 0, null, [])));
  }
  // Sonnenlicht durch Südfenster
  if (SCENE.elev > 1) {
    const depth = clamp(1.05 / Math.tan(SCENE.elev * Math.PI / 180), 0.6, 4.5);
    for (const w of FLOOR.walls) if (w.face === 'S' && w.id) {
      const cov = DEV.find(d => d.window === w.id);
      const open = cov ? cov.st.pos / 100 : 1;
      if (open <= 0.02) continue;
      const a = Math.min(w.a[0], w.b[0]), b = Math.max(w.a[0], w.b[0]), y = w.a[1] - 0.15;
      const shift = 0.35 * depth;
      const pts = [proj(a, y), proj(b, y), proj(b - shift, y - depth * open), proj(a - shift, y - depth * open)];
      ctx.save(); zonePath(zoneAt((a + b) / 2, y - 0.3)); ctx.clip();
      ctx.globalAlpha = 0.28 * open * smooth(1, 10, SCENE.elev) * (S.style === 'cyber' ? 0.5 : 1) * (1 - 0.85 * (SCENE.cloud || 0));
      poly(pts, rgb(T.sun)); ctx.restore();
    }
  }
  // Lichtkegel am Boden
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const l of L) {
    ctx.save(); zonePath(l.zone); ctx.clip();
    const p = proj(l.x, l.y, 0);
    ctx.translate(p[0], p[1]); ctx.scale(Math.SQRT2 * COS * view.scale, Math.SQRT2 * SIN * view.scale);
    const a = clamp((0.22 + 0.95 * (1 - SCENE.amb * 0.85)) * Math.pow(l.bri, 0.55) * T.glow, 0, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, l.r);
    g.addColorStop(0, rgb(l.c, a)); g.addColorStop(0.5, rgb(l.c, a * 0.55)); g.addColorStop(1, rgb(l.c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, l.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // Cyberpunk: nasser Boden – Spiegelungen von Lampen und Neonschildern
  if (T.wet) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const l of L) {
      ctx.save(); zonePath(l.zone); ctx.clip();
      const p = proj(l.x, l.y, 0), w = 0.28 * view.scale, hgt = 2.4 * view.scale;
      const g = ctx.createLinearGradient(0, p[1], 0, p[1] + hgt);
      g.addColorStop(0, rgb(l.c, 0.45 * l.bri)); g.addColorStop(1, rgb(l.c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p[0], p[1] + hgt / 2, w, hgt / 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (const rm of FLOOR.rooms) {
      const q = rm.rects.reduce((a, b) => (b[2] - b[0]) * (b[3] - b[1]) > (a[2] - a[0]) * (a[3] - a[1]) ? b : a);
      const r = rotRect(...q), ins = Math.min(0.7, (r[2] - r[0]) / 3, (r[3] - r[1]) / 3);
      const [X, Y] = [r[0] + ins + 0.6, r[1] + ins + 0.6], p = projR(X, Y, 0);
      ctx.save(); roomClip(rm);
      ctx.translate(p[0], p[1]); ctx.scale(Math.SQRT2 * COS * view.scale, Math.SQRT2 * SIN * view.scale);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.8), c = hex(neonOf(rm.id)), a = 0.2 * flick(rm.id, tnow);
      g.addColorStop(0, rgb(c, a)); g.addColorStop(1, rgb(c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  // Ebenen-Einfärbung
  let anim = false;
  drawLayer();
  if (FOCUS) { const dc = dimTo(); for (const rm of FLOOR.rooms) if (rm.id !== FOCUS) roomFill(rm, rgb(dc), 0.5); }
  // Heizung / Bewegung als Raumtönung
  for (const d of DEV) if (d.type === 'thermostat' && isOn(d) && ROOMS[d.room]) { anim = true; roomFill(ROOMS[d.room], T.heat, 0.075 + 0.045 * Math.sin(tnow / 650 + d.x)); }
  for (const rid of warnRooms()) if (ROOMS[rid]) { anim = true; roomFill(ROOMS[rid], '#ff8a1a', 0.06 + 0.07 * (0.5 + 0.5 * Math.sin(tnow / 520))); }
  if (drawFloorFx(tnow)) anim = true;
  for (const [rid, ts] of Object.entries(flashes)) {
    const age = (tnow - ts) / 1000; if (age > 3 || !ROOMS[rid]) { delete flashes[rid]; continue; }
    anim = true;
    roomFill(ROOMS[rid], T.flash, 0.22 * (1 - age / 3) * (0.6 + 0.4 * Math.sin(age * 9)));
  }
  // Wände, Fenster, Rollos, Möbel – sortiert
  const items = [];
  for (const b of BOXES) {
    const r = rotRect(...b.r);
    let o = null;
    if (b.rollo) {
      const cov = DEV.find(d => d.window === b.rollo);
      const frac = cov ? 1 - cov.st.pos / 100 : 0;
      if (frac < 0.01) continue;
      o = { z1: WALL_H - (WALL_H - b.sill) * frac, z2: WALL_H };
    } else if (b.glass) {
      const night = 1 - SCENE.day;
      o = { alpha: b.rail ? (T.edges ? 0.25 : 0.45) : T.glassA, col: b.rail ? T.rail : T.glass(night) };
    }
    items.push({ b, o, d: (r[0] + r[2]) / 2 + (r[1] + r[3]) / 2 + (o?.z1 ?? b.z1) * 0.002 + (b.rollo ? 0.001 : 0) });
  }
  const dk = bx => { const r = rotRect(...bx.r); return (r[0] + r[2]) / 2 + (r[1] + r[3]) / 2 + bx.z1 * 0.002; };
  for (const d of DEV) if (d.type === 'tv' && !d.hidden) {
    const g = tvGeom(d), sup = [];
    if (g.sb) for (const c of chunkBox(g.sb)) { const k = dk(c); sup.push([c, k]); items.push({ b: c, o: null, d: k }); }
    if (g.und) for (const b of BOXES) if (b.furn && b.r[0] < g.und[2] + 0.01 && b.r[2] > g.und[0] - 0.01 && b.r[1] < g.und[3] + 0.01 && b.r[3] > g.und[1] - 0.01) sup.push([b, dk(b)]);
    const onTop = c => { let m = -1e9; const cx = (c.r[0] + c.r[2]) / 2, cy = (c.r[1] + c.r[3]) / 2; for (const [s2, k] of sup) if (cx >= s2.r[0] - 0.3 && cx <= s2.r[2] + 0.3 && cy >= s2.r[1] - 0.3 && cy <= s2.r[3] + 0.3) m = Math.max(m, k); return m; };
    if (g.stand) items.push({ b: g.stand, o: null, d: Math.max(dk(g.stand), onTop(g.stand) + 0.0005) });
    for (const c of chunkBox(g.tv)) items.push({ b: c, o: null, d: Math.max(dk(c), onTop(c) + 0.001), tv: d });
  }
  items.sort((a, b) => a.d - b.d);
  const glowed = new Set();
  for (const it of items) { if (it.tv && !glowed.has(it.tv.id)) { glowed.add(it.tv.id); if (syncGlow(it.tv, tnow)) anim = true; } drawBox(it.b, L, it.o); if (it.tv) tvScreen(it.tv, it.b, L); }
  if (drawContacts(tnow)) anim = true;
  if (editMode) for (const d of DEV) if (d.type === 'tv' && !d.hidden) { // Richtungspfeil vor dem Bildschirm
    const n = FACE_N[tvFace(d)], px = -n[1], py = n[0], g = tvGeom(d), w = Math.min(0.45, g.tv.tvw / 3), x0 = d.x + n[0] * 0.25, y0 = d.y + n[1] * 0.25, hx = x0 + n[0] * 0.45, hy = y0 + n[1] * 0.45;
    const P = (x, y) => proj(x, y, 0.02);
    const pts = [P(x0 + px * w * 0.4, y0 + py * w * 0.4), P(hx + px * w * 0.4, hy + py * w * 0.4), P(hx + px * w, hy + py * w), P(d.x + n[0] * 1.05, d.y + n[1] * 1.05), P(hx - px * w, hy - py * w), P(hx - px * w * 0.4, hy - py * w * 0.4), P(x0 - px * w * 0.4, y0 - py * w * 0.4)];
    ctx.save(); ctx.beginPath(); ctx.moveTo(...pts[0]); for (const q of pts) ctx.lineTo(...q); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.strokeStyle = 'rgba(47,124,246,.95)'; ctx.lineWidth = 1.5; ctx.fill(); ctx.stroke(); ctx.restore();
  }

  if (FOCUS) { // Wände des gewählten Raums hervorheben
    const age = (tnow - (PV.selT || 0)) / 1000, boost = age < 1.2 ? 1 + 2.2 * Math.exp(-age * 3.2) : 1;
    if (age < 1.2) anim = true;
    const col = S.style === 'cyber' ? mixC(hex(neonOf(FOCUS)), [255, 255, 255], 0.25) : S.style === 'matrix' ? [170, 255, 190] : S.style === 'steam' ? [236, 196, 100] : [70, 150, 255];
    ctx.save(); ctx.lineCap = 'round';
    for (const b of BOXES) if (b.wall && b.full && boxRooms(b).has(FOCUS)) {
      const [x1, y1, x2, y2] = b.r, z = b.z2 + 0.01;
      const pts = b.horiz ? [proj(x1, (y1 + y2) / 2, z), proj(x2, (y1 + y2) / 2, z)] : [proj((x1 + x2) / 2, y1, z), proj((x1 + x2) / 2, y2, z)];
      ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]);
      ctx.strokeStyle = rgb(col, 0.22 * boost); ctx.lineWidth = clamp(view.scale / 9, 3, 9) * boost; ctx.stroke();
      ctx.strokeStyle = rgb(mixC(col, [255, 255, 255], 0.4), Math.min(1, 0.85 * boost)); ctx.lineWidth = clamp(view.scale / 28, 1.2, 3); ctx.stroke();
    }
    ctx.restore();
  }
  if (drawTopFx(tnow, L)) anim = true;
  drawLayerLabels();
  if (!PV.room && S.wxShow !== false && drawWeather(tnow)) anim = true; else if (PV.room || S.wxShow === false) { WXP.t = 0; wxChip(null); }
  placeOverlay();
  ANIM = anim;
}

/* DOM-Overlay: Gerätesymbole + Raumnamen */
function buildOverlay() {
  overlay.innerHTML = '';
  for (const rm of FLOOR.rooms) {
    const el = document.createElement('div'); el.className = 'rlabel'; el.dataset.room = rm.id;
    el.innerHTML = `${rm.name}<small></small>`; el.style.setProperty('--nc', neonOf(rm.id)); overlay.appendChild(el); rm._el = el;
  }
  for (const d of DEV) {
    const el = document.createElement('div');
    el.className = `badge ${d.type}${d.type === 'group' ? ' light' : ''}`; el.dataset.id = d.id;
    el.innerHTML = `<div class="dot">${ic(devIcon(d))}</div><div class="val"></div>`;
    overlay.appendChild(el); d._el = el;
    if (d.type === 'tv') { const b = document.createElement('button'); b.className = 'tvrot'; b.innerHTML = ic('rotR'); b.setAttribute('aria-label', 'Fernseher drehen'); b.onclick = e => { e.stopPropagation(); rotateTv(d.id); }; overlay.appendChild(b); d._rot = b; }
  }
}
function placeOverlay() {
  const bs = clamp(view.scale * 0.95, 24, 38);
  const showVal = view.scale > 26;
  for (const rm of FLOOR.rooms) {
    const q = rm.rects.reduce((a, b) => (b[2] - b[0]) * (b[3] - b[1]) > (a[2] - a[0]) * (a[3] - a[1]) ? b : a);
    // Raumname in der hinteren Ecke auf Wandhöhe – sichtbar und nicht unter den Gerätesymbolen
    const r = rotRect(...q), ins = Math.min(0.7, (r[2] - r[0]) / 3, (r[3] - r[1]) / 3);
    const [x, y] = projR(r[0] + ins, r[1] + ins, rm.outdoor ? 0.3 : WALL_H);
    rm._el.style.transform = `translate(${x}px,${y}px) translate(-50%,-30%)`;
    rm._el.style.opacity = view.scale > 18 && (editMode || PV.show) ? (S.style === 'cyber' ? flick(rm.id, performance.now()) : 1) : 0;
    rm._el.classList.toggle('night', SCENE.day < 0.4);
  }
  for (const d of DEV) {
    const el = d._el; if (!el) continue;
    el.classList.toggle('hidden', d.hidden || (!editMode && !!d._grp) || (editMode && d.type === 'group') || (!editMode && d.type === 'syncbox' && (d.lights || []).some(id => BY[id] && BY[id]._grp)));
    el.classList.toggle('gone', !badgeVis(d));
    const z = badgeZ(d);
    const [x, y] = proj(d.x, d.y, z);
    el.style.transform = `translate(${x}px,${y}px) translate(-50%,-${bs / 2}px)`;
    el.style.setProperty('--bs', bs + 'px');
    el.classList.toggle('small', !showVal);
    if (d.id === camPopId) camPopPos(d, x, y, bs);
    if (d._rot) { d._rot.style.transform = `translate(${x + bs * 0.8}px,${y - bs * 0.55}px) translate(-50%,-50%)`; d._rot.classList.toggle('hidden', d.hidden); }
  }
  updateBadges();
}
function updateBadges() {
  for (const d of DEV) {
    const el = d._el; if (!el) continue;
    const on = !!isOn(d);
    if (d._wasOn === false && on && (S.style === 'cyber' || S.style === 'matrix')) { el.classList.remove('ignite'); void el.offsetWidth; el.classList.add('ignite'); clearTimeout(d._ig); d._ig = setTimeout(() => el.classList.remove('ignite'), 750); }
    d._wasOn = on;
    el.classList.toggle('on', on);
    if (d.type === 'light' || d.type === 'group') { el.style.setProperty('--lc', d.st.sync ? syncCol(null, 0, performance.now() / 1000).hex : d.st.color); el.dataset.fx = d.st.on && !d.st.sync && d.st.fx || ''; }
    if (d.type === 'cover') el.style.setProperty('--cp', (100 - d.st.pos) + '%');
    const v = el.lastChild, t = badgeText(d);
    if (v.textContent !== t) v.textContent = t;
    v.style.visibility = t ? 'visible' : 'hidden';
    el.classList.toggle('placing', placing === d.id);
  }
  updateRoomBar();
  // Raum-Temperaturen
  for (const rm of FLOOR.rooms) {
    const s = rm._el?.lastChild; if (s && s.textContent) s.textContent = '';
  }
}
function roomTemp(rid) {
  const th = DEV.find(d => d.room === rid && d.type === 'thermostat'); if (th) return th.st.cur;
  const m = DEV.find(d => d.room === rid && d.type === 'motion'); return m ? m.st.temp : null;
}
function flashRoom(rid) { flashes[rid] = performance.now(); dirty = true; }
const RIPPLE = {}; // Gerät -> Zeitpunkt (Bewegung)
function ripple(d) { RIPPLE[d.id] = performance.now(); dirty = true; }

function resize() {
  const r = wrap.getBoundingClientRect();
  DPR = Math.min(window.devicePixelRatio || 1, 3); W = r.width; H = r.height;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  dirty = true;
}
function projBox(bx1, by1, bx2, by2) { // Bildschirm-Ausdehnung bei Maßstab 1 ohne Versatz
  const keep = { ...view }; view.scale = 1; view.ox = 0; view.oy = 0;
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  for (const x of [bx1, bx2]) for (const y of [by1, by2]) for (const z of [0, WALL_H]) {
    const p = proj(x, y, z); x1 = Math.min(x1, p[0]); x2 = Math.max(x2, p[0]); y1 = Math.min(y1, p[1]); y2 = Math.max(y2, p[1]);
  }
  Object.assign(view, keep);
  return [x1, y1, x2, y2];
}
function fitTarget() {
  const [x1, y1, x2, y2] = projBox(BOUNDS.x1, BOUNDS.y1, BOUNDS.x2, BOUNDS.y2);
  const s = Math.min((W - 24) / (x2 - x1), (H - 110) / (y2 - y1)) * (W < 600 ? 1.3 : 1);
  return { scale: s, ox: W / 2 - ((x1 + x2) / 2) * s, oy: H / 2 + 6 - ((y1 + y2) / 2) * s };
}
function roomTarget(rid) {
  const rm = ROOMS[rid]; let bx1 = 1e9, by1 = 1e9, bx2 = -1e9, by2 = -1e9;
  for (const q of rm.rects) { bx1 = Math.min(bx1, q[0]); by1 = Math.min(by1, q[1]); bx2 = Math.max(bx2, q[2]); by2 = Math.max(by2, q[3]); }
  const [x1, y1, x2, y2] = projBox(bx1 - 0.15, by1 - 0.15, bx2 + 0.15, by2 + 0.15);
  const bar = $('#roomBar'), bh = bar && !bar.classList.contains('hidden') && bar.offsetHeight ? bar.offsetHeight + 16 : 140;
  const top = 52, bot = bh, left = 10, right = 58, aw = W - left - right, ah = H - top - bot;
  const z = clamp((+S.roomZoom || 100) / 100, 1, 2);
  const s = clamp(Math.min(aw / (x2 - x1), ah / (y2 - y1)) * z, 10, 220);
  return { scale: s, ox: left + aw / 2 - ((x1 + x2) / 2) * s, oy: top + ah / 2 - ((y1 + y2) / 2) * s };
}
function fitView() {
  if (!W) return;
  PV.anim = null;
  Object.assign(view, PV.room ? roomTarget(PV.room) : fitTarget());
  dirty = true;
}
let lastCy = 0;
function loop(t) {
  if (PV.anim) stepViewAnim(t);
  if (curTab === 'v-plan' && (S.style === 'cyber' || S.style === 'matrix' || ANIM) && t - lastCy > 40 && lockEl.classList.contains('hidden')) { dirty = true; lastCy = t; }
  if (dirty && curTab === 'v-plan') render();
  requestAnimationFrame(loop);
}

/* Gesten */
const badgeZ = d => d.type === 'light' || d.type === 'switch' ? 0.9 : d.type === 'tv' ? tvGeom(d).tv.z2 + 0.28 : 0.45;
const ptrs = new Map(); let G = null;
wrap.addEventListener('pointerdown', e => {
  PV.last = Date.now();
  if (e.target.closest('button') || e.target.closest('#roomBar')) return;
  if (e.isPrimary) { ptrs.clear(); if (G) clearTimeout(G.timer); G = null; } // kein „Geisterfinger“
  try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) {
    const bid = e.target.closest('.badge')?.dataset.id;
    G = { sx: e.clientX, sy: e.clientY, ox: view.ox, oy: view.oy, moved: false, t: Date.now(), bid, long: false };
    if (!editMode && !REPLAY.on && bid && (BY[bid]?.type === 'light' || BY[bid]?.type === 'group' || BY[bid]?.type === 'cover') && !BY[bid].st.sync) { const d = BY[bid]; G.adj = { id: bid, v0: d.type !== 'cover' ? (d.st.on ? d.st.bri : 0) : Math.round(d.st.pos) }; }
    if (editMode && bid) {
      const d = BY[bid], rect = wrap.getBoundingClientRect(), p = proj(d.x, d.y, badgeZ(d));
      G.drag = { id: bid, dx: e.clientX - rect.left - p[0], dy: e.clientY - rect.top - p[1] };
    } else if (!editMode) {
      G.timer = setTimeout(() => {
        if (!G || G.moved) return;
        const bid = G.bid, sx = G.sx, sy = G.sy;
        resetGestures();
        if (bid) openDevice(BY[bid]); else { const rm = hitRoom(sx, sy); if (rm) openRoom(rm.id); }
      }, 480);
    }
  } else if (ptrs.size === 2 && G) {
    clearTimeout(G.timer); G.moved = true; G.drag = null;
    const [a, b] = [...ptrs.values()];
    G.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: view.scale, ox: view.ox, oy: view.oy, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
  }
});
wrap.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId) || !G) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const rect = wrap.getBoundingClientRect();
  if (ptrs.size === 1 && !G.pinch) {
    const dx = e.clientX - G.sx, dy = e.clientY - G.sy;
    if (!G.moved && Math.hypot(dx, dy) > 8) { G.moved = true; clearTimeout(G.timer); if (G.adj && Math.abs(dy) > Math.abs(dx)) G.adjOn = true; }
    if (!G.moved) return;
    if (G.adjOn) { adjustDrag(G, dy); return; }
    if (G.swipe == null) G.swipe = !!(PV.room && !editMode && !G.drag && Math.abs(dx) > Math.abs(dy) * 1.2);
    if (G.swipe) return;
    if (G.drag) {
      const d = BY[G.drag.id];
      const [x, y] = toWorld(e.clientX - rect.left - G.drag.dx, e.clientY - rect.top - G.drag.dy, badgeZ(d));
      const rm = roomAt(x, y);
      if (rm) { d.x = x; d.y = y; if (d.type === 'tv') tvClamp(d, rm.id); G.drag.ok = true; G.drag.pos = rm.id; showDragHint(d, rm); }
      dirty = true;
    } else { view.ox = G.ox + dx; view.oy = G.oy + dy; dirty = true; }
  } else if (ptrs.size === 2 && G.pinch) {
    const [a, b] = [...ptrs.values()], P = G.pinch;
    const s = clamp(P.s * Math.hypot(a.x - b.x, a.y - b.y) / P.d, 10, 160);
    const mx = (a.x + b.x) / 2 - rect.left, my = (a.y + b.y) / 2 - rect.top, m0x = P.mx - rect.left, m0y = P.my - rect.top;
    view.scale = s;
    view.ox = mx - (m0x - P.ox) * s / P.s;
    view.oy = my - (m0y - P.oy) * s / P.s;
    dirty = true;
  }
});
function endPtr(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (!G) return;
  if (ptrs.size === 0) {
    clearTimeout(G.timer);
    if (G.adjOn) { adjustEnd(G); G = null; return; }
    if (G.drag && G.moved && G.drag.ok) {
      const d = BY[G.drag.id];
      S.devices[d.id] = Object.assign(S.devices[d.id] || {}, { x: +d.x.toFixed(2), y: +d.y.toFixed(2) });
      saveSettings(); hideDragHint(); refresh(); roomHint(d);
    } else if (!G.moved && !G.long && Date.now() - G.t < 480) onTap(G);
    else if (G.swipe) { const dx = e.clientX - G.sx; if (Math.abs(dx) > 45) stepRoom(dx < 0 ? 1 : -1); }
    G = null;
  } else if (ptrs.size === 1) {
    const p = [...ptrs.values()][0];
    G.pinch = null; G.drag = null; G.sx = p.x; G.sy = p.y; G.ox = view.ox; G.oy = view.oy;
  }
}
/* Raum-Hinweis beim Verschieben (Zuordnung bleibt, bis du sie übernimmst) */
const posRoom = d => roomAt(d.x, d.y);
function showDragHint(d, rm) {
  let el = $('#dragHint'); if (!el) { el = document.createElement('div'); el.id = 'dragHint'; el.className = 'draghint'; overlay.appendChild(el); }
  const [x, y] = proj(d.x, d.y, badgeZ(d));
  el.textContent = rm.id === d.room ? rm.name : `liegt in ${rm.name} · zugeordnet: ${roomName(d.room)}`;
  el.classList.toggle('diff', rm.id !== d.room);
  el.style.transform = `translate(${x}px,${y - 46}px) translate(-50%,-100%)`; el.style.display = 'block';
}
function hideDragHint() { const el = $('#dragHint'); if (el) el.style.display = 'none'; }
function roomHint(d) {
  const rm = posRoom(d), b = $('#roomBanner');
  if (!rm || rm.id === d.room) { b.classList.add('hidden'); return; }
  b.classList.remove('hidden');
  b.innerHTML = `<span>„${esc(d.name)}“ liegt jetzt in <b>${esc(rm.name)}</b>, zugeordnet ist <b>${esc(roomName(d.room))}</b>.</span><div class="bb"><button id="rbYes">Raum übernehmen</button><button id="rbNo">Beibehalten</button></div>`;
  $('#rbYes').onclick = () => { assignRoom(d, rm.id); b.classList.add('hidden'); };
  $('#rbNo').onclick = () => b.classList.add('hidden');
}
function assignRoom(d, rid) {
  d.room = rid; S.devices[d.id] = Object.assign(S.devices[d.id] || {}, { room: rid }); saveSettings();
  toast(`${d.name} → ${roomName(rid)}`); refresh(); if (curTab === 'v-admin') renderAdmin();
}
function resetGestures() { if (G) clearTimeout(G.timer); G = null; ptrs.clear(); }
window.addEventListener('pointerup', e => { if (ptrs.has(e.pointerId)) endPtr(e); }, true);
window.addEventListener('pointercancel', e => { if (ptrs.has(e.pointerId)) endPtr(e); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) resetGestures(); });
wrap.addEventListener('pointerup', endPtr);
wrap.addEventListener('pointercancel', endPtr);
wrap.addEventListener('wheel', e => {
  e.preventDefault();
  const rect = wrap.getBoundingClientRect(), mx = e.clientX - rect.left, my = e.clientY - rect.top;
  const s = clamp(view.scale * Math.exp(-e.deltaY * 0.0015), 10, 160);
  view.ox = mx - (mx - view.ox) * s / view.scale; view.oy = my - (my - view.oy) * s / view.scale; view.scale = s; dirty = true;
}, { passive: false });
function hitRoom(cx, cy) {
  const rect = wrap.getBoundingClientRect();
  const [x, y] = toWorld(cx - rect.left, cy - rect.top);
  return roomAt(x, y);
}
function onTap(g) {
  if (REPLAY.on && !editMode) { if (g.bid || hitRoom(g.sx, g.sy)) toast('Rückblick läuft – Steuern ist pausiert'); return; }
  if (editMode) {
    if (g.bid) { editDevice(g.bid); return; }
    if (placing) {
      const rect = wrap.getBoundingClientRect(), d = BY[placing];
      const [x, y] = toWorld(g.sx - rect.left, g.sy - rect.top);
      const rm = roomAt(x, y);
      if (!rm) { toast('Bitte innerhalb der Wohnung tippen'); return; }
      S.devices[d.id] = Object.assign(S.devices[d.id] || {}, { x: +x.toFixed(2), y: +y.toFixed(2) });
      d.x = x; d.y = y; saveSettings();
      placing = null; editBanner(); refresh(); roomHint(d);
    }
    return;
  }
  if (g.bid) {
    const d = BY[g.bid];
    if (d.type === 'camera') { camPop(camPopId === d.id ? null : d.id); return; }
    if (['light', 'switch', 'plug', 'cover', 'speaker'].includes(d.type) && !d.st.sync) toggleDev(d); else openDevice(d);
    return;
  }
  if (camPopId) { camPop(null); return; }
  const rm = hitRoom(g.sx, g.sy);
  if (rm) { if (PV.room !== rm.id) zoomRoom(rm.id); }
  else if (PV.room) overview();
}
$('#rotL').innerHTML = ic('rotL'); $('#rotR').innerHTML = ic('rotR'); $('#recenter').innerHTML = ic('center'); $('#editBtn').innerHTML = ic('pencil');
$('#rotL').onclick = () => { view.rot = (view.rot + 3) % 4; fitView(); PV.last = Date.now(); };
$('#rotR').onclick = () => { view.rot = (view.rot + 1) % 4; fitView(); PV.last = Date.now(); };
$('#recenter').onclick = () => overview();
$('#editBtn').onclick = () => editMode ? stopEdit() : startEdit();
$('#themeBtn').innerHTML = ic('palette');
$('#themeBtn').onclick = () => openThemePicker();
const THEME_OPTS = [['modern', 'Schlicht & modern', 'Hell und klar, folgt dem Sonnenstand'], ['steam', 'Steampunk', 'Kupfer, Messing, Rost und Gaslicht'], ['cyber', 'Cyberpunk', 'Leuchtreklame, Signalgelb, nasser Asphalt'], ['matrix', 'Matrix', 'Grüner Code auf Schwarz, Drahtgitter']];
const THEME_MODES = [['auto', 'Nach Sonnenstand (Anthrazit)'], ['autoBlue', 'Nach Sonnenstand (Blau)'], ['light', 'Immer hell'], ['dark', 'Immer dunkel (Anthrazit)'], ['darkBlue', 'Immer dunkel (Blau)']];
function openThemePicker() {
  openSheet(shead('palette', 'Design', 'Gilt für die ganze App') + `<div class="themes">${THEME_OPTS.map(([k, n, dsc]) =>
    `<button class="themecard tc-${k} ${S.style === k ? 'on' : ''}" data-th="${k}"><span class="tprev"><i></i><i></i><i></i></span><b>${n}</b><span>${dsc}</span></button>`).join('')}</div>
    <div class="tmodes ${S.style === 'modern' ? '' : 'hidden'}"><div class="sub">Darstellung (Schlicht &amp; modern)</div><div class="chips">${THEME_MODES.map(([k, n]) => `<button class="chip ${(S.themeMode || 'auto') === k ? 'on' : ''}" data-tm="${k}">${n}</button>`).join('')}</div></div>`,
  r => {
    r.querySelectorAll('[data-th]').forEach(b => b.onclick = () => {
      S.style = b.dataset.th; saveSettings(); applyTheme(true);
      r.querySelectorAll('[data-th]').forEach(x => x.classList.toggle('on', x === b));
      r.querySelector('.tmodes').classList.toggle('hidden', S.style !== 'modern');
    });
    r.querySelectorAll('[data-tm]').forEach(b => b.onclick = () => {
      S.themeMode = b.dataset.tm; saveSettings(); applyTheme();
      r.querySelectorAll('[data-tm]').forEach(x => x.classList.toggle('on', x === b));
    });
  });
}

/* ---------- Tages-Rückblick ---------- */
const HIST_LS = 'wohnwerk.hist.v1', HKEYS = ['on', 'bri', 'color', 'fx', 'pos', 'target', 'playing', 'vol', 'app', 'mode', 'motion', 'occ', 'open', 'w', 'state'];
let HIST = []; try { HIST = JSON.parse(localStorage.getItem(HIST_LS) || '[]'); } catch (e) { HIST = []; }
let histSaveT = 0;
function histRec(id, patch) {
  if (REPLAY.on) return;
  const p = {}; let n = 0; for (const k of HKEYS) if (k in patch) { p[k] = patch[k]; n++; } if (!n) return;
  HIST.push({ t: Date.now(), id, p });
  if (Date.now() - histSaveT > 15000) { histSaveT = Date.now(); const cut = Date.now() - 2 * 86400000; HIST = HIST.filter(e => e.t > cut).slice(-4000); try { localStorage.setItem(HIST_LS, JSON.stringify(HIST)); } catch (e) {} }
}
let DEMO_C = null;
function demoDay() { // erfundener Tagesablauf für die Demo: gestern und heute, nur bis jetzt
  const key = new Date().toDateString() + Math.floor(Date.now() / 60000); if (DEMO_C && DEMO_C.k === key) return DEMO_C.v;
  const out = [];
  for (const back of [1, 0]) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); d0.setDate(d0.getDate() - back); const T = (h, m) => d0.getTime() + (h * 60 + m) * 60000;
  const ev = [[6, 40, 's_bad', { on: true }], [6, 41, 'm_bad', { motion: true }], [6, 42, 'm_bad', { motion: false }], [6, 45, 'sp_bad', { playing: true }], [6, 50, 'g_ess', { on: true, bri: 80 }],
    [6, 55, 'm_diele', { motion: true }], [6, 56, 'm_diele', { motion: false }], [7, 15, 's_bad', { on: false }], [7, 16, 'sp_bad', { playing: false }], [7, 20, 'c_wz', { pos: 100 }], [7, 25, 'c_kind', { pos: 100 }],
    [7, 35, 'p_kaffee', { w: 1250 }], [7, 37, 'p_kaffee', { w: 3 }], [7, 50, 'g_ess', { on: false }], [8, 5, 'm_diele', { motion: true }], [8, 6, 'm_diele', { motion: false }], [8, 10, 'k_tuer', { open: true }], [8, 11, 'k_tuer', { open: false }],
    [8, 30, 'c_sz', { pos: 100 }], [9, 0, 'p_wm', { w: 1950 }], [9, 12, 'p_wm', { w: 260 }], [10, 15, 'p_wm', { w: 2 }], [12, 30, 'k_terr', { open: true }], [12, 50, 'k_terr', { open: false }], [13, 0, 'pr_hwr', { occ: true }], [13, 6, 'pr_hwr', { occ: false }],
    [16, 40, 'k_tuer', { open: true }], [16, 41, 'k_tuer', { open: false }], [16, 42, 'm_diele', { motion: true }], [16, 43, 'm_diele', { motion: false }], [16, 50, 'l_steh', { on: true, bri: 60 }], [17, 30, 'sp_kind', { playing: true }], [18, 20, 'sp_kind', { playing: false }],
    [18, 30, 's_kueche', { on: true }], [19, 10, 's_kueche', { on: false }], [19, 15, 'p_spuel', { w: 1950 }], [19, 30, 'p_spuel', { w: 50 }], [20, 0, 'tv_wz', { on: true, app: 'Netflix' }], [20, 0, 'sp_wz', { playing: true }], [20, 2, 'l_wz', { on: true, bri: 30 }],
    [20, 5, 'c_wz', { pos: 0 }], [20, 10, 'c_kind', { pos: 0 }], [20, 20, 'p_spuel', { w: 1800 }], [20, 45, 'p_spuel', { w: 1 }], [21, 0, 'c_sz', { pos: 0 }], [22, 40, 'tv_wz', { on: false, app: '' }], [22, 40, 'sp_wz', { playing: false }],
    [22, 42, 'l_wz', { on: false }], [22, 43, 'l_steh', { on: false }], [22, 45, 'l_sz', { on: true, bri: 40 }], [23, 5, 'l_sz', { on: false }], [23, 6, 'l_nacht', { on: true, bri: 20 }], [23, 20, 'l_nacht', { on: false }]];
  for (const [h, m, id, p] of ev) for (const i of BY[id]?.type === 'group' ? BY[id].members : [id]) if (BY[i] && T(h, m) <= Date.now()) out.push({ t: T(h, m), id: i, p });
  }
  DEMO_C = { k: key, v: out }; return out;
}
const repStart = () => Date.now() - 24 * 3600000;
const repEvents = () => [...demoDay(), ...HIST.filter(e => e.t >= Date.now() - 48 * 3600000)];
function stateAt(t) {
  const st = {};
  for (const d of DEV) {
    const def = DEVICES.find(x => x.id === d.id) || d;
    const b = deep(def.st || d.st || {});
    if ('on' in b && d.type !== 'plug') b.on = false; if ('playing' in b) b.playing = false; if ('motion' in b) b.motion = false; if ('occ' in b) b.occ = false; if ('open' in b) b.open = false;
    if (d.type === 'cover') { b.pos = 0; b.target = 0; } if (d.type === 'plug') b.w = d.watt ? 0 : 1; if (d.type === 'tv') { b.on = false; b.app = ''; }
    if (d.type === 'speaker') b.group = d._live?.group ?? null;
    st[d.id] = b;
  }
  const evs = repEvents().filter(e => e.t <= t).sort((a, b) => a.t - b.t);
  for (const e of evs) if (st[e.id]) { Object.assign(st[e.id], e.p); if (e.p.pos != null) st[e.id].target = e.p.pos; }
  for (const d of DEV) if (d.type === 'solar') Object.assign(st[d.id], { pv: Math.round(pvAt(new Date(t))), out: 200, soc: d._live?.soc ?? 46 });
  return st;
}
function replayApply() {
  const st = stateAt(REPLAY.t);
  for (const d of DEV) d.st = Object.assign(d.st && d.st._rp ? d.st : { _rp: true }, st[d.id]);
  updateScene(); sim.cons = consumption(); dirty = true; refresh(); replayBar();
}
function startReplay() {
  if (REPLAY.on) return;
  if (PV.room) { PV.room = null; roomBar(); animateView(fitTarget()); }
  if (editMode) stopEdit();
  camPop(null);
  for (const d of DEV) d._live = d.st;
  REPLAY.on = true; REPLAY.t = Date.now() - 3 * 3600000; REPLAY.play = false;
  for (const d of DEV) d.st = { _rp: true };
  replayApply(); replayUi();
}
function stopReplay() {
  if (!REPLAY.on) return;
  REPLAY.on = false; REPLAY.play = false;
  for (const d of DEV) if (d._live) { d.st = d._live; delete d._live; }
  updateScene(); sim.cons = consumption(); dirty = true; refresh(); replayUi();
}
setInterval(() => {
  if (!REPLAY.on || !REPLAY.play) return;
  PV.last = Date.now();
  REPLAY.t = Math.min(Date.now(), REPLAY.t + 60000 * 2.5 * REPLAY.speed);
  if (REPLAY.t >= Date.now()) REPLAY.play = false;
  replayApply();
}, 100);
function replayUi() {
  let b = $('#repBtn');
  if (!b) { b = document.createElement('button'); b.className = 'round'; b.id = 'repBtn'; b.setAttribute('aria-label', 'Tages-Rückblick'); ($('#layBtn') || $('#devBtn')).after(b); b.onclick = () => REPLAY.on ? stopReplay() : startReplay(); }
  b.innerHTML = ic('history'); b.classList.toggle('active', REPLAY.on);
  wrap.classList.toggle('replaying', REPLAY.on);
  let bar = $('#repBar');
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'repBar'; bar.className = 'roombar repbar hidden'; wrap.appendChild(bar);
    bar.innerHTML = `<div class="rb-top"><b class="rp-t" id="rpT"></b><span class="sub" id="rpS"></span><button class="rp-x" id="rpX" aria-label="Rückblick beenden">${ic('x')}</button></div>
      <input type="range" id="rpR" min="0" max="1000" value="0"><div class="rp-ticks" id="rpK"></div>
      <div class="rb-act"><button id="rpP"></button><button id="rpSp"></button><button id="rpNow">${ic('clock')}Jetzt</button></div>`;
    $('#rpX', bar).onclick = () => stopReplay();
    const r = $('#rpR', bar);
    r.oninput = () => { REPLAY.play = false; PV.last = Date.now(); REPLAY.t = repStart() + 24 * 3600000 * r.value / 1000; replayApply(); };
    $('#rpP', bar).onclick = () => { if (REPLAY.t >= Date.now() - 60000) REPLAY.t = repStart(); REPLAY.play = !REPLAY.play; PV.last = Date.now(); replayBar(); };
    $('#rpSp', bar).onclick = () => { REPLAY.speed = REPLAY.speed === 1 ? 3 : REPLAY.speed === 3 ? 0.4 : 1; replayBar(); };
    $('#rpNow', bar).onclick = () => stopReplay();
  }
  bar.classList.toggle('hidden', !REPLAY.on);
  if (REPLAY.on) replayBar();
}
function replayBar() {
  const bar = $('#repBar'); if (!bar || !REPLAY.on) return;
  const st0 = repStart(), span = 24 * 3600000, k = (REPLAY.t - st0) / span;
  const r = $('#rpR', bar); if (document.activeElement !== r) r.value = Math.round(k * 1000); r.style.setProperty('--p', k * 100 + '%');
  const rt = new Date(REPLAY.t); $('#rpT', bar).textContent = (rt.toDateString() === new Date().toDateString() ? 'Heute ' : 'Gestern ') + hhmm(rt);
  const evs = repEvents().filter(e => e.t <= REPLAY.t && e.t > REPLAY.t - 20 * 60000).sort((a, b) => b.t - a.t);
  const e = evs[0]; $('#rpS', bar).textContent = e ? `${hhmm(new Date(e.t))} ${BY[e.id].name}${e.p.on === true || e.p.playing === true || e.p.open === true || e.p.motion === true ? ' an' : e.p.on === false || e.p.playing === false || e.p.open === false ? ' aus' : ''}` : 'Rückblick · Steuern pausiert';
  $('#rpP', bar).innerHTML = ic(REPLAY.play ? 'pause' : 'play') + (REPLAY.play ? 'Pause' : 'Abspielen');
  $('#rpSp', bar).textContent = REPLAY.speed === 1 ? 'Tempo 1×' : REPLAY.speed === 3 ? 'Tempo 3×' : 'Tempo ½×';
  const K = $('#rpK', bar), kk = Math.floor(Date.now() / 300000); if (K._d !== kk) { K._d = kk; K.innerHTML = repEvents().filter(e => e.t >= st0).sort((a, b) => a.t - b.t).filter((e, i, a) => i === 0 || Math.abs(e.t - a[i - 1].t) > 600000).map(e => `<i style="left:${(e.t - st0) / span * 100}%"></i>`).join(''); }
}

/* ---------- Türen & Fenster mit Kontakt ---------- */
const doorName = i => { const d = FLOOR.doors[i]; if (!d) return 'Tür'; const mx = (d.a[0] + d.b[0]) / 2, my = (d.a[1] + d.b[1]) / 2, h = d.a[1] === d.b[1]; const r1 = roomAt(mx + (h ? 0 : -0.3), my + (h ? -0.3 : 0)), r2 = roomAt(mx + (h ? 0 : 0.3), my + (h ? 0.3 : 0)); return d.main ? 'Wohnungstür' : `Tür ${r1?.name || ''} – ${r2?.name || ''}`; };
const OPEN = {};
function drawLeaf(a, ux, uy, len, thick, z1, z2, col, alpha) {
  const vx = -uy * thick, vy = ux * thick, P = [[a[0], a[1]], [a[0] + ux * len, a[1] + uy * len], [a[0] + ux * len + vx, a[1] + uy * len + vy], [a[0] + vx, a[1] + vy]];
  const faces = [];
  for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4], [X1, Y1] = rot(...p), [X2, Y2] = rot(...q); faces.push({ d: (X1 + X2 + Y1 + Y2) / 2, pts: [projR(X1, Y1, z1), projR(X2, Y2, z1), projR(X2, Y2, z2), projR(X1, Y1, z2)], f: 0.75 + 0.1 * i }); }
  faces.sort((x, y) => x.d - y.d);
  ctx.save(); ctx.globalAlpha = alpha;
  for (const f of faces) poly(f.pts, rgb(shade(col, f.f, a[0], a[1], zoneAt(a[0] + ux * 0.3, a[1] + uy * 0.3), [])));
  poly(P.map(p => proj(p[0], p[1], z2)), rgb(shade(col, 1.05, a[0], a[1], null, [])));
  ctx.restore();
}
function drawContacts(tn) {
  let anim = false;
  for (const d of DEV) if (d.type === 'contact' && !d.hidden && (d.door != null || d.window)) {
    const want = d.st.open ? 1 : 0, cur = OPEN[d.id] ?? want, nx = cur + (want - cur) * 0.18;
    OPEN[d.id] = Math.abs(nx - want) < 0.01 ? want : nx; if (OPEN[d.id] !== want) anim = true;
    const k = OPEN[d.id];
    let a, b, door = d.door != null, w = null;
    if (door) { const dd = FLOOR.doors[d.door]; if (!dd) continue; a = dd.a; b = dd.b; }
    else { w = FLOOR.walls.find(x => x.id === d.window); if (!w) continue; a = w.a; b = w.b; if (k <= 0.001) continue; if (w.kind === 'glassdoor') { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; b = [a[0] + ux * Math.min(0.9, L), a[1] + uy * Math.min(0.9, L)]; } else { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; b = [a[0] + ux * Math.min(0.6, L), a[1] + uy * Math.min(0.6, L)]; } }
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    // in welchen Raum schwenkt sie? zu dem Raum, dem der Kontakt zugeordnet ist
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nA = [-uy, ux], side = (roomAt(mx + nA[0] * 0.4, my + nA[1] * 0.4)?.id === d.room) ? 1 : -1;
    const ang = (door ? 78 : 42) * Math.PI / 180 * k * side, ca = Math.cos(ang), sa = Math.sin(ang), rx = ux * ca - uy * sa, ry = ux * sa + uy * ca;
    const dimC = c => FOCUS && d.room !== FOCUS ? mixC(c, dimTo(), 0.55) : c;
    if (door) drawLeaf(a, rx, ry, L * 0.96, 0.05, 0, WALL_H * 0.92, dimC(S.style === 'cyber' ? [40, 44, 58] : [181, 154, 120]), 1);
    else drawLeaf(a, rx, ry, L, 0.04, w.kind === 'glassdoor' ? 0.02 : 0.58, WALL_H * 0.97, dimC(T.glass(1 - SCENE.day)), FOCUS && d.room !== FOCUS ? 0.35 : 0.6);
  }
  return anim;
}

/* ---------- Kamera-Vorschau im Grundriss ---------- */
let camPopId = null;
function camPop(id) {
  camPopId = id; let el = $('#camPop');
  if (!el) { el = document.createElement('div'); el.id = 'camPop'; el.className = 'campop hidden'; overlay.appendChild(el); }
  if (!id) { el.classList.add('hidden'); return; }
  const d = BY[id];
  el.innerHTML = `<div class="cp-h"><b>${esc(d.name)}</b><span class="cp-live">● ${d.st.online ? 'Live · Demo' : 'Offline'}</span><button class="cp-x" aria-label="Schließen">${ic('x')}</button></div>
    <div class="cp-img ${d.st.online ? '' : 'off'}"><i class="cp-scan"></i><span class="cp-ts" id="cpTs"></span><em>${d.st.online ? 'Kamerabild kommt mit Home Assistant' : 'Kamera offline'}</em></div>
    <div class="cp-f"><span>${d.st.last ? 'Letztes Ereignis ' + hhmm(d.st.last) : 'Keine Ereignisse'}</span><button class="cp-d">Details</button></div>`;
  el.classList.remove('hidden');
  $('.cp-x', el).onclick = e => { e.stopPropagation(); camPop(null); };
  $('.cp-d', el).onclick = e => { e.stopPropagation(); camPop(null); openDevice(d); };
  el.onpointerdown = e => e.stopPropagation();
  dirty = true;
}
function camPopPos(d, x, y, bs) {
  const el = $('#camPop'); if (!el || el.classList.contains('hidden')) return;
  const w = 220, left = clamp(x - w / 2, 8, W - w - 8), top = y - bs - 170 < 8 ? y + bs * 0.7 : y - bs - 160;
  el.style.transform = `translate(${left}px,${top}px)`;
  const ts = $('#cpTs', el); if (ts) ts.textContent = new Date().toLocaleTimeString('de-DE');
}

/* ---------- Lampen dimmen / Rollos fahren durch Ziehen am Knopf ---------- */
function adjVal(g, dy) { return clamp(Math.round(g.adj.v0 - dy * 0.6), 0, 100); }
function adjBubble(d, txt) {
  let el = $('#adjBub'); if (!el) { el = document.createElement('div'); el.id = 'adjBub'; el.className = 'adjbub'; overlay.appendChild(el); }
  if (!d) { el.style.display = 'none'; return; }
  const [x, y] = proj(d.x, d.y, badgeZ(d)); el.style.display = 'block'; el.textContent = txt;
  el.style.transform = `translate(${x}px,${y - 46}px) translate(-50%,-100%)`;
}
function adjustDrag(g, dy) {
  const d = BY[g.adj.id], v = adjVal(g, dy); g.adj.v = v; PV.last = Date.now();
  if (d.type === 'light' || d.type === 'group') { if (v <= 0) setDev(d.id, { on: false }, true); else setDev(d.id, { on: true, bri: Math.max(1, v) }, true); adjBubble(d, v <= 0 ? 'Aus' : v + ' %'); }
  else { d.st.target = v; d.st.pos = v; refresh(); adjBubble(d, v >= 100 ? 'Offen' : v <= 0 ? 'Zu' : v + ' % offen'); }
}
function adjustEnd(g) {
  const d = BY[g.adj.id], v = g.adj.v ?? g.adj.v0; adjBubble(null);
  if (d.type === 'light' || d.type === 'group') { if (d.type === 'light') d.st.on = !d.st.on; setDev(d.id, v <= 0 ? { on: false } : { on: true, bri: Math.max(1, v) }); }
  else { d.st.target = -1; setDev(d.id, { pos: v }); }
}

/* ---------- Ebenen: Temperatur, Luftfeuchte, Strom, Licht ---------- */
const LAYERS = [['', 'Normal', 'grid'], ['temp', 'Temperatur', 'thermo'], ['hum', 'Luftfeuchte', 'drop'], ['power', 'Strom', 'bolt'], ['light', 'Licht', 'bulb']];
const lerpStops = (stops, v) => { if (v <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) { const [a, ca] = stops[i - 1], [b, cb] = stops[i]; return mixC(ca, cb, (v - a) / (b - a)); } return stops[stops.length - 1][1]; };
const LSTOP = {
  temp: [[16, [60, 120, 255]], [19, [60, 200, 230]], [21.5, [60, 200, 110]], [24, [250, 200, 40]], [27, [240, 70, 50]]],
  hum: [[30, [240, 150, 40]], [40, [150, 210, 90]], [55, [60, 200, 120]], [65, [60, 160, 240]], [75, [120, 80, 230]]],
  power: [[0, [70, 190, 120]], [100, [170, 210, 70]], [400, [250, 190, 40]], [1200, [240, 70, 50]]],
};
function roomPower(rid) { let w = 0; for (const d of DEV) if (!d.hidden && devRoom(d) === rid) { if (d.type === 'plug' || d.type === 'meter') w += d.st.on === false ? 0 : (d.st.w || 0); if (d.type === 'light' && d.st.on) w += 1 + 8.5 * d.st.bri / 100; if (d.type === 'switch' && d.st.on) w += d.watt || 15; if (d.type === 'tv' && d.st.on) w += 3; } return w; }
function layerVal(rid) {
  const L0 = PV.layer, rm = ROOMS[rid]; if (!rm || rm.outdoor) return null;
  if (L0 === 'temp') { const c = roomClimate(rid); return c.t == null ? null : { v: c.t, txt: fmt1(c.t) + '°' }; }
  if (L0 === 'hum') { const c = roomClimate(rid); return c.h == null ? null : { v: c.h, txt: c.h + ' %' }; }
  if (L0 === 'power') { const w = roomPower(rid); return { v: w, txt: fmtW(w) }; }
  if (L0 === 'light') { const ls = DEV.filter(d => (d.type === 'light' || d.type === 'switch') && !d.hidden && devRoom(d) === rid), on = ls.filter(d => d.st.on); return ls.length ? { v: on.length / ls.length, txt: on.length ? on.length + ' an' : 'aus', on: on.length } : null; }
  return null;
}
function drawLayer() {
  if (!PV.layer) return;
  for (const rm of FLOOR.rooms) {
    const v = layerVal(rm.id); if (!v) continue;
    if (PV.layer === 'light') { if (v.on) roomFill(rm, '#ffd25a', 0.2 + 0.35 * v.v); else roomFill(rm, '#10141c', 0.35); continue; }
    roomFill(rm, rgb(lerpStops(LSTOP[PV.layer], v.v)), 0.5);
  }
}
function drawLayerLabels() {
  if (!PV.layer) return;
  for (const rm of FLOOR.rooms) {
    if (FOCUS && rm.id !== FOCUS) continue;
    const v = layerVal(rm.id); if (!v) continue;
    const q = rm.rects.reduce((a, b) => (b[2] - b[0]) * (b[3] - b[1]) > (a[2] - a[0]) * (a[3] - a[1]) ? b : a), p = proj((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 0.05);
    pill(p[0], p[1], `${rm.name} · ${v.txt}`, 'rgba(15,20,30,.78)', '#fff');
  }
}
function layerUi() {
  let b = $('#layBtn');
  if (!b) { b = document.createElement('button'); b.className = 'round'; b.id = 'layBtn'; b.setAttribute('aria-label', 'Ebenen'); $('#devBtn').after(b); b.onclick = () => openLayers(); }
  b.innerHTML = ic('layers'); b.classList.toggle('active', !!PV.layer);
  let lg = $('#layLegend');
  if (!lg) { lg = document.createElement('div'); lg.id = 'layLegend'; lg.className = 'laylegend hidden'; wrap.appendChild(lg); lg.onclick = () => openLayers(); }
  lg.classList.toggle('hidden', !PV.layer);
  if (!PV.layer) return;
  const n = LAYERS.find(x => x[0] === PV.layer);
  if (PV.layer === 'light') lg.innerHTML = `<b>${ic(n[2])}${n[1]}</b><span class="lgl"><i style="background:#ffd25a"></i>an <i style="background:#2a2f3a"></i>aus</span>`;
  else { const st = LSTOP[PV.layer], unit = PV.layer === 'temp' ? '°' : PV.layer === 'hum' ? ' %' : ' W'; lg.innerHTML = `<b>${ic(n[2])}${n[1]}</b><div class="lgbar" style="background:linear-gradient(90deg,${st.map(x => rgb(x[1])).join(',')})"></div><span class="lgr"><em>${st[0][0]}${unit}</em><em>${st[st.length - 1][0]}${unit}</em></span>`; }
}
function openLayers() {
  openSheet(shead('layers', 'Ebenen', 'Grundriss einfärben') + `<div class="themes">${LAYERS.map(([k, n, i]) => `<button class="themecard ${PV.layer === k ? 'on' : ''}" data-ly="${k}"><span class="lyic">${ic(i)}</span><b>${n}</b><span>${{ '': 'Normale Ansicht', temp: 'Blau = kalt, Rot = warm', hum: 'Orange = trocken, Blau = feucht', power: 'Verbrauch je Raum jetzt', light: 'Wo brennt Licht?' }[k]}</span></button>`).join('')}</div>`,
    r => r.querySelectorAll('[data-ly]').forEach(b => b.onclick = () => { PV.layer = b.dataset.ly; PV.last = Date.now(); layerUi(); dirty = true; closeSheet(); }));
}

/* ---------- Grundriss: Ansicht, Raum-Zoom, Raumleiste ---------- */
const devRoom = d => roomAt(d.x, d.y)?.id || d.room;
const badgeVis = d => editMode || PV.show || (!!PV.room && devRoom(d) === PV.room);
const ROOM_ORDER = () => FLOOR.rooms.map(r => r.id);
const easeIO = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
function animateView(to, ms = 420) { PV.anim = { from: { scale: view.scale, ox: view.ox, oy: view.oy }, to, t0: performance.now(), ms }; dirty = true; }
function stepViewAnim(t) {
  const A = PV.anim, k = clamp((t - A.t0) / A.ms, 0, 1), e = easeIO(k);
  // Maßstab logarithmisch, Versatz so, dass der Bildmittelpunkt sauber mitwandert
  const s = Math.exp(lerp(Math.log(A.from.scale), Math.log(A.to.scale), e));
  const f = (A.from.scale === A.to.scale) ? e : (s - A.from.scale) / (A.to.scale - A.from.scale);
  view.scale = s; view.ox = lerp(A.from.ox, A.to.ox, f); view.oy = lerp(A.from.oy, A.to.oy, f);
  dirty = true; if (k >= 1) PV.anim = null;
}
function zoomRoom(rid) {
  if (!ROOMS[rid]) return;
  if (REPLAY.on) return;
  camPop(null);
  PV.room = rid; PV.selT = performance.now(); PV.last = Date.now(); resetGestures();
  roomBar(); animateView(roomTarget(rid)); refresh();
}
function overview(anim = true) {
  PV.room = null; PV.show = false; PV.layer = ''; PV.last = Date.now(); if (REPLAY.on) stopReplay(); layerUi();
  if (anim && W) animateView(fitTarget()); else fitView();
  roomBar(); devBtn(); refresh();
}
function stepRoom(dir) {
  const ids = ROOM_ORDER(), i = ids.indexOf(PV.room);
  zoomRoom(ids[(i + dir + ids.length) % ids.length]);
}
function devBtn() {
  let b = $('#devBtn');
  if (!b) { b = document.createElement('button'); b.className = 'round'; b.id = 'devBtn'; b.setAttribute('aria-label', 'Geräte zeigen'); $('.planctl').prepend(b); b.onclick = () => { PV.show = !PV.show; PV.last = Date.now(); devBtn(); refresh(); }; }
  b.innerHTML = ic(PV.show ? 'eyeOff' : 'eye'); b.classList.toggle('active', PV.show);
}
function roomBar() {
  let el = $('#roomBar');
  if (!el) { el = document.createElement('div'); el.id = 'roomBar'; el.className = 'roombar hidden'; wrap.appendChild(el); }
  wrap.classList.toggle('roommode', !!PV.room && !editMode);
  if (!PV.room || editMode) { el.classList.add('hidden'); return; }
  const rm = ROOMS[PV.room], devs = DEV.filter(d => !d.hidden && devRoom(d) === rm.id);
  const lights = devs.filter(d => d.type === 'light' || d.type === 'switch'), covers = devs.filter(d => d.type === 'cover');
  el.classList.remove('hidden');
  el.innerHTML = `<div class="rb-top"><button class="rb-back" id="rbBack">${ic('chevL')}Wohnung</button>
      <div class="rb-nav"><button id="rbPrev" aria-label="Vorheriger Raum">${ic('chevL')}</button><b>${esc(rm.name)}</b><button id="rbNext" aria-label="Nächster Raum">${ic('chev')}</button></div></div>
    <div class="rb-info" id="rbInfo"></div>
    ${lights.length || covers.length ? `<div class="rb-act">${lights.length ? `<button id="rbOff">${ic('bulb')}Licht aus</button>` : ''}${covers.length ? `<button id="rbCov">${ic('blinds')}Rollos zu</button>` : ''}<button id="rbMore">${ic('list')}Details</button></div>` : `<div class="rb-act"><button id="rbMore">${ic('list')}Details</button></div>`}`;
  $('#rbBack', el).onclick = () => overview();
  $('#rbPrev', el).onclick = () => stepRoom(-1);
  $('#rbNext', el).onclick = () => stepRoom(1);
  $('#rbMore', el).onclick = () => openRoom(rm.id);
  if ($('#rbOff', el)) $('#rbOff', el).onclick = () => { lights.forEach(d => d.st.on && setDev(d.id, { on: false })); PV.last = Date.now(); };
  if ($('#rbCov', el)) $('#rbCov', el).onclick = () => { covers.forEach(d => setDev(d.id, { pos: 0 })); PV.last = Date.now(); };
  el.onpointerdown = () => { PV.last = Date.now(); };
  let sx = null;
  el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) stepRoom(dx < 0 ? 1 : -1); }, { passive: true });
  updateRoomBar();
}
function updateRoomBar() {
  const el = $('#rbInfo'); if (!el || !PV.room) return;
  const rm = ROOMS[PV.room], c = rm.outdoor ? { t: null, h: null } : roomClimate(rm.id);
  const devs = DEV.filter(d => !d.hidden && devRoom(d) === rm.id);
  const lon = devs.filter(d => (d.type === 'light' || d.type === 'switch') && d.st.on).length, nl = devs.filter(d => d.type === 'light' || d.type === 'switch').length;
  const parts = [];
  if (c.t != null) parts.push(`${ic('thermo')}${fmt1(c.t)} °C`);
  if (c.h != null) parts.push(`${ic('drop')}${c.h} %`);
  if (nl) parts.push(`${ic('bulb')}${lon ? lon + ' an' : 'aus'}`);
  const sp = devs.find(d => d.type === 'speaker' && d.st.playing); if (sp) parts.push(`${ic('speaker')}spielt`);
  const a = !rm.outdoor && HUM[rm.id] != null ? airAdvice(rm.id) : null; if (a && a.lvl >= 2) parts.push(`<em>${esc(a.txt)}</em>`);
  const h = parts.map(p => `<span>${p}</span>`).join('') || '<span>Keine Messwerte</span>';
  if (el._h !== h) { el.innerHTML = h; el._h = h; }
}
setInterval(() => { // nach … Sekunden ohne Bedienung zurück zur Gesamtansicht
  const lim = +S.planIdle || 0;
  if (!lim || editMode || curTab !== 'v-plan' || (!PV.room && !PV.show && !PV.layer && !REPLAY.on)) return;
  if ($('#sheet').classList.contains('on') || G) { PV.last = Date.now(); return; }
  if (Date.now() - PV.last > lim * 1000) overview();
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && (PV.room || PV.show || PV.layer || REPLAY.on) && !editMode) overview(false); });

/* ---------- Fernseher als 3D-Objekt ---------- */
const TV_SIZES = [43, 45, 50, 55, 65, 75];
const TV_K = 0.55; // Höhen im Schnittmodell gestaucht (Wände sind 1,1 hoch)
const APP_COL = { 'Netflix': [229, 9, 20], 'YouTube': [255, 40, 60], 'Prime Video': [0, 168, 225], 'Disney+': [30, 70, 210], 'ARD Mediathek': [30, 95, 180], 'ZDFmediathek': [250, 125, 25], 'Joyn': [230, 0, 126], 'Spotify': [29, 185, 84] };
const FACE_N = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
const tvFace = d => FACE_N[d.face] ? d.face : 'S';
// Möbel, auf die ein Fernseher passt: Sideboard, Kommode … (keine Betten, Sofas, Schränke)
const tvCarrier = q => q[4] >= 0.3 && q[4] <= 0.9 && Math.min(q[2] - q[0], q[3] - q[1]) <= 0.75 && Math.max(q[2] - q[0], q[3] - q[1]) >= 0.6;
const tvUnder = d => FLOOR.furniture.find(q => tvCarrier(q) && d.x >= q[0] - 0.02 && d.x <= q[2] + 0.02 && d.y >= q[1] - 0.02 && d.y <= q[3] + 0.02);
const rDist = (q, x, y) => Math.hypot(Math.max(q[0] - x, 0, x - q[2]), Math.max(q[1] - y, 0, y - q[3]));
const rOver = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
function tvGeom(d) {
  const inch = d.tvSize || 55, w = inch * 0.0254 * 0.872, h = inch * 0.0254 * 0.49 * TV_K, dep = 0.07;
  const und = d.mount !== 'wall' ? tvUnder(d) : null;
  const base = und ? und[4] : d.mount === 'hsb' ? 0.75 : d.mount === 'wall' ? 0.62 : 0.5, f = tvFace(d), ns = f === 'N' || f === 'S';
  const zone = zoneAt(d.x, d.y), r = ns ? [d.x - w / 2, d.y - dep / 2, d.x + w / 2, d.y + dep / 2] : [d.x - dep / 2, d.y - w / 2, d.x + dep / 2, d.y + w / 2];
  const lift = d.mount === 'wall' ? 0 : 0.035;
  const tv = { r, z1: base + lift, z2: base + lift + h, col: [22, 24, 28], zone, tvw: w };
  const stand = lift ? { r: ns ? [d.x - 0.16, d.y - 0.09, d.x + 0.16, d.y + 0.09] : [d.x - 0.09, d.y - 0.16, d.x + 0.09, d.y + 0.16], z1: base, z2: base + lift, col: [40, 43, 50], zone } : null;
  let sb = null;
  if (d.mount !== 'wall' && !und) {
    const sw = w + 0.3, sd = 0.42, n = FACE_N[f], cx = d.x + n[0] * 0.04, cy = d.y + n[1] * 0.04;
    sb = { r: ns ? [cx - sw / 2, cy - sd / 2, cx + sw / 2, cy + sd / 2] : [cx - sd / 2, cy - sw / 2, cx + sd / 2, cy + sw / 2], z1: 0, z2: base, col: hex('#cfc6b8'), zone, furn: true };
  }
  return { tv, sb, stand, f, und };
}
function tvClamp(d, rid) { // einrasten auf Möbeln, nichts ragt in Wände oder feste Möbel
  const rm = ROOMS[rid || d.room] || roomAt(d.x, d.y);
  const inRoom = q => !rm || rm.rects.some(r => (q[0] + q[2]) / 2 >= r[0] && (q[0] + q[2]) / 2 <= r[2] && (q[1] + q[3]) / 2 >= r[1] && (q[1] + q[3]) / 2 <= r[3]);
  const fit = (lo, hi, a, b) => (b - a > hi - lo) ? (lo + hi) / 2 - (a + b) / 2 : a < lo ? lo - a : b > hi ? hi - b : 0;
  const box = rs => [Math.min(...rs.map(r => r[0])), Math.min(...rs.map(r => r[1])), Math.max(...rs.map(r => r[2])), Math.max(...rs.map(r => r[3]))];
  // 1) festes Möbel in der Nähe → darauf einrasten (Fuß bleibt auf der Fläche)
  if (d.mount !== 'wall') {
    const near = FLOOR.furniture.filter(q => tvCarrier(q) && inRoom(q)).map(q => [q, rDist(q, d.x, d.y)]).filter(x => x[1] <= 0.6).sort((a, b) => a[1] - b[1])[0];
    if (near) { const q = near[0]; d.x = clamp(d.x, q[0] + 0.1, q[2] - 0.1); d.y = clamp(d.y, q[1] + 0.1, q[3] - 0.1); return; }
  }
  // 2) sonst: Fernseher + mitgezeichnetes Sideboard im Raum halten
  const lim = (() => { const dist = q => rDist(q, d.x, d.y); const q = rm ? [...rm.rects].sort((a, b) => dist(a) - dist(b))[0] : null; return q ? [q[0] + 0.16, q[1] + 0.16, q[2] - 0.16, q[3] - 0.16] : null; })();
  for (let it = 0; it < 4; it++) {
    const g = tvGeom(d), b = box([g.tv.r, g.sb?.r].filter(Boolean));
    if (lim) { d.x += fit(lim[0], lim[2], b[0], b[2]); d.y += fit(lim[1], lim[3], b[1], b[3]); }
    // 3) aus festen Möbeln herausschieben (kürzester Weg)
    const g2 = tvGeom(d), b2 = box([g2.tv.r, g2.sb?.r].filter(Boolean));
    const hit = FLOOR.furniture.find(q => q[4] >= 0.1 && rOver(b2, q)); if (!hit) break;
    const pens = [[hit[2] - b2[0], 1, 0], [b2[2] - hit[0], -1, 0], [hit[3] - b2[1], 0, 1], [b2[3] - hit[1], 0, -1]].sort((a, b) => a[0] - b[0])[0];
    d.x += pens[1] * (pens[0] + 0.01); d.y += pens[2] * (pens[0] + 0.01);
  }
}
function rotateTv(id) {
  const d = BY[id]; if (!d) return;
  const order = ['N', 'E', 'S', 'W'], nf = order[(order.indexOf(tvFace(d)) + 1) % 4];
  d.face = nf; tvClamp(d);
  S.devices[id] = Object.assign(S.devices[id] || {}, { face: nf, x: +d.x.toFixed(2), y: +d.y.toFixed(2) }); saveSettings(); dirty = true;
}
const chunkBox = b => {
  const [x1, y1, x2, y2] = b.r, lx = x2 - x1, ly = y2 - y1, n = Math.max(1, Math.ceil(Math.max(lx, ly) / 0.35)), horiz = lx >= ly, out = [];
  for (let i = 0; i < n; i++) out.push(Object.assign({}, b, { r: horiz ? [x1 + lx * i / n, y1, x1 + lx * (i + 1) / n, y2] : [x1, y1 + ly * i / n, x2, y1 + ly * (i + 1) / n], whole: b.r }));
  return out;
};
function tvBack(d, b) {
  const [X1, Y1, X2, Y2] = rotRect(...b.r), f = FACE_N[tvFace(d)];
  let nx = -f[0], ny = -f[1]; for (let i = 0; i < view.rot; i++) { const t = nx; nx = -ny; ny = t; }
  let pts = null;
  if (nx > 0.5) pts = [projR(X2, Y1, b.z1), projR(X2, Y2, b.z1), projR(X2, Y2, b.z2), projR(X2, Y1, b.z2)];
  else if (ny > 0.5) pts = [projR(X1, Y2, b.z1), projR(X2, Y2, b.z1), projR(X2, Y2, b.z2), projR(X1, Y2, b.z2)];
  if (!pts) return;
  const c = mixC([96, 101, 110], [44, 47, 54], clamp(1 - SCENE.amb, 0, 1));
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (const q of pts) ctx.lineTo(...q); ctx.closePath(); ctx.fillStyle = rgb(c); ctx.fill();
}
function tvScreen(d, b, L) {
  const [X1, Y1, X2, Y2] = rotRect(...b.r), f = FACE_N[tvFace(d)];
  let nx = f[0], ny = f[1]; for (let i = 0; i < view.rot; i++) { const t = nx; nx = -ny; ny = t; }
  const fr = 0.025, z1 = b.z1 + fr, z2 = b.z2 - fr, R = rotRect(...(b.whole || b.r));
  let pts = null;
  if (nx > 0.5) { const a = Math.max(Y1, R[1] + fr), c = Math.min(Y2, R[3] - fr); pts = [projR(X2, a, z1), projR(X2, c, z1), projR(X2, c, z2), projR(X2, a, z2)]; }
  else if (ny > 0.5) { const a = Math.max(X1, R[0] + fr), c = Math.min(X2, R[2] - fr); pts = [projR(a, Y2, z1), projR(c, Y2, z1), projR(c, Y2, z2), projR(a, Y2, z2)]; }
  if (!pts) { tvBack(d, b); return; }
  const full = nx > 0.5 ? [projR(X2, R[1], z1), projR(X2, R[3], z2)] : [projR(R[0], Y2, z1), projR(R[2], Y2, z2)];
  ctx.save();
  if (d.st.on) {
    const t = performance.now() / 1000, base = APP_COL[d.st.app] || [90, 130, 255], k = 0.78 + 0.22 * fxNoise(t * 3.1, d.x * 3);
    const c2 = mixC(base, [255, 255, 255], 0.25 + 0.2 * (0.5 + 0.5 * fxNoise(t * 1.7, d.y)));
    const g = ctx.createLinearGradient(full[0][0], full[0][1], full[1][0], full[1][1]);
    g.addColorStop(0, rgb(base.map(v => v * k))); g.addColorStop(1, rgb(c2.map(v => v * k)));
    ctx.beginPath(); ctx.moveTo(...pts[0]); for (const q of pts) ctx.lineTo(...q); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = rgb(base, 0.9); ctx.shadowBlur = clamp(view.scale * 0.5, 6, 30); ctx.fillStyle = rgb(base, 0.25); ctx.fill();
  } else {
    const night = 1 - SCENE.day, c = mixC([34, 38, 46], [14, 16, 20], night);
    const g = ctx.createLinearGradient(full[0][0], full[0][1], full[1][0], full[1][1]);
    g.addColorStop(0, rgb(c)); g.addColorStop(0.55, rgb(mixC(c, [120, 130, 150], 0.18))); g.addColorStop(1, rgb(c));
    ctx.beginPath(); ctx.moveTo(...pts[0]); for (const q of pts) ctx.lineTo(...q); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  }
  ctx.restore();
}

/* ---------- Grundriss: Zustände ohne Buttons ---------- */
const WARN_C = { t: 0, list: [] };
function warnRooms() {
  const n = performance.now(); if (n - WARN_C.t < 1500) return WARN_C.list;
  const set = new Set();
  for (const d of DEV) {
    if (d.hidden) continue;
    if (d.type === 'contact' && d.st.open) set.add(devRoom(d));
    if (d.st.bat != null && d.st.bat < (S.batWarn || 20)) set.add(devRoom(d));
    if (d.type === 'camera' && !d.st.online) set.add(devRoom(d));
  }
  for (const r of climateRooms()) if (airAdvice(r.id).lvl >= 2) set.add(r.id);
  WARN_C.t = n; WARN_C.list = [...set]; return WARN_C.list;
}
const runState = d => RUN[d.id]?.state || 'idle';
let FLOW = null;
function flowPath() { // Solix → nächste Terrassentür → in die Wohnung
  const sol = DEV.find(d => d.type === 'solar'); if (!sol) return null;
  if (FLOW && FLOW.k === sol.x + ',' + sol.y) return FLOW;
  let best = null;
  for (const w of FLOOR.walls) if (w.kind === 'glassdoor' || w.kind === 'window') {
    const mx = (w.a[0] + w.b[0]) / 2, my = (w.a[1] + w.b[1]) / 2, dd = Math.hypot(mx - sol.x, my - sol.y) + (w.kind === 'window' ? 3 : 0);
    if (!best || dd < best.dd) best = { w, mx, my, dd };
  }
  if (!best) return null;
  const horiz = best.w.a[1] === best.w.b[1];
  let inside = null;
  for (const s of [1, -1]) { const x = best.mx + (horiz ? 0 : 1.3 * s), y = best.my + (horiz ? 1.3 * s : 0), r = roomAt(x, y); if (r && !r.outdoor) inside = [x, y]; }
  const out = (() => { for (const s of [1, -1]) { const x = best.mx + (horiz ? 0 : 0.5 * s), y = best.my + (horiz ? 0.5 * s : 0), r = roomAt(x, y); if (r && r.outdoor) return [x, y]; } return [best.mx, best.my]; })();
  FLOW = { k: sol.x + ',' + sol.y, pts: [[sol.x, sol.y], out, [best.mx, best.my], inside || [best.mx, best.my]] };
  return FLOW;
}
function floorEllipse(x, y, z, r) {
  const p = proj(x, y, z); ctx.beginPath();
  ctx.ellipse(p[0], p[1], r * view.scale * COS * Math.SQRT2, r * view.scale * SIN * Math.SQRT2, 0, 0, Math.PI * 2);
}
// Effekte am Boden (unter Wänden und Möbeln)
function drawFloorFx(tn) {
  let anim = false;
  if (!PV.room && S.wxShow !== false && drawGroundWx(tn)) anim = true;
  // Präsenz: Erfassungsbereich pulsiert, solange jemand da ist
  for (const d of DEV) if (d.type === 'presence' && d.st.occ && !d.hidden) {
    anim = true; const rm = roomAt(d.x, d.y) || ROOMS[d.room]; if (!rm) continue;
    ctx.save(); roomClip(rm); ctx.globalCompositeOperation = S.style === 'modern' && SCENE.day > 0.5 ? 'source-over' : 'lighter';
    const p = proj(d.x, d.y, 0), a = 0.16 + 0.1 * Math.sin(tn / 600);
    ctx.translate(p[0], p[1]); ctx.scale(Math.SQRT2 * COS * view.scale, Math.SQRT2 * SIN * view.scale);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.3); g.addColorStop(0, `rgba(124,92,255,${a})`); g.addColorStop(0.7, `rgba(124,92,255,${a * 0.5})`); g.addColorStop(1, 'rgba(124,92,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  // Bewegung: Welle an der Stelle des Melders, verblasst
  for (const [id, ts] of Object.entries(RIPPLE)) {
    const d = BY[id], age = (tn - ts) / 1000; if (!d || age > 3.2) { delete RIPPLE[id]; continue; }
    anim = true; const rm = roomAt(d.x, d.y) || ROOMS[d.room];
    ctx.save(); if (rm) roomClip(rm);
    for (let i = 0; i < 3; i++) {
      const k = age - i * 0.35; if (k < 0) continue;
      const r = 0.2 + k * 0.9, a = Math.max(0, 0.75 * (1 - age / 3.2)) * (1 - i * 0.25);
      floorEllipse(d.x, d.y, 0.02, r); ctx.strokeStyle = rgb(hex(T.flash), a); ctx.lineWidth = 2.2 - i * 0.5; ctx.stroke();
    }
    floorEllipse(d.x, d.y, 0.02, 0.35); ctx.fillStyle = rgb(hex(T.flash), 0.25 * (1 - age / 3.2)); ctx.fill();
    ctx.restore();
  }
  // Energiefluss: Solix gibt Strom ab
  const sol = DEV.find(d => d.type === 'solar'), fp = sol && !sol.hidden && sol.st.out > 5 ? flowPath() : null;
  if (fp) {
    anim = true; const pts = fp.pts.map(q => proj(q[0], q[1], 0.06)), w = clamp(2 + sol.st.out / 120, 2, 9);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
    ctx.strokeStyle = 'rgba(245,179,1,.22)'; ctx.lineWidth = w + 6; ctx.stroke();
    ctx.setLineDash([w * 1.2, w * 2.6]); ctx.lineDashOffset = -tn / 1000 * (30 + sol.st.out / 12);
    ctx.strokeStyle = 'rgba(255,200,40,.95)'; ctx.lineWidth = w; ctx.stroke();
    ctx.restore();
  }
  return anim;
}
function pill(x, y, txt, bg, fg) {
  ctx.save(); ctx.font = `700 ${clamp(view.scale * 0.36, 9, 12)}px ${getComputedStyle(document.body).fontFamily}`;
  const w = ctx.measureText(txt).width + 12, h = clamp(view.scale * 0.55, 15, 20);
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2) : ctx.rect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = bg; ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + 0.5); ctx.restore();
}
// Effekte über dem Raum (Lampenpunkte, Schallwellen, Geräteläufe, Hinweise)
function drawTopFx(tn, L) {
  let anim = false; const sc = view.scale, t = tn / 1000;
  for (const d of DEV) {
    if (d.hidden) continue;
    if (PV.room && !editMode && devRoom(d) !== PV.room) continue;
    const vis = badgeVis(d);
    if (d.type === 'coffee' && d.st.state === 'brew') { // Dampf beim Brühen
      anim = true;
      for (let i = 0; i < 4; i++) {
        const k = (t / 2.2 + i / 4) % 1, p = proj(d.x + Math.sin(k * 7 + i * 1.7) * 0.07, d.y - 0.05, 1.05 + k * 0.85);
        ctx.save(); ctx.globalAlpha = 0.55 * Math.sin(k * Math.PI); ctx.fillStyle = SCENE.dark ? 'rgb(210,214,220)' : 'rgb(255,255,255)';
        ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 4;
        ctx.beginPath(); ctx.arc(p[0] + (vis ? sc * 0.55 : 0), p[1], clamp(sc * (0.06 + k * 0.1), 2, 9), 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    if ((d.type === 'light' || d.type === 'switch') && d.st.on && !vis) {
      const l = fxLight(d), p = proj(d.x, d.y, 0.9), r = clamp(sc * 0.42, 8, 26);
      if (d.st.fx) anim = true;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); const a = clamp(0.35 + 0.6 * l.bri, 0.2, 1);
      g.addColorStop(0, rgb(l.c, a)); g.addColorStop(0.35, rgb(l.c, a * 0.45)); g.addColorStop(1, rgb(l.c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.arc(p[0], p[1], clamp(sc * 0.09, 2.5, 5), 0, Math.PI * 2); ctx.fillStyle = rgb(mixC(l.c, [255, 255, 255], 0.55)); ctx.fill();
    }
    if (d.type === 'speaker' && d.st.playing) {
      anim = true; const lead = d.st.group && BY[d.st.group] ? d.st.group : DEV.some(m => m.st && m.st.group === d.id) ? d.id : null;
      const ph = lead ? 0 : (d.x * 1.7 + d.y) % 1.8, col = hex(T.flash);
      for (let i = 0; i < 3; i++) {
        const k = ((t + ph) / 1.8 + i / 3) % 1;
        floorEllipse(d.x, d.y, 0.45, 0.25 + k * 1.3); ctx.strokeStyle = rgb(col, 0.7 * (1 - k)); ctx.lineWidth = 2; ctx.stroke();
      }
      const k = ((t + ph) / 2.4) % 1, p = proj(d.x + Math.sin(k * 6.28) * 0.15, d.y, 0.7 + k * 1.1);
      ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); ctx.fillStyle = rgb(col); ctx.font = `700 ${clamp(sc * 0.55, 12, 22)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('♪', p[0] + (vis ? sc * 0.6 : 0), p[1]); ctx.restore();
    }
    if (d.type === 'satellite' && satOn(d)) {
      anim = true; const par = BY[d.parent], lead = par.st.group && BY[par.st.group] ? 1 : DEV.some(m => m.st && m.st.group === par.id) ? 1 : 0;
      const ph = lead ? 0 : (par.x * 1.7 + par.y) % 1.8, col = hex(T.flash);
      if (d.role === 'sub') { // Bass: langsamer, tiefer, kräftiger
        const deep = mixC(col, [110, 40, 200], 0.55);
        for (let i = 0; i < 2; i++) { const k = ((t + ph) / 2.7 + i / 2) % 1; floorEllipse(d.x, d.y, 0.25, 0.3 + k * 1.6); ctx.strokeStyle = rgb(deep, 0.75 * (1 - k)); ctx.lineWidth = 4.5 * (1 - k * 0.5); ctx.stroke(); }
        const th = 0.5 + 0.5 * Math.sin((t + ph) / 2.7 * Math.PI * 4); floorEllipse(d.x, d.y, 0.25, 0.32 + 0.08 * th); ctx.fillStyle = rgb(deep, 0.18 + 0.2 * th); ctx.fill();
      } else {
        for (let i = 0; i < 3; i++) { const k = ((t + ph) / 1.8 + i / 3) % 1; floorEllipse(d.x, d.y, 0.45, 0.2 + k * 0.9); ctx.strokeStyle = rgb(col, 0.6 * (1 - k)); ctx.lineWidth = 1.6; ctx.stroke(); }
      }
      continue;
    }
    if (d.type === 'tv' && d.st.on) {
      anim = true;
      if (!vis) { const g = tvGeom(d), p = proj(d.x, d.y, g.tv.z2 + 0.18); pill(p[0], p[1], '▶ ' + (d.st.app || 'TV'), rgb(APP_COL[d.st.app] || [80, 120, 255], 0.92), '#fff'); }
      continue;
    }
    if (d.type === 'plug' && (d.run || RUN[d.id])) {
      const st = runState(d); if (st === 'idle') continue;
      anim = true; const p = proj(d.x, d.y, 0.45), r = clamp(sc * 0.55, 13, 30);
      ctx.save(); ctx.lineCap = 'round';
      if (st === 'running') {
        ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(127,140,160,.25)'; ctx.lineWidth = 3.5; ctx.stroke();
        const a0 = t * 3.2; ctx.beginPath(); ctx.arc(p[0], p[1], r, a0, a0 + Math.PI * 1.4); ctx.strokeStyle = rgb(hex(T.flash)); ctx.lineWidth = 3.5; ctx.stroke();
      } else {
        const on = Math.floor(t * 2) % 2 === 0;
        ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.strokeStyle = on ? '#22c55e' : 'rgba(34,197,94,.3)'; ctx.lineWidth = 4; ctx.stroke();
        if (!vis) pill(p[0], p[1] - r - 10, 'fertig', '#22c55e', '#fff');
      }
      ctx.restore();
      if (!vis && st === 'running') { const p2 = proj(d.x, d.y, 0.45); ctx.beginPath(); ctx.arc(p2[0], p2[1], clamp(sc * 0.12, 3, 6), 0, Math.PI * 2); ctx.fillStyle = rgb(hex(T.flash)); ctx.fill(); }
      continue;
    }
    if (vis) continue;
    if (d.type === 'plug' && d.st.on && d.st.w >= (+S.plugHigh || 300)) {
      anim = true; const p = proj(d.x, d.y, 0.45), a = 0.75 + 0.25 * Math.sin(t * 4);
      ctx.save(); ctx.globalAlpha = a; pill(p[0], p[1], `⚡ ${d.st.w >= 1000 ? fmt1(d.st.w / 1000) + ' kW' : Math.round(d.st.w) + ' W'}`, '#f59e0b', '#1f1300'); ctx.restore();
    }
    if (d.type === 'cover' && d.st.pos <= 2) { const p = proj(d.x, d.y, 1.0); pill(p[0], p[1], '▤ zu', 'rgba(60,68,80,.85)', '#fff'); }
    if (d.type === 'contact' && d.st.open) { anim = true; const p = proj(d.x, d.y, 0.8); ctx.save(); ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 5); pill(p[0], p[1], 'offen', '#e8590c', '#fff'); ctx.restore(); }
  }
  return anim;
}

/* Bearbeiten-Modus */
let editMode = false, placing = null;
function startEdit(selId) {
  editMode = true; placing = selId || null;
  closeSheet(); if (curTab !== 'v-plan') showTab('v-plan');
  if (PV.room) { PV.room = null; roomBar(); }
  $('#editBtn').classList.add('active'); overlay.classList.add('editing');
  editBanner(); refresh();
}
function stopEdit() {
  editMode = false; placing = null;
  $('#editBtn').classList.remove('active'); overlay.classList.remove('editing');
  $('#placeBanner').classList.add('hidden'); $('#roomBanner').classList.add('hidden'); hideDragHint(); roomBar(); refresh();
}
function editBanner() {
  const b = $('#placeBanner'); b.classList.remove('hidden');
  const txt = placing ? `„${BY[placing]?.name}“ ziehen oder auf die neue Stelle tippen` : 'Geräte ziehen zum Verschieben · antippen zum Bearbeiten';
  b.innerHTML = `<span>${esc(txt)}</span><div class="bb"><button id="ebAdd">${ic('plus')}</button><button id="ebDone">Fertig</button></div>`;
  $('#ebAdd').onclick = () => addDevice();
  $('#ebDone').onclick = stopEdit;
}
function startPlacing(id) { startEdit(id); }

/* =====================================================================
   UI: Kopf, Chips, Schnellaktionen
   ===================================================================== */
const STATUS_DEF = {
  solar: { name: 'Solarleistung', ic: 'sun', v: () => fmtW(SOL()?.st.pv || 0) },
  akku: { name: 'Akku Solarbank', ic: 'battery', v: () => (SOL() ? Math.round(SOL().st.soc) + ' %' : '–') },
  verbrauch: { name: 'Verbrauch jetzt', ic: 'bolt', v: () => fmtW(sim.cons) },
  netz: { name: 'Netzbezug / Einspeisung', ic: 'grid2', v: () => sim.grid >= 0 ? 'Netz ' + fmtW(sim.grid) : 'Einspeisung ' + fmtW(-sim.grid) },
  innen: { name: 'Innentemperatur', ic: 'thermo', v: () => { const t = DEV.filter(d => d.type === 'thermostat' || d.type === 'motion').map(d => d.type === 'thermostat' ? d.st.cur : d.st.temp); return fmt1(t.reduce((a, b) => a + b, 0) / t.length) + ' °C'; } },
  lichter: { name: 'Lichter an', ic: 'bulb', v: () => DEV.filter(d => (d.type === 'light' || d.type === 'switch') && d.st.on).length + ' an' },
  bewegung: { name: 'Letzte Bewegung', ic: 'motion', v: () => { const m = DEV.filter(d => d.type === 'motion' && d.st.last).sort((a, b) => b.st.last - a.st.last)[0]; return m ? `${roomName(m.room)} ${hhmm(m.st.last)}` : '–'; } },
  offen: { name: 'Offene Fenster/Türen (nur wenn vorhanden)', ic: 'contact', v: () => { const n = DEV.filter(d => d.type === 'contact' && d.st.open).length; return n ? n + ' offen' : null; } },
  warnung: { name: 'Hinweise (nur wenn vorhanden)', ic: 'warn', v: () => { const n = warnings().length; return n ? n + (n === 1 ? ' Hinweis' : ' Hinweise') : null; } },
};
function renderChips() {
  const el = $('#statusChips'); let h = '';
  for (const k of S.status) {
    const def = STATUS_DEF[k]; if (!def) continue;
    const v = def.v(); if (v == null) continue;
    h += `<button class="chip ${k === 'warnung' ? 'warn' : ''}" data-chip="${k}">${ic(def.ic)}${v}</button>`;
  }
  if (el.innerHTML !== h) el.innerHTML = h;
}
$('#statusChips').addEventListener('click', e => {
  const k = e.target.closest('.chip')?.dataset.chip; if (!k) return;
  if (k === 'warnung') openWarnings();
  else if (['solar', 'akku', 'verbrauch', 'netz'].includes(k)) showTab('v-energy');
  else if (k === 'lichter') showTab('v-rooms');
  else if (k === 'bewegung') showTab('v-log');
});
function renderQuick() {
  $('#quickBar').innerHTML = S.quick.map((q, i) => `<button class="qa" data-q="${i}">${ic(q.icon)}${esc(q.name)}</button>`).join('');
}
$('#quickBar').addEventListener('click', e => { const b = e.target.closest('.qa'); if (b) runQuick(S.quick[+b.dataset.q], b); });
function renderHeader() {
  $('#appTitle').textContent = S.appName; document.title = S.appName;
  const n = now();
  $('#clockLine').textContent = n.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + hhmm(n);
  const tp = $('#timePill');
  tp.classList.toggle('test', S.testTime.on);
  tp.innerHTML = `${ic(SCENE.elev > 0 ? 'sun' : 'moon')}${hhmm(n)} · Sonne ${Math.round(SCENE.elev)}°${S.testTime.on ? ' · Test' : ''}`;
}
$('#floorTabs').innerHTML = PLAN.floors.map((f, i) => `<button class="${i === 0 ? 'on' : ''}">${esc(f.name)}</button>`).join('');

/* Zeit-Test-Popover */
$('#timePill').onclick = () => {
  const p = $('#timePop');
  if (!p.classList.contains('hidden')) { p.classList.add('hidden'); return; }
  p.classList.remove('hidden');
  p.innerHTML = `<div class="ctlrow" style="margin-bottom:10px"><b>Uhrzeit testen</b><label class="tog"><input type="checkbox" id="ttOn" ${S.testTime.on ? 'checked' : ''}><span></span></label></div>
    <input type="range" id="ttH" min="0" max="24" step="0.25" value="${S.testTime.h}">
    <div class="sub" id="ttLbl" style="margin-top:6px"></div>`;
  const upd = () => {
    const h = S.testTime.h; $('#ttLbl').textContent = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')} Uhr · Sonnenstand ${Math.round(SCENE.elev)}°` + (S.testTime.on ? '' : ' (aus – echte Zeit)');
    $('#ttH').style.setProperty('--p', (h / 24 * 100) + '%');
  };
  $('#ttOn').onchange = e => { S.testTime.on = e.target.checked; saveSettings(); updateScene(); refresh(); upd(); };
  $('#ttH').oninput = e => { S.testTime.h = +e.target.value; S.testTime.on = true; $('#ttOn').checked = true; updateScene(); refresh(); upd(); };
  $('#ttH').onchange = saveSettings;
  upd();
};
document.addEventListener('pointerdown', e => {
  const p = $('#timePop');
  if (!p.classList.contains('hidden') && !e.target.closest('#timePop') && !e.target.closest('#timePill')) p.classList.add('hidden');
});

/* =====================================================================
   Sheets: Gerät, Raum, Hinweise
   ===================================================================== */
let sheetUpdate = null;
function openSheet(html, onMount, upd) {
  $('#sheetBody').innerHTML = html;
  if (S.style === 'matrix') typeIn($('#sheetBody .shead .t b'));
  $('#sheet').classList.add('on'); $('#backdrop').classList.add('on');
  sheetUpdate = upd || null;
  onMount && onMount($('#sheetBody'));
  $$('#sheetBody .x').forEach(b => b.onclick = closeSheet);
  bindRows($('#sheetBody'));
  sheetUpdate && sheetUpdate();
}
function typeIn(el) { // Matrix: Titel tippt sich ein
  if (!el) return; const full = el.textContent; let i = 0; el.textContent = ''; el.classList.add('typing');
  const tk = setInterval(() => { i += 1 + (full.length > 18 ? 1 : 0); el.textContent = full.slice(0, i); if (i >= full.length) { clearInterval(tk); el.classList.remove('typing'); } }, 28);
}
function closeSheet() { $('#sheet').classList.remove('on'); $('#backdrop').classList.remove('on'); sheetUpdate = null; }
$('#backdrop').onclick = closeSheet;
(function sheetDrag() {
  const sh = $('#sheet'); let y0 = null, dy = 0;
  sh.addEventListener('touchstart', e => { if ($('#sheetBody').scrollTop > 0 && !e.target.closest('.grab')) return; if (e.target.closest('input,select,button')) return; y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  sh.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transition = 'none'; sh.style.transform = `translateY(${dy}px)`; }, { passive: true });
  sh.addEventListener('touchend', () => { if (y0 == null) return; sh.style.transition = ''; sh.style.transform = ''; if (dy > 90) closeSheet(); y0 = null; });
})();
function shead(icn, title, sub) {
  return `<div class="shead"><div class="bigic">${ic(icn)}</div><div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div><button class="x">${ic('x')}</button></div>`;
}
function devRow(d) {
  const tog = ['light', 'switch', 'plug', 'group'].includes(d.type) && !d.measure && !d.st.sync;
  return `<div class="row" data-dev="${d.id}">
    <div class="ricon ${d.type}" data-ric="${d.id}">${ic(devIcon(d))}</div>
    <div class="rtxt"><b>${esc(d.name)}</b><span data-val="${d.id}"></span></div>
    ${tog ? `<label class="tog"><input type="checkbox" data-tog="${d.id}"><span></span></label>` : `<span class="chev">${ic('chev')}</span>`}
  </div>`;
}
function bindRows(root) {
  root.querySelectorAll('[data-tog]').forEach(i => i.onchange = () => setDev(i.dataset.tog, { on: i.checked }));
  root.querySelectorAll('.row[data-dev]').forEach(r => r.onclick = e => { if (e.target.closest('.tog')) return; openDevice(BY[r.dataset.dev]); });
}
function updateValues(root) {
  root.querySelectorAll('[data-val]').forEach(el => { const t = valText(BY[el.dataset.val]); if (el.textContent !== t) el.textContent = t; });
  root.querySelectorAll('[data-tog]').forEach(el => { const v = !!BY[el.dataset.tog].st.on; if (el.checked !== v) el.checked = v; });
  root.querySelectorAll('[data-ric]').forEach(el => el.classList.toggle('on', !!isOn(BY[el.dataset.ric])));
}
const SW_COLOR = ['#ffd8a8', '#fff4e0', '#e8f1ff', '#ff5a4f', '#ff9a3c', '#ffd23f', '#5fd36b', '#3fd3d0', '#4f7dff', '#9b5cff', '#ff5ac8'];
const SW_CT = ['#ffc98a', '#ffe0b5', '#fff4e0', '#e8f1ff'];
const FX = [['', 'Kein'], ['kerze', 'Kerze'], ['feuer', 'Feuer'], ['funkeln', 'Funkeln']];
const FXN = { kerze: 'Kerze', feuer: 'Feuer', funkeln: 'Funkeln' };
const toHex = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
function hsvHex(h, s, v) {
  const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return toHex([f(5) * 255, f(3) * 255, f(1) * 255]);
}
function hexHsv(hx) {
  const [r, g, b] = hex(hx).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), dd = mx - mn;
  let h = 0;
  if (dd) h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
  return [(h * 60 + 360) % 360, mx ? dd / mx : 0, mx];
}
function kelvinHex(k) { // Näherung Farbtemperatur → RGB
  const t = k / 100;
  const r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332);
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  return toHex([r, g, b]);
}
function slider(id, val, min = 0, max = 100, step = 1) {
  return `<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" style="--p:${(val - min) / (max - min) * 100}%">`;
}
function bindSlider(el, fn) {
  let busy = false;
  el.addEventListener('pointerdown', () => busy = true);
  el.addEventListener('pointerup', () => busy = false);
  el.addEventListener('input', () => { el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%'); fn(+el.value, false); });
  el.addEventListener('change', () => { busy = false; fn(+el.value, true); });
  el.isBusy = () => busy;
}
function setSliderVal(el, v) { if (!el || el.isBusy?.()) return; el.value = v; el.style.setProperty('--p', (v - el.min) / (el.max - el.min) * 100 + '%'); }

function openDevice(d) {
  if (!d) return;
  if (d.type === 'satellite') { if (BY[d.parent]) return openDevice(BY[d.parent]); }
  if (d.type === 'coffee') return openCoffee(d);
  if (d.type === 'syncbox') return openSync(d);
  if (d.type === 'group' && !d._full) return openGroup(d);
  if (d.type === 'light' && d.st.sync) { const sb = DEV.find(x => x.type === 'syncbox' && (x.lights || []).includes(d.id)); if (sb) return openSync(sb); }
  if (RUN[d.id]?.state === 'done') { RUN[d.id].state = 'idle'; dirty = true; }
  const sub = `${roomName(d.room)} · ${d.brand}${d.model ? ' ' + d.model : ''}`;
  let h = shead(devIcon(d), d.name, sub), mount, upd;
  const s = d.st;
  if (d.type === 'plug' && d.measure) h += `<div class="ctl"><div class="ctlrow"><b data-val="${d.id}"></b><span class="lockpill">${ic('lock')} Nur messen</span></div><div class="sub" style="margin-top:6px">Schalten ist gesperrt – die Steckdose bleibt immer an und wird bei „Alles aus“ und Schnellaktionen übersprungen. Ändern unter Verwaltung → Geräte.</div></div>`;
  else if (d.type === 'light' || d.type === 'group' || d.type === 'switch' || d.type === 'plug') {
    h += `<div class="ctl"><div class="ctlrow"><b data-val="${d.id}"></b><label class="tog"><input type="checkbox" data-tog="${d.id}"><span></span></label></div></div>`;
  }
  if (d.type === 'light' || d.type === 'group') {
    h += `<div class="ctl"><div class="lbl">Helligkeit <b id="briL">${s.bri} %</b></div>${slider('bri', s.bri, 1, 100)}</div>`;
    if (d.color) h += `<div class="ctl"><div class="lbl">Farbe <b id="colL"></b></div><div class="cwrap"><div class="cwheel" id="cw"><i id="cwm"></i></div></div></div>`;
    h += `<div class="ctl"><div class="lbl">Weißton <b id="ctL"></b></div><input type="range" class="ctr" id="ctk" min="2200" max="6500" step="50" value="${s.ct || 2700}"><div class="lbl sub" style="margin-top:4px"><span>warm</span><span>kalt</span></div></div>`;
    const swHtml = () => {
      const base = d.color ? SW_COLOR : SW_CT, fav = d.color ? (S.favColors || []) : [];
      return base.map(c => `<button class="sw" data-c="${c}" style="background:${c}"></button>`).join('') +
        fav.map(c => `<button class="sw fav" data-c="${c}" data-fav="1" style="background:${c}"></button>`).join('') +
        (d.color ? `<button class="sw add" id="swAdd" title="Aktuelle Farbe merken">+</button>` : '');
    };
    h += `<div class="ctl"><div class="lbl">Schnellwahl${d.color ? ' <span class="sub">Halten löscht Favorit</span>' : ''}</div><div class="swatches" id="swl">${swHtml()}</div></div>`;
    h += `<div class="ctl"><div class="lbl">Effekt</div><div class="chips fxchips">${FX.map(([k, n]) => `<button class="chip" data-fx="${k}">${n}</button>`).join('')}</div>
      <div class="sub" style="margin-top:6px">Im Demo-Modus nur im Grundriss simuliert – echte Hue-Effekte kommen mit Home Assistant.</div></div>`;
    mount = r => {
      bindSlider($('#bri', r), (v, fin) => { $('#briL', r).textContent = v + ' %'; setDev(d.id, { bri: v, on: true }, !fin); });
      const ctk = $('#ctk', r);
      bindSlider(ctk, (v, fin) => setDev(d.id, { ct: v, color: kelvinHex(v), fx: '', on: true }, !fin));
      const bindSw = () => {
        r.querySelectorAll('#swl .sw[data-c]').forEach(b => {
          let lt = null, held = false;
          b.onpointerdown = () => { held = false; if (b.dataset.fav) lt = setTimeout(() => { held = true; S.favColors = (S.favColors || []).filter(c => c !== b.dataset.c); saveSettings(); $('#swl', r).innerHTML = swHtml(); bindSw(); upd(); }, 550); };
          b.onpointerup = b.onpointerleave = b.onpointercancel = () => clearTimeout(lt);
          b.onclick = () => { if (!held) setDev(d.id, { color: b.dataset.c, fx: '', on: true }); };
        });
        const add = $('#swAdd', r);
        if (add) add.onclick = () => { const c = d.st.color; S.favColors = (S.favColors || []).filter(x => x !== c); S.favColors.push(c); if (S.favColors.length > 12) S.favColors.shift(); saveSettings(); $('#swl', r).innerHTML = swHtml(); bindSw(); upd(); };
      };
      bindSw();
      r.querySelectorAll('[data-fx]').forEach(b => b.onclick = () => setDev(d.id, { fx: b.dataset.fx, on: true }));
      const cw = $('#cw', r);
      if (cw) {
        let act = false;
        const pick = (e, fin) => {
          const rc = cw.getBoundingClientRect(), R = rc.width / 2, dx = e.clientX - rc.left - R, dy = e.clientY - rc.top - R;
          const sat = Math.min(1, Math.hypot(dx, dy) / R), hue = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
          setDev(d.id, { color: hsvHex(hue, sat, 1), fx: '', on: true }, !fin);
        };
        cw.addEventListener('pointerdown', e => { act = true; try { cw.setPointerCapture(e.pointerId); } catch (_) {} pick(e, false); e.preventDefault(); });
        cw.addEventListener('pointermove', e => { if (act) pick(e, false); });
        const end = e => { if (!act) return; act = false; pick(e, true); };
        cw.addEventListener('pointerup', end);
        cw.addEventListener('pointercancel', () => { act = false; setDev(d.id, {}, false); });
      }
    };
    upd = () => {
      setSliderVal($('#bri'), d.st.bri);
      $$('#swl .sw[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c.toLowerCase() === (d.st.color || '').toLowerCase()));
      $$('[data-fx]').forEach(b => b.classList.toggle('on', (b.dataset.fx || '') === (d.st.fx || '')));
      const ctk = $('#ctk'); if (ctk && !ctk.isBusy?.()) ctk.value = d.st.ct || 2700;
      if ($('#ctL')) $('#ctL').textContent = (ctk ? ctk.value : d.st.ct || 2700) + ' K';
      const m = $('#cwm');
      if (m) {
        const [hh, ss] = hexHsv(d.st.color || '#ffffff'), a = hh * Math.PI / 180;
        m.style.left = 50 + Math.sin(a) * ss * 50 + '%'; m.style.top = 50 - Math.cos(a) * ss * 50 + '%'; m.style.background = d.st.color;
        $('#colL').innerHTML = `<i class="cdot" style="background:${d.st.color}"></i>`;
      }
    };
  }
  if (d.type === 'plug') {
    h += `<div class="stats"><div class="stat"><span>Leistung jetzt</span><b id="pw"></b></div><div class="stat"><span>Heute</span><b id="pt"></b></div></div>`;
    upd = () => { $('#pw').textContent = fmtW(d.st.w); $('#pt').textContent = fmt1(d.st.today) + ' kWh'; };
  }
  if (d.type === 'cover') {
    h += `<div class="ctl"><div class="lbl">Position <b id="cpL"></b></div>${slider('cp', s.target)}<div class="sub" style="margin-top:6px">0 % = zu · 100 % = offen</div></div>
      <div class="btnrow"><button class="btn" data-cv="100">Auf</button><button class="btn" data-cv="stop">Stopp</button><button class="btn" data-cv="0">Zu</button></div>`;
    mount = r => {
      bindSlider($('#cp', r), (v, fin) => { if (fin) setDev(d.id, { pos: v }); else $('#cpL').textContent = v + ' %'; });
      r.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => b.dataset.cv === 'stop' ? setDev(d.id, { pos: Math.round(d.st.pos) }) : setDev(d.id, { pos: +b.dataset.cv }));
    };
    upd = () => { $('#cpL').textContent = coverText(d.st); setSliderVal($('#cp'), d.st.target); };
  }
  if (d.type === 'thermostat') {
    h += `<div class="ctl bigtemp"><div><div class="sub">Raumtemperatur</div><div class="now" id="tc"></div></div>
        <div style="text-align:right"><div class="sub">Boden</div><b id="tf"></b><div class="sub" id="ts" style="margin-top:4px"></div></div></div>
      <div class="ctl"><div class="ctlrow"><b>Solltemperatur</b><div class="stepper"><button data-st="-0.5">−</button><b id="tt"></b><button data-st="0.5">+</button></div></div></div>
      <div class="ctl"><div class="ctlrow"><b>Heizen</b><label class="tog"><input type="checkbox" id="tm"><span></span></label></div></div>`;
    mount = r => {
      r.querySelectorAll('[data-st]').forEach(b => b.onclick = () => setDev(d.id, { target: clamp(d.st.target + +b.dataset.st, 5, 30) }));
      $('#tm', r).onchange = e => setDev(d.id, { mode: e.target.checked ? 'heat' : 'off' });
    };
    upd = () => {
      $('#tc').textContent = fmt1(d.st.cur) + ' °'; $('#tf').textContent = fmt1(d.st.floor) + ' °C'; $('#tt').textContent = fmt1(d.st.target) + ' °';
      $('#ts').textContent = d.st.mode !== 'heat' ? 'Aus' : isOn(d) ? 'Heizt' : 'Temperatur erreicht'; $('#tm').checked = d.st.mode === 'heat';
    };
  }
  if (d.type === 'motion') {
    h += `<div class="stats"><div class="stat"><span>Status</span><b id="ms"></b></div><div class="stat"><span>Letzte Bewegung</span><b id="ml"></b></div>
      <div class="stat"><span>Temperatur</span><b id="mt"></b></div><div class="stat"><span>Helligkeit</span><b id="mx"></b></div>
      <div class="stat"><span>Batterie</span><b id="mb"></b></div></div>`;
    upd = () => { $('#ms').textContent = d.st.motion ? 'Bewegung' : 'Ruhe'; $('#ml').textContent = d.st.last ? hhmm(d.st.last) : '–'; $('#mt').textContent = fmt1(d.st.temp) + ' °C'; $('#mx').textContent = d.st.lux + ' lx'; $('#mb').textContent = d.st.bat + ' %'; $('#mb').style.color = d.st.bat < 20 ? 'var(--warn)' : ''; };
  }
  if (d.type === 'presence') {
    h += `<div class="stats"><div class="stat"><span>Status</span><b id="ps"></b></div><div class="stat"><span>Seit</span><b id="pss"></b></div></div>`;
    upd = () => { $('#ps').textContent = d.st.occ ? 'Anwesend' : 'Frei'; $('#pss').textContent = d.st.since ? hhmm(d.st.since) : '–'; };
  }
  if (d.type === 'camera') {
    h += `<div class="camph">Demo-Modus<br>Kamerabild folgt mit Home Assistant</div>
      <div class="stats"><div class="stat"><span>Status</span><b>${s.online ? 'Online' : 'Offline'}</b></div><div class="stat"><span>Letztes Ereignis</span><b id="kl"></b></div></div>`;
    upd = () => { $('#kl').textContent = d.st.last ? hhmm(d.st.last) : '–'; };
  }
  if (d.type === 'solar') {
    h += `<div class="stats"><div class="stat"><span>Solar jetzt</span><b id="sp"></b></div><div class="stat"><span>Akku</span><b id="ss"></b></div>
      <div class="stat"><span>Abgabe ans Haus</span><b id="so"></b></div><div class="stat"><span>Ertrag heute</span><b id="sy"></b></div></div>
      <button class="btn" id="toEnergy" style="width:100%">Zur Energie-Übersicht</button>`;
    mount = r => $('#toEnergy', r).onclick = () => { closeSheet(); showTab('v-energy'); };
    upd = () => { $('#sp').textContent = fmtW(d.st.pv); $('#ss').textContent = Math.round(d.st.soc) + ' %'; $('#so').textContent = fmtW(d.st.out); $('#sy').textContent = fmt1(todayYield()) + ' kWh'; };
  }
  if (d.type === 'speaker') {
    h += `<div class="ctl spk"><div class="albumart">${ic('note')}</div><div class="spkinfo"><b id="spT"></b><span id="spA"></span><span class="sub" id="spSrc"></span></div></div>
      <div class="ctl"><div class="prog"><i id="spP"></i></div><div class="lbl" style="margin:6px 0 2px"><span id="spPos"></span><span id="spDur"></span></div>
        <div class="transport"><button data-sp="prev">${ic('prev')}</button><button data-sp="play" class="big" id="spPlay"></button><button data-sp="next">${ic('next')}</button></div></div>
      <div class="ctl"><div class="lbl">Lautstärke <b id="spVL"></b></div><div class="volrow"><button id="spMute" class="mutebtn"></button>${slider('spV', d.st.vol)}</div></div>`;
    if (d.home) {
      const sats = DEV.filter(x => x.type === 'satellite' && x.parent === d.id);
      h += `<div class="sectiontitle">Heimkino</div><div class="ctl">${[['sub', 'Subwoofer'], ['surround', 'Surround-Lautsprecher'], ['night', 'Nachtmodus'], ['speech', 'Sprachverbesserung']].map(([k, n]) => `<div class="ctlrow tline"><b>${n}</b><label class="tog"><input type="checkbox" data-ht="${k}"><span></span></label></div>`).join('')}</div>
        <div class="ctl"><div class="lbl">Sub-Pegel <b id="slL"></b></div>${slider('spSub', d.st.subLvl || 0, -15, 15)}
          <div class="lbl" style="margin-top:10px">Surround-Pegel <b id="srL"></b></div>${slider('spSur', d.st.surLvl || 0, -15, 15)}
          <div class="ctlrow tline" style="margin-top:8px"><b>Surround-Wiedergabe</b><select id="spMode">${opt([['ambient', 'Ambient'], ['full', 'Volle Wiedergabe']], d.st.surMode || 'ambient')}</select></div></div>
        ${sats.length ? `<div class="card">${sats.map(x => `<div class="row"><div class="ricon ${satOn(x) ? 'on' : ''}">${ic(devIcon(x))}</div><div class="rtxt"><b>${esc(x.name)}</b><span>${esc(x.model || '')} · ${esc(valText(x))}</span></div></div>`).join('')}</div>` : ''}
        <div class="sub" style="margin:-2px 2px 8px">Sub und Surrounds spielen immer mit der Soundbar – eigene Lautstärke gibt es bei Sonos nicht, nur den Pegel.</div>`;
    }
    h += `<div class="sectiontitle">Gruppe</div><div class="card" id="spGrp"></div>`;
    if (d.s1) h += `<div class="sub" style="margin:-4px 2px 6px">Diese Play:5 (1. Generation) läuft nach aktuellem Stand nur mit Sonos S1 und lässt sich daher nicht mit S2-Lautsprechern gruppieren.</div>`;
    const grp = r => {
      const el = $('#spGrp', r || document); if (!el) return;
      const lead = d.st.group ? BY[d.st.group] : null;
      if (lead) {
        el.innerHTML = `<div class="row"><div class="ricon on">${ic(devIcon(lead))}</div><div class="rtxt"><b>Spielt mit ${esc(lead.name)}</b><span>${roomName(lead.room)}</span></div><button class="btn" id="spLeave" style="flex:none;padding:8px 12px">Lösen</button></div>`;
        $('#spLeave', el).onclick = () => { d.st.group = null; log('switch', 'speaker', `${d.name} (${roomName(d.room)}) aus Gruppe gelöst`); grp(); refresh(); };
        return;
      }
      const others = DEV.filter(x => x.type === 'speaker' && x.id !== d.id);
      el.innerHTML = others.map(o => {
        const busy = o.st.group && o.st.group !== d.id, hasMembers = DEV.some(m => m.st && m.st.group === o.id);
        const dis = d.s1 || o.s1 || busy || hasMembers;
        const why = o.s1 || d.s1 ? 'S1 – nicht gruppierbar' : busy ? 'in anderer Gruppe' : hasMembers ? 'führt eigene Gruppe' : roomName(o.room);
        return `<div class="row"><div class="ricon">${ic(devIcon(o))}</div><div class="rtxt"><b>${esc(o.name)}</b><span>${why}</span></div><label class="tog"><input type="checkbox" data-gm="${o.id}" ${o.st.group === d.id ? 'checked' : ''} ${dis ? 'disabled' : ''}><span></span></label></div>`;
      }).join('') || '<div class="note">Keine weiteren Lautsprecher.</div>';
      el.querySelectorAll('[data-gm]').forEach(i => i.onchange = () => {
        const o = BY[i.dataset.gm];
        o.st.group = i.checked ? d.id : null;
        if (i.checked) syncGroup(d);
        log('switch', 'speaker', i.checked ? `${o.name} (${roomName(o.room)}) zur Gruppe mit ${d.name} hinzugefügt` : `${o.name} (${roomName(o.room)}) aus Gruppe gelöst`);
        refresh(); grp();
      });
    };
    mount = r => {
      r.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => {
        const lead = d.st.group && BY[d.st.group] ? BY[d.st.group] : d;
        if (b.dataset.sp === 'play') setDev(d.id, { playing: !d.st.playing });
        else setDev(d.id, { idx: Math.max(0, (lead.st.idx || 0) + (b.dataset.sp === 'next' ? 1 : -1)), pos: 0 }, true);
      });
      bindSlider($('#spV', r), (v, fin) => { $('#spVL', r).textContent = v + ' %'; setDev(d.id, { vol: v, muted: false }, !fin); });
      $('#spMute', r).onclick = () => setDev(d.id, { muted: !d.st.muted });
      r.querySelectorAll('[data-ht]').forEach(i => i.onchange = () => setDev(d.id, { [i.dataset.ht]: i.checked }));
      if (d.home) {
        bindSlider($('#spSub', r), (v, fin) => { $('#slL', r).textContent = (v > 0 ? '+' : '') + v; if (fin) setDev(d.id, { subLvl: v }, true); });
        bindSlider($('#spSur', r), (v, fin) => { $('#srL', r).textContent = (v > 0 ? '+' : '') + v; if (fin) setDev(d.id, { surLvl: v }, true); });
        $('#spMode', r).onchange = e => setDev(d.id, { surMode: e.target.value }, true);
      }
      grp(r);
    };
    upd = () => {
      const s = d.st, t = trackOf(s), dur = durOf(s);
      $('#spT').textContent = t[0]; $('#spA').textContent = t[1];
      $('#spSrc').textContent = (d.home ? 'Heimkino' : 'Sonos') + ' · ' + (s.playing ? 'spielt' : 'pausiert') + (s.group ? ' · in Gruppe' : '');
      $('#spP').style.width = (s.pos / dur * 100) + '%'; $('#spPos').textContent = mmss(s.pos); $('#spDur').textContent = mmss(dur);
      $('#spPlay').innerHTML = ic(s.playing ? 'pause' : 'play');
      $('#spVL').textContent = s.muted ? 'stumm' : s.vol + ' %'; setSliderVal($('#spV'), s.vol);
      $('#spMute').innerHTML = ic(s.muted ? 'mute' : 'vol'); $('#spMute').classList.toggle('on', !!s.muted);
      $$('[data-ht]').forEach(i => i.checked = !!s[i.dataset.ht]);
      if (d.home && $('#slL')) { const f = v => (v > 0 ? '+' : '') + (v || 0); if (!$('#spSub').isBusy?.()) { $('#slL').textContent = f(s.subLvl); setSliderVal($('#spSub'), s.subLvl || 0); } if (!$('#spSur').isBusy?.()) { $('#srL').textContent = f(s.surLvl); setSliderVal($('#spSur'), s.surLvl || 0); } }
    };
  }
  if (d.type === 'tv') {
    const key = (k, label, cls = '') => `<button class="rk ${cls}" data-rk="${k}">${label}</button>`;
    h += `<div class="ctl"><div class="ctlrow"><b data-val="${d.id}"></b><label class="tog"><input type="checkbox" id="tvOn"><span></span></label></div></div>
      ${DEV.some(x => x.type === 'syncbox' && x.tv === d.id) ? `<div class="ctl"><div class="ctlrow"><b>${ic('sync')} Hue Sync <span class="sub" id="tvSyncL"></span></b><label class="tog"><input type="checkbox" id="tvSync"><span></span></label></div></div>` : ''}
      <div class="remote">
        <div class="rpad">${key('up', '▲', 'u')}${key('left', '◀', 'l')}${key('ok', 'OK', 'ok')}${key('right', '▶', 'r')}${key('down', '▼', 'd')}</div>
        <div class="rrow">${key('back', ic('chevL') + 'Zurück')}${key('home', ic('home') + 'Start')}${key('play', ic('play') + ic('pause'))}</div>
        <div class="rrow">${key('vdown', ic('vol') + '−')}${key('mute', ic('mute'))}${key('vup', ic('vol') + '+')}</div>
      </div>
      <div class="sectiontitle">Apps</div><div class="apps">${(S.tvApps || []).map(a => `<button class="app" data-app="${esc(a[0])}">${esc(a[0])}</button>`).join('')}</div>
      <div class="sub" style="margin-top:8px">Demo – mit Home Assistant werden die Tasten an den Fire TV Stick gesendet.</div>`;
    mount = r => {
      $('#tvOn', r).onchange = e => setDev(d.id, e.target.checked ? { on: true } : { on: false, app: '' });
      const ts = $('#tvSync', r); if (ts) ts.onchange = e => { const sb = DEV.find(x => x.type === 'syncbox' && x.tv === d.id); if (sb) syncSet(sb, e.target.checked); };
      r.querySelectorAll('[data-app]').forEach(b => b.onclick = () => setDev(d.id, { on: true, app: b.dataset.app }));
      r.querySelectorAll('[data-rk]').forEach(b => b.onclick = () => { if (!d.st.on) setDev(d.id, { on: true }); if (b.dataset.rk === 'home') setDev(d.id, { app: '' }); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 160); });
    };
    upd = () => { $('#tvOn').checked = !!d.st.on; const sb = DEV.find(x => x.type === 'syncbox' && x.tv === d.id); if (sb && $('#tvSync')) { $('#tvSync').checked = !!sb.st.sync; $('#tvSyncL').textContent = sb.st.sync ? '· ' + SYNC_MODE[sb.st.mode] : ''; } $$('[data-app]').forEach(b => b.classList.toggle('on', d.st.app === b.dataset.app)); };
  }
  if (d.type === 'meter') {
    h += `<div class="stats"><div class="stat"><span>Leistung jetzt</span><b id="mw"></b></div><div class="stat"><span>Heute</span><b id="mtd"></b></div></div><div class="sub">Demo – echte Werte kommen über Home Assistant.</div>`;
    upd = () => { $('#mw').textContent = fmtW(d.st.w || 0); $('#mtd').textContent = fmt1(d.st.today || 0) + ' kWh'; };
  }
  if (d.type === 'contact') {
    h += `<div class="stats"><div class="stat"><span>Status</span><b data-val="${d.id}"></b></div><div class="stat"><span>Batterie</span><b id="cb"></b></div></div>
      <div class="ctl"><div class="ctlrow"><b>Demo: geöffnet</b><label class="tog"><input type="checkbox" id="cc"><span></span></label></div></div>`;
    mount = r => $('#cc', r).onchange = e => setDev(d.id, { open: e.target.checked });
    upd = () => { $('#cc').checked = !!d.st.open; $('#cb').textContent = d.st.bat + ' %'; };
  }
  h += `<div class="sub" style="text-align:center;margin-top:14px">Demo-Gerät · ${TYPE_NAME[d.type]}</div>`;
  openSheet(h, mount, () => { updateValues($('#sheetBody')); upd && upd(); });
}
function openRoom(rid) {
  const rm = ROOMS[rid]; const devs = DEV.filter(d => d.room === rid && !d.hidden);
  const t = roomTemp(rid);
  let h = shead(rm.outdoor ? 'sun' : 'door', rm.name, `${fmt1(rm.area)} m²${t != null ? ' · ' + fmt1(t) + ' °C' : ''}`);
  h += devs.length ? `<div class="card">${devs.map(devRow).join('')}</div>` : `<div class="sub">Keine Geräte in diesem Raum.</div>`;
  if (devs.some(d => d.type === 'light' || d.type === 'switch')) h += `<button class="btn" id="roomOff" style="width:100%">Alle Lichter im Raum aus</button>`;
  openSheet(h, r => { const b = $('#roomOff', r); if (b) b.onclick = () => devs.forEach(d => (d.type === 'light' || d.type === 'switch') && setDev(d.id, { on: false })); }, () => updateValues($('#sheetBody')));
}
function openWarnings() {
  const w = warnings();
  openSheet(shead('warn', 'Hinweise', w.length + ' offen') + `<div class="card">${w.map(x => `<div class="row" ${x.d ? `data-dev="${x.d.id}"` : 'data-host="1"'}><div class="ricon">${ic(x.d ? devIcon(x.d) : 'server')}</div><div class="rtxt"><b>${esc(x.text)}</b><span>Demo-Hinweis</span></div><span class="chev">${ic('chev')}</span></div>`).join('')}</div>`, r => r.querySelectorAll('[data-host]').forEach(x => x.onclick = () => { closeSheet(); openHost(); }));
}

/* =====================================================================
   Tabs: Räume, Energie, Verlauf, Verwaltung
   ===================================================================== */
function showTab(id) {
  curTab = id;
  $$('.view').forEach(v => v.classList.toggle('active', v.id === id));
  $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === id));
  if ($('#tCur')) tabCur();
  $('#timePop').classList.add('hidden');
  if (id === 'v-plan') { resize(); dirty = true; }
  if (id === 'v-rooms') renderRooms();
  if (id === 'v-energy') renderEnergy();
  if (id === 'v-log') renderLog();
  if (id === 'v-admin') renderAdmin();
  if (id === 'v-tiles') renderTiles();
}
$('#tabbar').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { showTab(b.dataset.tab); tabCur(); setTimeout(() => tabSet(false), 260); } });
/* v0.13: Tab-Leiste eingeklappt – Antippen oder Hochwischen klappt aus, nach Auswahl oder 4 s wieder ein */
let TBT = 0;
function tabSet(o) {
  const t = $('#tabbar'); t.classList.toggle('tb-closed', !o); t.classList.toggle('tb-open', o);
  clearTimeout(TBT); if (o) TBT = setTimeout(() => tabSet(false), 4000);
}
function tabCur() { const b = $('#tabbar .tbtns button.on'); $('#tCur').innerHTML = b ? b.querySelector('svg').outerHTML : ''; }
(() => {
  const t = $('#tabbar'); let y0 = null;
  t.addEventListener('pointerdown', e => { if (t.classList.contains('tb-closed')) { y0 = e.clientY; e.preventDefault(); } });
  t.addEventListener('pointerup', () => { if (y0 != null && t.classList.contains('tb-closed')) tabSet(true); y0 = null; });
  t.addEventListener('touchmove', e => { if (y0 != null && y0 - e.touches[0].clientY > 14) { tabSet(true); y0 = null; } }, { passive: true });
  t.addEventListener('pointerdown', () => { if (t.classList.contains('tb-open')) tabSet(true); });
})();
$$('#tabbar [data-ic]').forEach(i => i.outerHTML = ic(i.dataset.ic));
$$('#tabbar .tbtns button').forEach(b => { const v = b.querySelector('svg'); if (v) { const r = document.createElement('i'); r.className = 'tring'; v.before(r); r.appendChild(v); } });
tabCur();

function renderRooms() {
  const el = $('#roomsList');
  el.innerHTML = FLOOR.rooms.map(rm => {
    const devs = DEV.filter(d => d.room === rm.id && !d.hidden); if (!devs.length) return '';
    const t = roomTemp(rm.id);
    return `<div class="card"><h3>${esc(rm.name)}<small>${t != null ? fmt1(t) + ' °C · ' : ''}${fmt1(rm.area)} m²</small></h3>${devs.map(devRow).join('')}</div>`;
  }).join('');
  bindRows(el); updateValues(el);
}

function todayYield() {
  const n = now(), d0 = new Date(n); d0.setHours(0, 0, 0, 0);
  let kwh = 0; for (let t = d0.getTime(); t < n.getTime(); t += 600000) kwh += pvAt(new Date(t)) / 6 / 1000;
  return kwh;
}
function renderEnergy() {
  const el = $('#energyView');
  el.innerHTML = `
    <div class="tiles">
      <div class="tile"><div class="h">${ic('sun')}Solar jetzt</div><b id="eS"></b><small id="eSy"></small></div>
      <div class="tile"><div class="h">${ic('battery')}Akku</div><b id="eB"></b><div class="bar"><i id="eBb"></i></div></div>
      <div class="tile"><div class="h">${ic('bolt')}Verbrauch</div><b id="eC"></b><small>Wohnung gesamt</small></div>
      <div class="tile"><div class="h">${ic('grid2')}<span id="eGl">Netz</span></div><b id="eG"></b><small id="eGs"></small></div>
    </div>
    <div class="card chartcard"><div class="legend"><span><i style="background:var(--c-solar)"></i>Solar</span><span><i style="background:var(--c-cons)"></i>Verbrauch</span><span style="margin-left:auto">Heute</span></div><div id="chart"></div></div>
    <div class="sectiontitle">Steckdosen</div>
    <div class="card" id="plugList"></div>
    <div class="sub" style="text-align:center">Demo-Werte · echte Daten folgen mit Home Assistant</div>`;
  drawChart(); updateEnergy();
}
function updateEnergy() {
  if (curTab !== 'v-energy' || !$('#eS')) return;
  const s = SOL()?.st || { pv: 0, soc: 0, out: 0 };
  $('#eS').textContent = fmtW(s.pv); $('#eSy').textContent = 'Heute ' + fmt1(todayYield()) + ' kWh';
  $('#eB').textContent = Math.round(s.soc) + ' %'; $('#eBb').style.width = s.soc + '%';
  $('#eC').textContent = fmtW(sim.cons);
  $('#eGl').textContent = sim.grid >= 0 ? 'Netzbezug' : 'Einspeisung';
  $('#eG').textContent = fmtW(Math.abs(sim.grid)); $('#eGs').textContent = `Solarbank gibt ${fmtW(s.out)} ab`;
  const plugs = DEV.filter(d => d.type === 'plug'), max = Math.max(...plugs.map(p => p.st.today), 0.1);
  const h = plugs.map(p => `<div class="row" data-dev="${p.id}"><div class="ricon plug ${p.st.on ? 'on' : ''}">${ic('plug')}</div>
    <div class="rtxt"><b>${esc(p.name)}</b><span>${p.st.on ? fmtW(p.st.w) : 'Aus'} · heute ${fmt1(p.st.today)} kWh</span><div class="bar"><i style="width:${p.st.today / max * 100}%"></i></div></div></div>`).join('');
  const pl = $('#plugList'); pl.innerHTML = h; bindRows(pl);
}
function drawChart() {
  const el = $('#chart'); if (!el) return;
  const w = el.clientWidth || 340, h = 170, pl = 34, pr = 16, pt = 8, pb = 20;
  const n = now(), d0 = new Date(n); d0.setHours(0, 0, 0, 0);
  const hnow = (n - d0) / 3600000;
  const solar = [], cons = [];
  for (let hh = 0; hh <= hnow; hh += 1 / 6) {
    const t = new Date(d0.getTime() + hh * 3600000);
    solar.push([hh, pvAt(t)]); cons.push([hh, consModel(hh, t.getTime() / 1000)]);
  }
  solar.push([hnow, SOL()?.st.pv || 0]); cons.push([hnow, sim.cons]);
  const ymax = Math.max(400, ...solar.map(p => p[1]), ...cons.map(p => p[1])) * 1.1;
  const X = hh => pl + hh / 24 * (w - pl - pr), Y = v => pt + (1 - v / ymax) * (h - pt - pb);
  const path = arr => arr.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
  const step = ymax > 2000 ? 1000 : ymax > 900 ? 500 : 200;
  let grid = '';
  for (let v = 0; v <= ymax; v += step) grid += `<line x1="${pl}" x2="${w - pr}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--line)"/><text x="${pl - 5}" y="${Y(v) + 3.5}" text-anchor="end">${v >= 1000 ? v / 1000 + 'k' : v}</text>`;
  for (const hh of [0, 6, 12, 18, 24]) grid += `<text x="${X(hh)}" y="${h - 5}" text-anchor="middle">${hh}:00</text>`;
  el.innerHTML = `<svg class="chart" width="${w}" height="${h}">${grid}
    <path d="${path(solar)}L${X(hnow)} ${Y(0)}L${X(0)} ${Y(0)}Z" style="fill:var(--c-solar);fill-opacity:.22"/>
    <path d="${path(solar)}" style="fill:none;stroke:var(--c-solar);stroke-width:2"/>
    <path d="${path(cons)}" style="fill:none;stroke:var(--c-cons);stroke-width:2"/>
    <line x1="${X(hnow)}" x2="${X(hnow)}" y1="${pt}" y2="${h - pb}" style="stroke:var(--muted)" stroke-dasharray="3 3"/></svg>`;
}

let logFilter = 'all';
const LOG_F = [['all', 'Alle'], ['switch', 'Schalten'], ['motion', 'Bewegung'], ['hint', 'Hinweise']];
function renderLog() {
  $('#logFilter').innerHTML = LOG_F.map(([k, n]) => `<button data-f="${k}" class="${logFilter === k ? 'on' : ''}">${n}</button>`).join('');
  const items = LOG.filter(l => logFilter === 'all' || l.type === logFilter);
  $('#logList').innerHTML = items.length ? `<div class="card">${items.slice(0, 150).map(l => `<div class="row logrow"><span class="time">${hhmm(l.t)}</span><div class="ricon">${ic(l.icon)}</div><div class="rtxt"><b style="white-space:normal">${esc(l.text)}</b></div></div>`).join('')}</div>` : '<div class="sub">Noch keine Einträge.</div>';
}
$('#logFilter').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { logFilter = b.dataset.f; renderLog(); } });

/* ---------------- Verwaltung ---------------- */
const QA_ICONS = [['sunrise', 'Sonnenaufgang'], ['moon', 'Mond'], ['power', 'Aus'], ['film', 'Kino'], ['home', 'Haus'], ['star', 'Stern'], ['bulb', 'Licht'], ['blinds', 'Rollo']];
const ACT_OPTS = {
  get tv() { return [['', '— nicht ändern'], ['on', 'An'], ['off', 'Aus'], ...(S.tvApps || []).map(a => ['app:' + a[0], a[0] + ' starten'])]; },
  speaker: [['', '— nicht ändern'], ['play', 'Abspielen'], ['pause', 'Pausieren'], ['vol:15', 'Lautstärke 15 %'], ['vol:30', 'Lautstärke 30 %'], ['vol:50', 'Lautstärke 50 %']],
  light: [['', '— nicht ändern'], ['off', 'Aus'], ['on:100', 'An 100 %'], ['on:60', 'An 60 %'], ['on:30', 'An 30 %'], ['on:10', 'An 10 %']],
  switch: [['', '— nicht ändern'], ['on', 'An'], ['off', 'Aus']],
  plug: [['', '— nicht ändern'], ['on', 'An'], ['off', 'Aus']],
  get group() { return ACT_OPTS.light; },
  syncbox: [['', '— nicht ändern'], ['sync:on', 'Sync starten'], ['sync:off', 'Sync stoppen'], ['mode:video', 'Modus Video'], ['mode:music', 'Modus Musik'], ['mode:game', 'Modus Spiel']],
  get coffee() { return [['', '— nicht ändern'], ['brew:fav', 'Favorit brühen (' + (COFFEE_DRINKS.find(x => x[0] === S.coffee.fav) || [, 'Cappuccino'])[1] + ')'], ['on', 'Einschalten'], ['off', 'Ausschalten']]; },
  cover: [['', '— nicht ändern'], ['pos:100', 'Auf'], ['pos:75', '75 % offen'], ['pos:50', '50 % offen'], ['pos:25', '25 % offen'], ['pos:0', 'Zu']],
  thermostat: [['', '— nicht ändern'], ['target:18', '18 °C'], ['target:19', '19 °C'], ['target:20', '20 °C'], ['target:21', '21 °C'], ['target:22', '22 °C'], ['target:23', '23 °C'], ['mode:off', 'Heizung aus']],
};
const opt = (arr, v) => arr.map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('');
function renderAdmin() {
  const el = $('#adminView');
  el.innerHTML = `
  <div class="sectiontitle">Allgemein</div>
  <div class="card">
    <div class="field"><label>App-Name</label><input type="text" id="aName" value="${esc(S.appName)}"></div>
    <div class="field"><label>Darstellung</label><select id="aTheme">${opt(THEME_MODES, S.themeMode || 'auto')}</select></div>
    <div class="note" style="border-top:0;padding-top:0">Gilt für „Schlicht &amp; modern“. „Immer dunkel“ dämpft auch den Grundriss tagsüber.</div>
    <div class="field"><label>Design</label><select id="aStyle">${opt(THEME_OPTS.map(t => [t[0], t[1]]), S.style)}</select></div>
    <div class="field"><label>Uhrzeit testen</label><label class="tog"><input type="checkbox" id="aTT" ${S.testTime.on ? 'checked' : ''}><span></span></label></div>
  </div>
  <div class="sectiontitle">Standort (für den Sonnenstand)</div>
  <div class="card">
    <div class="field"><label>Ort</label><input type="text" id="aOrt" value="${esc(S.ortName)}"></div>
    <div class="field"><label>Breitengrad</label><input type="number" step="0.0001" id="aLat" value="${S.lat}"></div>
    <div class="field"><label>Längengrad</label><input type="number" step="0.0001" id="aLon" value="${S.lon}"></div>
    <div class="field"><button class="btn" id="aGeo" style="width:100%">${ic('pin')} Aktuellen Standort verwenden</button></div>
  </div>
  <div class="sectiontitle">Statusleiste</div>
  <div class="card">${Object.entries(STATUS_DEF).map(([k, d]) => `<label class="check"><input type="checkbox" data-stat="${k}" ${S.status.includes(k) ? 'checked' : ''}>${ic(d.ic)}<span>${d.name}</span></label>`).join('')}</div>
  <div class="sectiontitle">Schnellaktionen</div>
  <div class="card">${S.quick.map((q, i) => `<div class="row" data-qe="${i}"><div class="ricon">${ic(q.icon)}</div><div class="rtxt"><b>${esc(q.name)}</b><span>${Object.values(q.acts || {}).filter(Boolean).length} Geräte</span></div><span class="chev">${ic('chev')}</span></div>`).join('')}
    <div class="row" id="qNew"><div class="ricon">${ic('plus')}</div><div class="rtxt"><b>Neue Schnellaktion</b></div></div></div>
  <div class="sectiontitle">Geräte</div>
  <div class="card">${DEV.filter(d => d.type !== 'group').map(d => `<div class="row" data-de="${d.id}"><div class="ricon">${ic(devIcon(d))}</div><div class="rtxt"><b>${esc(d.name)}</b><span>${roomName(d.room)} · ${d.brand}${d.hidden ? ' · ausgeblendet' : ''}</span></div><span class="chev">${ic('chev')}</span></div>`).join('')}
    <div class="row" id="dNew"><div class="ricon">${ic('plus')}</div><div class="rtxt"><b>Gerät hinzufügen</b></div></div>
    <div class="row" id="dEditPlan"><div class="ricon">${ic('pencil')}</div><div class="rtxt"><b>Im Grundriss verschieben</b><span>Bearbeiten-Modus öffnen</span></div></div></div>
  <div class="sectiontitle">Grundriss</div>
  <div class="card"><div class="row"><div class="ricon">${ic('home')}</div><div class="rtxt"><b>Wohnung</b><span>1 Etage · ${FLOOR.rooms.length} Bereiche</span></div></div>
    <div class="note">Grundriss-Editor, weitere Etagen und Import deines LiDAR-Scans kommen in Version 0.2.</div></div>
  <div class="sectiontitle">Home Assistant</div>
  <div class="card">
    <div class="field"><label>Demo-Modus</label><label class="tog"><input type="checkbox" checked disabled><span></span></label></div>
    <div class="field col"><label>Adresse</label><input type="url" id="aHaUrl" placeholder="https://ha.deine-domain.de" value="${esc(S.ha.url)}"></div>
    <div class="field col"><label>Zugriffstoken</label><input type="password" id="aHaTok" placeholder="Langlebiges Zugriffstoken" value="${esc(S.ha.token)}"></div>
    <div class="note">Die Verbindung wird erst nach der Home-Assistant-Einrichtung aktiv. Bis dahin laufen alle Geräte als Demo.</div>
  </div>
  ${adminExtra()}
  <div class="sectiontitle">Sicherheit</div>
  <div class="card"><div class="row" id="aPin"><div class="ricon">${ic('lock')}</div><div class="rtxt"><b>PIN ändern</b><span>Wird bei jedem Öffnen abgefragt</span></div><span class="chev">${ic('chev')}</span></div></div>
  <div class="sectiontitle">Daten</div>
  <div class="card">
    <div class="row" id="aExp"><div class="ricon">${ic('download')}</div><div class="rtxt"><b>Einstellungen exportieren</b><span>Geräte, Positionen, Schnellaktionen (ohne PIN)</span></div></div>
    <div class="row" id="aImp"><div class="ricon">${ic('upload')}</div><div class="rtxt"><b>Einstellungen importieren</b><span>Aus einer exportierten Datei</span></div></div>
    <input type="file" id="aImpFile" accept=".json,application/json" class="hidden">
    <div class="field"><button class="btn danger" id="aReset" style="width:100%">Alle Einstellungen zurücksetzen</button></div>
    <div class="note">Zurücksetzen stellt auch gelöschte Standardgeräte wieder her. Die PIN bleibt erhalten.</div></div>
  <div class="sectiontitle">Diagnose</div>
  <div class="card"><div class="field"><label>Berührungspunkte anzeigen</label><label class="tog"><input type="checkbox" id="aTouch" ${touchDebug ? 'checked' : ''}><span></span></label></div>
    <div class="note">Zeigt einen roten Punkt genau dort, wo das iPhone deine Berührung erkennt. Hilft, falls Tippflächen nicht zu den Knöpfen passen.</div></div>
  <div class="foot">${esc(S.appName)} · Version ${VERSION} (Demo)</div>`;

  const save = () => { saveSettings(); renderHeader(); renderChips(); renderQuick(); };
  $('#aName').onchange = e => { S.appName = e.target.value.trim() || 'SmartHome'; save(); };
  $('#aTheme').onchange = e => { S.themeMode = e.target.value; save(); applyTheme(); };
  $('#aStyle').onchange = e => { S.style = e.target.value; save(); applyTheme(true); };
  $('#aTT').onchange = e => { S.testTime.on = e.target.checked; save(); updateScene(); refresh(); };
  $('#aOrt').onchange = e => { S.ortName = e.target.value; save(); };
  $('#aLat').onchange = e => { S.lat = +e.target.value || 0; save(); updateScene(); refresh(); };
  $('#aLon').onchange = e => { S.lon = +e.target.value || 0; save(); updateScene(); refresh(); };
  $('#aGeo').onclick = () => {
    if (!navigator.geolocation) return toast('Standort nicht verfügbar');
    navigator.geolocation.getCurrentPosition(p => { S.lat = +p.coords.latitude.toFixed(4); S.lon = +p.coords.longitude.toFixed(4); S.ortName = 'Aktueller Standort'; save(); updateScene(); renderAdmin(); toast('Standort übernommen'); },
      () => toast('Standort wurde nicht freigegeben'));
  };
  el.querySelectorAll('[data-stat]').forEach(c => c.onchange = () => {
    S.status = Object.keys(STATUS_DEF).filter(k => el.querySelector(`[data-stat="${k}"]`).checked); save();
  });
  el.querySelectorAll('[data-qe]').forEach(r => r.onclick = () => editQuick(+r.dataset.qe));
  $('#qNew').onclick = () => { S.quick.push({ id: 'q_' + Date.now(), name: 'Neue Aktion', icon: 'star', acts: {} }); save(); editQuick(S.quick.length - 1); };
  el.querySelectorAll('[data-de]').forEach(r => r.onclick = () => editDevice(r.dataset.de));
  $('#dNew').onclick = () => addDevice();
  $('#dEditPlan').onclick = () => startEdit();
  $('#aPin').onclick = () => changePin();
  bindAdminExtra(el, save);
  $('#aTouch').onchange = e => { touchDebug = e.target.checked; };
  $('#aExp').onclick = () => exportSettings();
  $('#aImp').onclick = () => $('#aImpFile').click();
  $('#aImpFile').onchange = e => { const f = e.target.files[0]; if (f) importSettings(f); e.target.value = ''; };
  $('#aHaUrl').onchange = e => { S.ha.url = e.target.value.trim(); saveSettings(); };
  $('#aHaTok').onchange = e => { S.ha.token = e.target.value.trim(); saveSettings(); };
  $('#aReset').onclick = () => {
    if (!confirm('Alle Einstellungen auf die Standardwerte zurücksetzen?')) return;
    const pin = S.pin;
    try { localStorage.removeItem(LS); } catch (e) {}
    loadSettings(); S.pin = pin; BY = {}; rebuild(); save(); renderAdmin(); updateScene(); toast('Zurückgesetzt');
  };
}
function editQuick(i) {
  const q = S.quick[i];
  const groups = ['group', 'light', 'switch', 'cover', 'thermostat', 'plug', 'speaker', 'tv', 'coffee', 'syncbox'];
  let h = shead(q.icon, 'Schnellaktion', 'Was soll geschaltet werden?');
  h += `<div class="card"><div class="field"><label>Name</label><input type="text" id="qName" value="${esc(q.name)}"></div>
    <div class="field"><label>Symbol</label><select id="qIcon">${opt(QA_ICONS, q.icon)}</select></div></div>`;
  for (const g of groups) {
    const devs = DEV.filter(d => d.type === g && !d.measure && !(g === 'group' && d.hidden)); if (!devs.length) continue;
    h += `<div class="sectiontitle">${TYPE_NAME[g]}${g === 'light' ? ' (Hue)' : ''}</div><div class="card">${devs.map(d => `<div class="field"><label>${esc(d.name)} <span class="sub">· ${roomName(d.room)}</span></label><select data-act="${d.id}">${opt(ACT_OPTS[g], q.acts?.[d.id] || '')}</select></div>`).join('')}</div>`;
  }
  h += `<div class="btnrow" style="margin-top:6px"><button class="btn primary" id="qTest">Jetzt ausführen</button><button class="btn danger" id="qDel">Löschen</button></div>`;
  openSheet(h, r => {
    const save = () => { saveSettings(); renderQuick(); };
    $('#qName', r).onchange = e => { q.name = e.target.value.trim() || 'Aktion'; save(); };
    $('#qIcon', r).onchange = e => { q.icon = e.target.value; save(); };
    r.querySelectorAll('[data-act]').forEach(s => s.onchange = () => { q.acts = q.acts || {}; if (s.value) q.acts[s.dataset.act] = s.value; else delete q.acts[s.dataset.act]; save(); });
    $('#qTest', r).onclick = () => runQuick(q);
    $('#qDel', r).onclick = () => { if (!confirm(`„${q.name}“ löschen?`)) return; S.quick.splice(i, 1); save(); closeSheet(); renderAdmin(); };
  });
  $('#sheet').addEventListener('transitionend', () => { if (!$('#sheet').classList.contains('on') && curTab === 'v-admin') renderAdmin(); }, { once: true });
}
const BRANDS = ['Philips Hue', 'Bseed', 'Refoss', 'Eightree', 'Shelly', 'Sonoff', 'Eufy', 'Anker', 'Sonos', 'Amazon', 'Sonstige'];
const NEW_TYPES = ['light', 'switch', 'cover', 'thermostat', 'plug', 'motion', 'presence', 'contact', 'camera', 'solar', 'speaker', 'satellite', 'tv', 'meter'];
const TYPE_DEF = {
  light: { brand: 'Philips Hue', model: 'Lampe', radius: 3, st: { on: false, bri: 80, color: '#ffe0b5' } },
  switch: { brand: 'Bseed', model: 'Lichtschalter', radius: 2.6, watt: 20, st: { on: false } },
  cover: { brand: 'Bseed', model: 'Rollladen-Schalter', st: { pos: 100, target: 100 } },
  thermostat: { brand: 'Refoss', model: 'Thermostat', st: { mode: 'heat', target: 21, cur: 20.6, floor: 24 } },
  plug: { brand: 'Eightree', model: 'Steckdose', watt: 40, st: { on: false, w: 0, today: 0 } },
  motion: { brand: 'Philips Hue', model: 'Motion Sensor', st: { motion: false, last: null, temp: 21, lux: 20, bat: 100 } },
  presence: { brand: 'Sonoff', model: 'Präsenzmelder', st: { occ: false, since: null } },
  contact: { brand: 'Sonstige', model: 'Kontakt', st: { open: false, bat: 100 } },
  camera: { brand: 'Eufy', model: 'Kamera', st: { online: true, last: null } },
  solar: { brand: 'Anker', model: 'Solix', st: { pv: 0, soc: 50, out: 200, today: 0 } },
  speaker: { brand: 'Sonos', model: 'Lautsprecher', st: { playing: false, vol: 25, muted: false, idx: 0, pos: 0, group: null } },
  satellite: { brand: 'Sonos', model: 'Surround', role: 'sl', st: {} },
  tv: { brand: 'Amazon', model: 'Fire TV Stick', tvSize: 55, mount: 'sb', face: 'S', st: { on: false, app: '' } },
  meter: { brand: 'Shelly', model: 'PM Mini Gen4', kwh: 1, st: { w: 0, today: 0 } },
};
const WINDOWS = () => FLOOR.walls.filter(w => w.id).map(w => [w.id, (roomAt((w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2 + (w.face === 'S' ? -0.4 : 0.4))?.name || '') + (w.kind === 'glassdoor' ? ' · Terrassentür' : ' · Fenster')]);
function roomCenter(rid) {
  const q = ROOMS[rid].rects.reduce((a, b) => (b[2] - b[0]) * (b[3] - b[1]) > (a[2] - a[0]) * (a[3] - a[1]) ? b : a);
  return [(q[0] + q[2]) / 2 + (Math.random() - 0.5) * 0.6, (q[1] + q[3]) / 2 + (Math.random() - 0.5) * 0.6];
}
function rebuild() { buildDevices(); for (const d of DEV) if (d.type === 'tv') tvClamp(d); buildOverlay(); sim.cons = consumption(); refresh(); if (curTab === 'v-admin') renderAdmin(); }

function editDevice(id) {
  const d = BY[id]; if (!d) return;
  const isLight = d.type === 'light';
  const h = shead(devIcon(d), d.name, `${TYPE_NAME[d.type]} · ${d.brand}`) + `
    <div class="card">
      <div class="field"><label>Name</label><input type="text" id="dName" value="${esc(d.name)}"></div>
      <div class="field"><label>Raum</label><select id="dRoom">${opt(FLOOR.rooms.map(r => [r.id, r.name]), d.room)}</select></div>
      ${posRoom(d) && posRoom(d).id !== d.room ? `<div class="field roomhint"><label>Liegt im Grundriss in <b>${esc(posRoom(d).name)}</b></label><button class="btn primary" id="dHintYes" data-r="${posRoom(d).id}" style="flex:none;padding:8px 12px">Übernehmen</button></div>` : ''}
      <div class="field"><label>Marke</label><select id="dBrand">${opt(BRANDS.map(b => [b, b]), BRANDS.includes(d.brand) ? d.brand : 'Sonstige')}</select></div>
      ${isLight ? `<div class="field"><label>Farbig (sonst nur Weißtöne)</label><label class="tog"><input type="checkbox" id="dColor" ${d.color ? 'checked' : ''}><span></span></label></div>` : ''}
      ${d.type === 'tv' ? `<div class="field"><label>Größe</label><select id="dTvS">${opt(TV_SIZES.map(z => [String(z), z + ' Zoll']), String(d.tvSize || 55))}</select></div>
        <div class="field"><label>Aufstellung</label><select id="dTvM">${opt([['sb', 'Sideboard'], ['hsb', 'Hohes Sideboard'], ['wall', 'An der Wand']], d.mount || 'sb')}</select></div>
        <div class="field"><label>Bildschirm zeigt nach</label><select id="dTvF">${opt([['N', 'Norden (oben)'], ['E', 'Osten (rechts)'], ['S', 'Süden (unten)'], ['W', 'Westen (links)']], tvFace(d))}</select></div><div class="sub" style="padding:0 16px 10px">Im Bearbeiten-Modus drehst du ihn auch mit dem Knopf neben dem Fernseher.</div>` : ''}
      ${d.type === 'meter' ? `<div class="field"><label>Demo: Ø kWh pro Tag</label><input type="number" step="0.1" id="dKwh" value="${d.kwh ?? 1}" style="max-width:70px"></div>` : ''}
      ${d.type === 'satellite' ? `<div class="field"><label>Rolle</label><select id="dRole">${opt(Object.entries(ROLE), d.role)}</select></div><div class="field"><label>Gehört zu</label><select id="dPar">${opt(DEV.filter(x => x.home).map(x => [x.id, x.name + ' · ' + roomName(x.room)]), d.parent)}</select></div>` : ''}
      ${d.type === 'contact' ? `<div class="field"><label>Gehört zu</label><select id="dLink">${opt([['', '— nichts'], ...WINDOWS().map(w => ['w:' + w[0], w[1]]), ...FLOOR.doors.map((x, i) => ['d:' + i, doorName(i)])], d.door != null ? 'd:' + d.door : d.window ? 'w:' + d.window : '')}</select></div>` : ''}
      ${d.type === 'cover' ? `<div class="field"><label>Fenster</label><select id="dWin">${opt([['', '— keins'], ...WINDOWS()], d.window || '')}</select></div>` : ''}
      ${d.type === 'plug' ? `<div class="field"><label>Nur messen<br><span class="sub">Schalten gesperrt, nie bei „Alles aus“</span></label><label class="tog"><input type="checkbox" id="dMeas" ${d.measure ? 'checked' : ''}><span></span></label></div>` : ''}
      ${d.type === 'syncbox' ? `<div class="field"><label>Fernseher</label><select id="dSbTv">${opt([['', '— keiner'], ...DEV.filter(x => x.type === 'tv').map(x => [x.id, x.name + ' · ' + roomName(x.room)])], d.tv || '')}</select></div>
        <div class="sub" style="padding:8px 16px 2px">Sync-Lampen</div>${DEV.filter(x => x.type === 'light').map(x => `<label class="check"><input type="checkbox" data-sbl="${x.id}" ${(d.lights || []).includes(x.id) ? 'checked' : ''}>${ic('bulb')}<span>${esc(x.name)} · ${roomName(x.room)}</span></label>`).join('')}` : ''}
      ${d.type === 'coffee' ? `<div class="field"><label>Mess-Steckdose</label><select id="dPlug">${opt([['', '— keine'], ...DEV.filter(x => x.type === 'plug').map(x => [x.id, x.name + ' · ' + roomName(x.room)])], d.plug || '')}</select></div>` : ''}
      <div class="field"><label>Im Grundriss anzeigen</label><label class="tog"><input type="checkbox" id="dShow" ${d.hidden ? '' : 'checked'}><span></span></label></div>
    </div>
    <div class="btnrow"><button class="btn primary" id="dPlace">${ic('pin')} Verschieben</button><button class="btn danger" id="dDel">${ic('trash')} Löschen</button></div>`;
  openSheet(h, r => {
    const o = () => (S.devices[id] = S.devices[id] || {});
    $('#dName', r).onchange = e => { d.name = o().name = e.target.value.trim() || d.name; saveSettings(); rebuild(); };
    $('#dRoom', r).onchange = e => { o().room = e.target.value; saveSettings(); rebuild(); editDevice(id); };
    const hr = $('#dHintYes', r); if (hr) hr.onclick = () => { assignRoom(BY[id], hr.dataset.r); editDevice(id); };
    $('#dBrand', r).onchange = e => { o().brand = e.target.value; saveSettings(); rebuild(); };
    const c = $('#dColor', r); if (c) c.onchange = e => { o().color = e.target.checked; saveSettings(); rebuild(); };
    for (const [id2, k, num] of [['dTvS', 'tvSize', 1], ['dTvM', 'mount'], ['dTvF', 'face']]) { const x = $('#' + id2, r); if (x) x.onchange = e => { o()[k] = num ? +e.target.value : e.target.value; d[k] = o()[k]; tvClamp(d); o().x = +d.x.toFixed(2); o().y = +d.y.toFixed(2); saveSettings(); rebuild(); }; }
    const lk = $('#dLink', r); if (lk) lk.onchange = e => { const v = e.target.value; o().door = v.startsWith('d:') ? +v.slice(2) : null; o().window = v.startsWith('w:') ? v.slice(2) : null; saveSettings(); rebuild(); };
    const kw = $('#dKwh', r); if (kw) kw.onchange = e => { o().kwh = Math.max(0, +e.target.value || 0); saveSettings(); rebuild(); };
    const dr = $('#dRole', r); if (dr) dr.onchange = e => { o().role = e.target.value; saveSettings(); rebuild(); };
    const dp = $('#dPar', r); if (dp) dp.onchange = e => { o().parent = e.target.value; saveSettings(); rebuild(); };
    const w = $('#dWin', r); if (w) w.onchange = e => { o().window = e.target.value || null; saveSettings(); rebuild(); };
    $('#dShow', r).onchange = e => { o().hidden = !e.target.checked; saveSettings(); rebuild(); };
    const ms = $('#dMeas', r); if (ms) ms.onchange = e => { o().measure = e.target.checked; if (e.target.checked) { BY[id].st.on = true; for (const q of S.quick) if (q.acts) delete q.acts[id]; } saveSettings(); rebuild(); };
    const sbt = $('#dSbTv', r); if (sbt) sbt.onchange = e => { o().tv = e.target.value; saveSettings(); rebuild(); };
    r.querySelectorAll('[data-sbl]').forEach(c => c.onchange = () => { if (BY[id].st.sync) syncSet(BY[id], false, true); o().lights = [...r.querySelectorAll('[data-sbl]')].filter(x => x.checked).map(x => x.dataset.sbl); saveSettings(); rebuild(); });
    const pl = $('#dPlug', r); if (pl) pl.onchange = e => { o().plug = e.target.value; saveSettings(); rebuild(); };
    $('#dPlace', r).onclick = () => startEdit(id);
    $('#dDel', r).onclick = () => deleteDevice(id);
  });
  $('#sheet').addEventListener('transitionend', () => { if (!$('#sheet').classList.contains('on') && curTab === 'v-admin') renderAdmin(); }, { once: true });
}
function deleteDevice(id) {
  const d = BY[id];
  if (!confirm(`„${d.name}“ (${roomName(d.room)}) löschen?`)) return;
  if (DEVICES.some(x => x.id === id)) S.deleted.push(id);
  else S.customDevices = S.customDevices.filter(x => x.id !== id);
  delete S.devices[id];
  for (const q of S.quick) if (q.acts) delete q.acts[id];
  saveSettings(); closeSheet(); if (placing === id) placing = null; rebuild(); if (editMode) editBanner();
  toast('Gerät gelöscht');
}
function addDevice() {
  const types = NEW_TYPES.map(t => [t, TYPE_NAME[t]]);
  const h = shead('plus', 'Gerät hinzufügen', 'Dummy-Gerät für die Planung') + `
    <div class="card">
      <div class="field"><label>Typ</label><select id="nType">${opt(types, 'light')}</select></div>
      <div class="field"><label>Marke</label><select id="nBrand">${opt(BRANDS.map(b => [b, b]), 'Philips Hue')}</select></div>
      <div class="field"><label>Name</label><input type="text" id="nName" value="Licht"></div>
      <div class="field"><label>Raum</label><select id="nRoom">${opt(FLOOR.rooms.map(r => [r.id, r.name]), 'wohnen')}</select></div>
      <div class="field" id="nWinRow" style="display:none"><label>Fenster</label><select id="nWin">${opt([['', '— keins'], ...WINDOWS()], '')}</select></div>
      <div class="field" id="nSatRow" style="display:none"><label>Rolle</label><select id="nRole">${opt(Object.entries(ROLE), 'sl')}</select><select id="nPar">${opt(DEV.filter(x => x.home).map(x => [x.id, x.name + ' · ' + roomName(x.room)]), (DEV.find(x => x.home) || {}).id)}</select></div>
    </div>
    <button class="btn primary" id="nGo" style="width:100%">Hinzufügen &amp; im Grundriss platzieren</button>`;
  openSheet(h, r => {
    let nameTouched = false;
    $('#nName', r).oninput = () => nameTouched = true;
    $('#nType', r).onchange = e => {
      const t = e.target.value;
      $('#nBrand', r).value = TYPE_DEF[t].brand;
      if (!nameTouched) $('#nName', r).value = TYPE_NAME[t];
      $('#nWinRow', r).style.display = t === 'cover' ? '' : 'none';
      $('#nSatRow', r).style.display = t === 'satellite' ? '' : 'none';
    };
    $('#nGo', r).onclick = () => {
      const t = $('#nType', r).value, room = $('#nRoom', r).value, def = deep(TYPE_DEF[t]);
      const [x, y] = roomCenter(room);
      const dev = Object.assign(def, {
        id: 'u_' + Date.now().toString(36), type: t, name: $('#nName', r).value.trim() || TYPE_NAME[t],
        room, x: +x.toFixed(2), y: +y.toFixed(2), brand: $('#nBrand', r).value });
      if (t === 'light') dev.color = dev.brand === 'Philips Hue';
      if (t === 'cover') dev.window = $('#nWin', r).value || null;
      if (t === 'satellite') { dev.role = $('#nRole', r).value; dev.parent = $('#nPar', r).value; if (!dev.parent) return toast('Erst eine Soundbar mit Heimkino anlegen'); }
      S.customDevices.push(dev); saveSettings(); rebuild();
      startEdit(dev.id); toast(`${dev.name} hinzugefügt`);
    };
  });
}

/* ---------------- Export / Import ---------------- */
async function exportSettings() {
  const data = Object.assign({}, S); delete data.pin;
  const txt = JSON.stringify({ app: 'smarthome', version: VERSION, exported: new Date().toISOString(), settings: data }, null, 2);
  const name = `smarthome-einstellungen-${new Date().toISOString().slice(0, 10)}.json`;
  try {
    const file = new File([txt], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function importSettings(file) {
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const j = JSON.parse(fr.result); const data = j.settings || j;
      if (!data || typeof data !== 'object' || !Array.isArray(data.quick)) throw new Error('format');
      if (!confirm('Einstellungen aus der Datei übernehmen? Die aktuellen Einstellungen werden ersetzt (die PIN bleibt).')) return;
      const pin = S.pin; S = Object.assign(deep(DEFAULTS), data); S.pin = pin;
      saveSettings(); loadSettings(); BY = {}; rebuild(); renderQuick(); renderHeader(); updateScene(); toast('Einstellungen importiert');
    } catch (e) { toast('Datei konnte nicht gelesen werden'); }
  };
  fr.readAsText(file);
}

/* ---------------- Toast & Refresh ---------------- */
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1800); }
let refQ = false;
function refresh() {
  dirty = true;
  if (refQ) return; refQ = true;
  requestAnimationFrame(() => {
    refQ = false;
    groupSync(); renderHeader(); renderChips(); updateBadges();
    if (sheetUpdate) sheetUpdate();
    if (curTab === 'v-rooms') updateValues($('#roomsList'));
    if (curTab === 'v-energy') updateEnergy();
    if (curTab === 'v-tiles') updateTiles();
  });
}

/* =====================================================================
   PIN-Sperre – bei jedem Öffnen
   ===================================================================== */
const SHA_K = new Uint32Array(64), SHA_H = new Uint32Array(8);
(function () {
  const frac = x => ((x - Math.floor(x)) * 4294967296) >>> 0;
  let n = 2, i = 0;
  while (i < 64) {
    let prime = true; for (let f = 2; f * f <= n; f++) if (n % f === 0) { prime = false; break; }
    if (prime) { if (i < 8) SHA_H[i] = frac(Math.pow(n, 1 / 2)); SHA_K[i++] = frac(Math.pow(n, 1 / 3)); }
    n++;
  }
})();
function sha256(msg) {
  const H = new Uint32Array(SHA_H), bytes = new TextEncoder().encode(msg);
  const l = bytes.length, bl = ((l + 9 + 63) >> 6) << 6, buf = new Uint8Array(bl);
  buf.set(bytes); buf[l] = 0x80;
  const dv = new DataView(buf.buffer); dv.setUint32(bl - 4, (l * 8) >>> 0); dv.setUint32(bl - 8, Math.floor(l / 0x20000000));
  const w = new Uint32Array(64);
  for (let o = 0; o < bl; o += 64) {
    for (let t = 0; t < 16; t++) w[t] = dv.getUint32(o + t * 4);
    for (let t = 16; t < 64; t++) {
      const a = w[t - 15], b = w[t - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const t1 = (h + S1 + ((e & f) ^ (~e & g)) + SHA_K[t] + w[t]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  return [...H].map(x => x.toString(16).padStart(8, '0')).join('');
}
function hashPin(pin, salt) { let h = salt + ':' + pin; for (let i = 0; i < 4000; i++) h = sha256(h + salt); return h; }
const LOCK_LS = 'wohnwerk.lock.v1';
const lockState = () => { try { return JSON.parse(localStorage.getItem(LOCK_LS) || '{}'); } catch (e) { return {}; } };
const setLockState = o => { try { localStorage.setItem(LOCK_LS, JSON.stringify(o)); } catch (e) {} };

const PAD = { mode: null, buf: '', first: null, cancel: false };
const lockEl = document.createElement('div');
lockEl.id = 'lock'; lockEl.className = 'lock hidden';
lockEl.innerHTML = `<div class="lockin">
  <div class="lic">${ic('lock')}</div>
  <h2 id="lkTitle"></h2><div class="sub" id="lkSub"></div>
  <div class="dots" id="lkDots"></div><div class="lkerr" id="lkErr"></div>
  <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}
    <button data-k="x" class="ghost" id="lkCancel">Abbr.</button><button data-k="0">0</button><button data-k="b" class="ghost">${ic('back')}</button></div>
  <button class="lkok" id="lkOk">Weiter</button>
  <button class="lklink" id="lkForgot">PIN vergessen?</button>
</div>`;
document.body.appendChild(lockEl);

function showPad(mode, opts = {}) {
  PAD.mode = mode; PAD.buf = ''; PAD.cancel = !!opts.cancel;
  if (mode === 'setup') PAD.first = null;
  const T = {
    unlock: [S.appName, 'PIN eingeben'],
    old: ['PIN ändern', 'Aktuelle PIN eingeben'],
    setup: [opts.cancel ? 'Neue PIN' : 'PIN festlegen', '4 bis 6 Ziffern'],
    confirm: ['PIN bestätigen', 'Noch einmal eingeben'],
  }[mode];
  $('#lkTitle').textContent = T[0]; $('#lkSub').textContent = T[1];
  $('#lkErr').textContent = opts.err || '';
  $('#lkForgot').classList.toggle('inv', mode !== 'unlock');
  $('#lkCancel').style.visibility = PAD.cancel ? 'visible' : 'hidden';
  lockEl.classList.remove('hidden');
  document.activeElement?.blur?.();
  padDraw(); lockoutTick();
}
function padDraw() {
  const n = PAD.mode === 'unlock' || PAD.mode === 'old' ? (S.pin?.len || 4) : PAD.mode === 'confirm' ? PAD.first.length : Math.max(4, PAD.buf.length);
  $('#lkDots').innerHTML = Array.from({ length: PAD.mode === 'setup' ? 6 : n }, (_, i) =>
    `<i class="${i < PAD.buf.length ? 'f' : ''} ${PAD.mode === 'setup' && i >= 4 ? 'opt' : ''}"></i>`).join('');
  $('#lkOk').classList.toggle('inv', PAD.mode !== 'setup');
  $('#lkOk').disabled = PAD.buf.length < 4;
}
let lockTimer = null;
function lockoutTick() {
  clearInterval(lockTimer);
  const upd = () => {
    const st = lockState(), left = Math.ceil(((st.until || 0) - Date.now()) / 1000);
    const blocked = (PAD.mode === 'unlock' || PAD.mode === 'old') && left > 0;
    lockEl.classList.toggle('blocked', blocked);
    if (blocked) $('#lkErr').textContent = `Zu viele Fehlversuche – warte ${left >= 60 ? Math.ceil(left / 60) + ' min' : left + ' s'}`;
    else if (lockEl.classList.contains('wasblocked')) { $('#lkErr').textContent = ''; }
    lockEl.classList.toggle('wasblocked', blocked);
    if (!blocked) clearInterval(lockTimer);
  };
  upd(); lockTimer = setInterval(upd, 1000);
}
function padKey(k) {
  if (lockEl.classList.contains('blocked')) return;
  if (k === 'x') { if (PAD.cancel) hidePad(); return; }
  if (k === 'b') { PAD.buf = PAD.buf.slice(0, -1); padDraw(); return; }
  if (k === 'ok') { if (PAD.mode === 'setup' && PAD.buf.length >= 4) { PAD.first = PAD.buf; showPad('confirm', { cancel: PAD.cancel }); } return; }
  if (!/^\d$/.test(k) || PAD.buf.length >= 6) return;
  PAD.buf += k; $('#lkErr').textContent = ''; padDraw();
  if ((PAD.mode === 'unlock' || PAD.mode === 'old') && PAD.buf.length === S.pin.len) setTimeout(checkPin, 120);
  if (PAD.mode === 'setup' && PAD.buf.length === 6) setTimeout(() => padKey('ok'), 120);
  if (PAD.mode === 'confirm' && PAD.buf.length === PAD.first.length) setTimeout(confirmPin, 120);
}
function shake(msg) {
  $('#lkErr').textContent = msg; PAD.buf = ''; padDraw();
  const d = $('#lkDots'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake');
  navigator.vibrate?.(120);
}
function checkPin() {
  if (hashPin(PAD.buf, S.pin.salt) === S.pin.hash) {
    setLockState({ fails: 0, until: 0 });
    if (PAD.mode === 'old') showPad('setup', { cancel: true }); else hidePad();
    return;
  }
  const st = lockState(); st.fails = (st.fails || 0) + 1;
  if (st.fails >= 5) st.until = Date.now() + Math.min(900, 30 * Math.pow(2, st.fails - 5)) * 1000;
  setLockState(st);
  shake(st.fails >= 5 ? '' : `Falsche PIN (${5 - st.fails} Versuche bis zur Wartezeit)`);
  lockoutTick();
}
function confirmPin() {
  if (PAD.buf !== PAD.first) { showPad('setup', { cancel: PAD.cancel, err: 'Die PINs stimmen nicht überein – bitte neu festlegen' }); return; }
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  const changed = !!S.pin;
  S.pin = { salt, hash: hashPin(PAD.buf, salt), len: PAD.buf.length }; saveSettings();
  setLockState({ fails: 0, until: 0 });
  hidePad(); toast(changed ? 'PIN geändert' : 'PIN festgelegt');
}
function hidePad() { lockEl.classList.add('hidden'); PAD.mode = null; PAD.buf = ''; resetGestures(); }
function lockNow() { if (S.pin && PAD.mode !== 'setup' && PAD.mode !== 'confirm') showPad('unlock'); }
function changePin() { showPad('old', { cancel: true }); }
// Tasten reagieren sofort beim Berühren (kein Verzögern, kein Doppeltipp-Zoom, kein Springen)
lockEl.addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-k]');
  if (b) { e.preventDefault(); b.classList.add('down'); padKey(b.dataset.k); return; }
  if (e.target.closest('#lkOk')) { e.preventDefault(); padKey('ok'); }
});
const keyUp = () => lockEl.querySelectorAll('.down').forEach(b => b.classList.remove('down'));
lockEl.addEventListener('pointerup', keyUp); lockEl.addEventListener('pointercancel', keyUp); lockEl.addEventListener('pointerleave', keyUp);
lockEl.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
lockEl.addEventListener('dblclick', e => e.preventDefault());
$('#lkForgot').onclick = () => {
  if (!confirm('PIN vergessen?\n\nDann wird die App auf diesem Gerät komplett zurückgesetzt – alle Einstellungen, Geräte-Positionen und Schnellaktionen gehen verloren (außer du hast sie exportiert).')) return;
  try { localStorage.removeItem(LS); localStorage.removeItem(LOCK_LS); } catch (e) {}
  location.reload();
};
document.addEventListener('keydown', e => {
  if (lockEl.classList.contains('hidden')) return;
  if (/^\d$/.test(e.key)) padKey(e.key); else if (e.key === 'Backspace') padKey('b'); else if (e.key === 'Enter') padKey('ok');
});
document.addEventListener('visibilitychange', () => { if (document.hidden) lockNow(); });
window.addEventListener('pageshow', e => { if (e.persisted) lockNow(); });

/* ---------------- iPhone: Tippflächen stabil halten ----------------
   iOS verschiebt manchmal die Seite (z. B. nach Tastatur oder Zoom), dann passen
   Anzeige und Tippflächen nicht mehr zusammen. Die Seite wird darum immer auf 0 gehalten. */
function resetScroll() {
  if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  if (document.scrollingElement && document.scrollingElement.scrollTop) document.scrollingElement.scrollTop = 0;
}
window.addEventListener('scroll', resetScroll, { passive: true });
document.addEventListener('focusout', () => { setTimeout(resetScroll, 60); setTimeout(resetScroll, 400); });
if (window.visualViewport) { visualViewport.addEventListener('resize', resetScroll); visualViewport.addEventListener('scroll', resetScroll); }
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('gesturechange', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && !e.target.closest('#planWrap')) e.preventDefault(); }, { passive: false });

/* iOS-Home-Bildschirm-App: Höhe manchmal zu kurz (Streifen unter der Tab-Leiste) */
function isStandalone() {
  try { return !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches); } catch (e) { return !!navigator.standalone; }
}
let GAP = 0;
function fitHeight() {
  // v0.13.1 wie Kupferkamm: Als Home-Bildschirm-App meldet iOS die Höhe ohne Statusleiste – dann volle
  // Bildschirmhöhe nehmen und die Seite selbst so hoch machen (html/body absolut, nicht am Bildschirm festgeheftet).
  const html = document.documentElement;
  if (KB.on) return; // Tastatur offen: Höhe nicht anfassen
  let h = window.innerHeight, gap = 0;
  if (isStandalone() && window.innerHeight > window.innerWidth) {
    const d = screen.height - window.innerHeight;
    if (d > 0 && d < 120) { h = screen.height; gap = d; }
  }
  GAP = gap; HOEHE = h;
  html.style.setProperty('--hoehe', h + 'px');
  window.scrollTo(0, 0);
}
/* v0.13.1: Tastatur – Fenster von unten rutscht über die Tastatur, Eingabefeld in die Mitte */
const KB = { on: false, h: 0 };
let HOEHE = window.innerHeight;
function kbUpdate() {
  const vv = window.visualViewport; if (!vv) return;
  const vis = vv.offsetTop + vv.height, kb = Math.round(HOEHE - vis), on = kb > 150;
  const html = document.documentElement;
  if (on) {
    KB.on = true; KB.h = kb;
    html.style.setProperty('--kb', kb + 'px'); html.style.setProperty('--vvh', Math.round(vv.height) + 'px'); html.classList.add('kbopen');
    const a = document.activeElement, sb = $('#sheetBody');
    if (a && sb && sb.contains(a)) {
      const r = a.getBoundingClientRect(), rb = sb.getBoundingClientRect();
      sb.scrollTop += (r.top + r.height / 2) - (rb.top + rb.height / 2);
    }
  } else if (KB.on) {
    KB.on = false; KB.h = 0; html.style.setProperty('--kb', '0px'); html.classList.remove('kbopen'); fitHeight();
  }
  if (window.scrollY) window.scrollTo(0, 0);
}
if (window.visualViewport) { visualViewport.addEventListener('resize', () => setTimeout(kbUpdate, 30)); visualViewport.addEventListener('scroll', () => setTimeout(kbUpdate, 30)); }
document.addEventListener('focusin', () => setTimeout(kbUpdate, 350));
document.addEventListener('focusout', () => setTimeout(() => { kbUpdate(); if (!KB.on) window.scrollTo(0, 0); }, 120));
window.addEventListener('resize', fitHeight);
window.addEventListener('orientationchange', () => setTimeout(fitHeight, 300));
fitHeight();
const safeTop = () => { const p = document.createElement('div'); p.style.cssText = 'position:absolute;visibility:hidden;padding-top:env(safe-area-inset-top)'; document.body.appendChild(p); const v = p.offsetHeight; p.remove(); return v; };

/* Diagnose: Berührungspunkte anzeigen (Verwaltung → Diagnose) */
let touchDebug = false;
document.addEventListener('pointerdown', e => {
  if (!touchDebug) return;
  const d = document.createElement('div'); d.className = 'tdot';
  d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
  d.textContent = `scroll ${Math.round(window.scrollY)} · vv ${window.visualViewport ? Math.round(visualViewport.offsetTop) + '/' + visualViewport.scale.toFixed(2) : '-'} · h ${window.innerHeight}/${screen.height} · top ${safeTop()} · app ${isStandalone() ? 'ja' : 'nein'} · gap ${GAP}`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 2500);
}, true);

/* =====================================================================
   KACHELN – Übersichtsseiten (v0.5)
   ===================================================================== */
const CAT = {
  light: { name: 'Licht', icon: 'bulb', types: ['light', 'switch'] },
  speaker: { name: 'Lautsprecher', icon: 'speaker', types: ['speaker'] },
  plug: { name: 'Steckdosen', icon: 'plug', types: ['plug'] },
  cover: { name: 'Rollos', icon: 'blinds', types: ['cover'] },
  heat: { name: 'Heizung', icon: 'thermo', types: ['thermostat'] },
  sensor: { name: 'Sensoren', icon: 'motion', types: ['motion', 'presence', 'contact', 'camera'] },
};
const TILE_TYPES = [
  ['light', 'Licht'], ['speaker', 'Lautsprecher'], ['plug', 'Steckdosen'], ['cover', 'Rollos'], ['heat', 'Heizung'], ['sensor', 'Sensoren'],
  ['energy', 'Energie'], ['weather', 'Wetter'], ['transit', 'Fahrplan'], ['quick', 'Schnellaktion'], ['clock', 'Uhr & Datum'], ['calendar', 'Kalender'],
  ['run', 'Gerätelauf'], ['climate', 'Raumklima'], ['status', 'Fenster & Batterien'], ['air', 'Luft & Pollen'], ['list', 'Einkaufsliste / Notiz'], ['sun', 'Sonne'], ['waste', 'Müllabfuhr'], ['power', 'Stromkosten'], ['host', 'HA-Rechner'], ['cam', 'Kamera'], ['people', 'Wer ist zu Hause'], ['coffee', 'Kaffee'], ['sync', 'Hue Sync']];
const TILE_IC = { energy: 'bolt', weather: 'cloudsun', transit: 'transit', quick: 'star', clock: 'clock', calendar: 'calendar', run: 'washer', climate: 'drop', status: 'shield', air: 'leaf', list: 'list', sun: 'sunrise', waste: 'trash', power: 'euro', host: 'server', cam: 'camera', people: 'users', coffee: 'coffee', sync: 'sync' };
const short = n => String(n || '').replace(/^(S\+U|S|U)\s+/, '').replace(/\s*\(Berlin\)$/, '');
const tileName = t => t.title || (CAT[t.type] ? CAT[t.type].name + (t.room ? ' · ' + roomName(t.room) : '') : (TILE_TYPES.find(x => x[0] === t.type) || [, ''])[1]);
const catDevs = (cat, room) => DEV.filter(d => CAT[cat].types.includes(d.type) && !d.hidden && (!room || d.room === room));
const rel = d => { if (!d) return '–'; const m = Math.round((now() - d) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Min.` : hhmm(d); };

function catSummary(cat, room) {
  const ds = catDevs(cat, room), n = ds.length;
  if (!n) return { v: '–', s: 'keine Geräte', on: false };
  if (cat === 'light') { const on = ds.filter(d => d.st.on); return { v: on.length, s: `von ${n} an`, on: on.length > 0, x: on.map(d => `${d.name} · ${roomName(d.room)}`).join(', ') }; }
  if (cat === 'speaker') { const p = ds.filter(d => d.st.playing); return { v: p.length, s: p.length === 1 ? 'spielt' : 'spielen', on: p.length > 0, x: p.length ? `♪ ${trackOf(p[0].st)[0]} · ${roomName(p[0].room)}` : 'alles still' }; }
  if (cat === 'plug') { const on = ds.filter(d => d.st.on), w = on.reduce((a, d) => a + d.st.w, 0); return { v: on.length, s: `von ${n} an · ${fmtW(w)}`, on: on.length > 0, x: on.map(d => d.name).join(', ') }; }
  if (cat === 'cover') { const o = ds.filter(d => d.st.pos > 0).length; return { v: o, s: `offen · ${n - o} zu`, on: o > 0, x: ds.map(d => `${roomName(d.room)} ${Math.round(d.st.pos)} %`).join(' · ') }; }
  if (cat === 'heat') { const d = ds[0], h = ds.some(isOn); return { v: fmt1(d.st.cur) + '°', s: d.st.mode === 'heat' ? `Soll ${fmt1(d.st.target)}° · ${h ? 'heizt' : 'erreicht'}` : 'aus', on: h, x: ds.length > 1 ? `${ds.length} Thermostate` : roomName(d.room) }; }
  if (cat === 'sensor') {
    const m = ds.filter(d => d.type === 'motion' && d.st.last).sort((a, b) => b.st.last - a.st.last)[0];
    const act = ds.filter(d => isOn(d) && d.type !== 'camera').length, w = warnings().filter(x => ds.includes(x.d)).length;
    return { v: act, s: act === 1 ? 'aktiv' : 'aktiv', on: act > 0, warn: w, x: (m ? `Bewegung ${roomName(m.room)} ${rel(m.st.last)}` : 'keine Bewegung') + (w ? ` · ${w} Hinweis` : '') };
  }
}

/* ---------- Wetter (Open-Meteo) ---------- */
const WMO = { 0: 'Klar', 1: 'Überwiegend klar', 2: 'Teils bewölkt', 3: 'Bedeckt', 45: 'Nebel', 48: 'Reifnebel', 51: 'Leichter Niesel', 53: 'Nieselregen', 55: 'Starker Niesel',
  56: 'Gefrierender Niesel', 57: 'Gefrierender Niesel', 61: 'Leichter Regen', 63: 'Regen', 65: 'Starker Regen', 66: 'Gefrierender Regen', 67: 'Gefrierender Regen',
  71: 'Leichter Schnee', 73: 'Schneefall', 75: 'Starker Schnee', 77: 'Schneegriesel', 80: 'Regenschauer', 81: 'Regenschauer', 82: 'Starke Schauer',
  85: 'Schneeschauer', 86: 'Schneeschauer', 95: 'Gewitter', 96: 'Gewitter, Hagel', 99: 'Gewitter, Hagel' };
const wIcon = (c, day = 1) => c === 0 || c === 1 ? (day ? 'sun' : 'moon') : c === 2 ? 'cloudsun' : c === 3 ? 'cloud' : c <= 48 ? 'fog' : c >= 95 ? 'storm' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : 'rain';
let WX = { data: null, t: 0, err: null, busy: false, key: '' };
function weather() {
  const key = S.lat + ',' + S.lon;
  if (!WX.busy && (key !== WX.key || Date.now() - WX.t > 10 * 60000)) {
    WX.busy = true; WX.key = key;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${S.lat}&longitude=${S.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,rain,showers,snowfall,cloud_cover,visibility,snow_depth,is_day&hourly=temperature_2m,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=6`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(j => { WX.data = j; WX.err = null; WX.t = Date.now(); })
      .catch(e => { WX.err = 'Wetter nicht erreichbar'; WX.t = Date.now() - 9 * 60000; })
      .finally(() => { WX.busy = false; refresh(); });
  }
  return WX.data;
}
function wxHours(j, n) {
  const h = j.hourly, nowIso = Date.now(); const out = [];
  for (let i = 0; i < h.time.length && out.length < n; i++) { const t = new Date(h.time[i]); if (t.getTime() + 3600000 < nowIso) continue; out.push({ t, temp: h.temperature_2m[i], p: h.precipitation_probability[i], c: h.weather_code[i], day: h.is_day[i] }); }
  return out;
}

/* ---------- Fahrplan (BVG/VBB transport.rest) ---------- */
const TR_API = 'https://v6.bvg.transport.rest';
const TR_SRC = [['BVG', 'https://v6.bvg.transport.rest'], ['VBB', 'https://v6.vbb.transport.rest']];
const DEP = {}, JRN = {};
const PROD_COL = { subway: '#115d91', suburban: '#008d4f', tram: '#be1414', bus: '#a5027d', regional: '#e30613', express: '#e30613', ferry: '#0080ba' };
const PRODS = [['subway', 'U-Bahn'], ['suburban', 'S-Bahn'], ['tram', 'Tram'], ['bus', 'Bus'], ['regional', 'Regionalzug'], ['express', 'Fernverkehr'], ['ferry', 'Fähre']];
const prodQ = t => PRODS.filter(([k]) => t.excl && t.excl[k]).map(([k]) => `&${k}=false`).join('');
const listN = t => t.listCount || 5;
// Haltestellen-IDs gibt es in Kurz- (900100003) und Langform (900000100003) – je nach Dienst
const toggleId = id => /^900\d{6}$/.test(id) ? '900000' + id.slice(3) : /^900000\d{6}$/.test(id) ? '900' + id.slice(6) : id;
async function trFetch(pathFn) {
  let last = { net: true };
  for (const [src, base] of TR_SRC) {
    for (const conv of [x => x, toggleId]) {
      try {
        const r = await fetch(base + pathFn(conv));
        if (r.ok) return { j: await r.json(), src };
        last = { code: r.status };
        if (r.status >= 500 || r.status === 429) break; // Dienst gestört → nächster Dienst
      } catch (e) { last = { net: true }; break; }
    }
  }
  throw last;
}
const trErr = e => e.code === 429 ? 'Zu viele Abfragen – gleich wieder' : e.code ? `Fahrplan-Dienst antwortet nicht (Fehler ${e.code})` : 'Fahrplan-Dienst nicht erreichbar';
function trLoad(c, pathFn, map, every) {
  if (c.busy || Date.now() < (c.next || 0)) return;
  c.busy = true;
  trFetch(pathFn)
    .then(({ j, src }) => { c.list = map(j); c.err = null; c.t = Date.now(); c.fails = 0; c.next = c.t + every; c.src = src; })
    .catch(e => { c.err = trErr(e); c.fails = (c.fails || 0) + 1; c.next = Date.now() + Math.min(300000, 15000 * 2 ** c.fails); })
    .finally(() => { c.busy = false; refresh(); });
}
function departures(t) {
  const key = t.stop.id + prodQ(t);
  const c = DEP[key] || (DEP[key] = { list: null, t: 0, err: null, busy: false });
  trLoad(c, cv => `/stops/${encodeURIComponent(cv(t.stop.id))}/departures?duration=90&results=${Math.max(15, listN(t) * 3)}${prodQ(t)}`, j => Array.isArray(j) ? j : (j.departures || []), 30000);
  return c;
}
function journeys(t) {
  const key = t.stop.id + '>' + t.to.id + prodQ(t) + '#' + listN(t);
  const c = JRN[key] || (JRN[key] = { list: null, t: 0, err: null, busy: false });
  trLoad(c, cv => `/journeys?from=${encodeURIComponent(cv(t.stop.id))}&to=${encodeURIComponent(cv(t.to.id))}&results=${listN(t)}&stopovers=false&remarks=false&language=de${prodQ(t)}`, j => j.journeys || [], 60000);
  return c;
}
const staleLine = c => c.err && c.list ? `<div class="kt-stale">${ic('warn')} veraltet · Stand ${hhmm(new Date(c.t))} · ${esc(c.err)}</div>` : '';
function depFiltered(t, list) {
  const lines = (t.lines || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  const dir = (t.dir || '').trim().toLowerCase();
  return (list || []).filter(d => {
    const ln = (d.line?.name || '').toLowerCase();
    if (lines.length && !lines.includes(ln)) return false;
    if (dir && !(d.direction || '').toLowerCase().includes(dir)) return false;
    return true;
  }).map(d => {
    const when = new Date(d.when || d.plannedWhen), min = Math.round((when - Date.now()) / 60000);
    return { line: d.line?.name || '?', prod: d.line?.product, dir: d.direction || '', min, delay: d.delay != null ? Math.round(d.delay / 60) : null, cancel: !!d.cancelled, when, plat: d.platform };
  }).filter(d => d.min >= -1).sort((a, b) => a.when - b.when);
}
const lnBadge = (name, prod) => `<span class="ln" style="background:${PROD_COL[prod] || '#555'}">${esc(name)}</span>`;
function depRow(d, walk) {
  const late = walk && d.min < walk;
  return `<div class="dep ${late ? 'late' : ''} ${d.cancel ? 'cxl' : ''}">${lnBadge(d.line, d.prod)}
    <span class="dd">${esc(d.dir)}</span><span class="dm">${d.cancel ? 'fällt aus' : d.min <= 0 ? 'jetzt' : d.min + ' Min'}${d.delay ? `<em>+${d.delay}</em>` : ''}</span></div>`;
}
function jrnInfo(j) {
  const legs = j.legs || [], first = legs[0], last = legs[legs.length - 1];
  const dep = new Date(first.departure || first.plannedDeparture), arr = new Date(last.arrival || last.plannedArrival);
  const rides = legs.filter(l => !l.walking && l.line);
  const fr = rides[0] || first;
  return { dep, arr, dur: Math.round((arr - dep) / 60000), min: Math.round((dep - Date.now()) / 60000), rides, transfers: Math.max(0, rides.length - 1),
    delay: fr.departureDelay ? Math.round(fr.departureDelay / 60) : 0, cancel: legs.some(l => l.cancelled), legs };
}
function jrnRow(j, walk, i) {
  const x = jrnInfo(j), late = walk && x.min < walk;
  return `<div class="jr ${late ? 'late' : ''} ${x.cancel ? 'cxl' : ''}" data-j="${i ?? ''}">
    <div class="jr1"><b>${hhmm(x.dep)}${x.delay ? `<em>+${x.delay}</em>` : ''} → ${hhmm(x.arr)}</b><span>${x.cancel ? 'fällt aus' : x.min <= 0 ? 'jetzt' : 'in ' + x.min + ' Min'}</span></div>
    <div class="jr2">${x.rides.map(l => lnBadge(l.line.name, l.line.product)).join('<i>›</i>')}<span>${x.dur} Min · ${x.transfers ? x.transfers + (x.transfers === 1 ? ' Umstieg' : ' Umstiege') : 'direkt'}</span></div></div>`;
}
function jrnLegs(j) {
  const legs = j.legs || []; let h = '';
  legs.forEach((l, i) => {
    const dep = new Date(l.departure || l.plannedDeparture), arr = new Date(l.arrival || l.plannedArrival);
    if (i > 0) { const prev = legs[i - 1], pa = new Date(prev.arrival || prev.plannedArrival), w = Math.round((dep - pa) / 60000); if (w > 0 && !l.walking) h += `<div class="lgx">Umstieg · ${w} Min</div>`; }
    if (l.walking) { h += `<div class="lg walk">${ic('walk')}<span>Fußweg${l.distance ? ' · ' + l.distance + ' m' : ''} · ${Math.max(1, Math.round((arr - dep) / 60000))} Min</span></div>`; return; }
    h += `<div class="lg">${lnBadge(l.line?.name || '?', l.line?.product)}<div><div><b>${hhmm(dep)}</b>${l.departureDelay ? `<em>+${Math.round(l.departureDelay / 60)}</em>` : ''} ${esc(l.origin?.name || '')}${l.departurePlatform ? ` · Gl. ${esc(l.departurePlatform)}` : ''}</div>
      <div class="sub">Richtung ${esc(l.direction || '')}</div><div><b>${hhmm(arr)}</b>${l.arrivalDelay ? `<em>+${Math.round(l.arrivalDelay / 60)}</em>` : ''} ${esc(l.destination?.name || '')}${l.arrivalPlatform ? ` · Gl. ${esc(l.arrivalPlatform)}` : ''}</div></div></div>`;
  });
  return h;
}

/* ---------- Kachel-Inhalt ---------- */
function tileBody(t) {
  const tall = t.size === 't', wide = t.size === 'w' || tall;
  if (tall) { const bt = tileTall(t); if (bt) return bt; }
  const b2 = tileBody2(t, wide); if (b2) return b2;
  if (t.type === 'speaker' && t.ctrl) { const sc = speakerCtl(t); if (sc) return sc; }
  if (CAT[t.type]) {
    const s = catSummary(t.type, t.room);
    return { on: s.on, warn: s.warn, html: `<div class="kt-h">${ic(CAT[t.type].icon)}<span>${esc(tileName(t))}</span></div>
      <div class="kt-v">${s.v}<small>${esc(s.s)}</small></div>${wide && s.x ? `<div class="kt-x">${esc(s.x)}</div>` : ''}` };
  }
  if (t.type === 'energy') {
    const so = SOL();
    return { on: (so?.st.pv || 0) > 0, html: `<div class="kt-h">${ic('bolt')}<span>${esc(tileName(t))}</span></div>
      <div class="kt-v">${fmtW(sim.cons)}<small>Verbrauch</small></div>
      <div class="kt-x">${ic('sun')} ${fmtW(so?.st.pv || 0)} &nbsp; ${ic('battery')} ${so ? Math.round(so.st.soc) : '–'} %${wide ? ` &nbsp; ${ic('grid2')} ${sim.grid >= 0 ? 'Netz ' + fmtW(sim.grid) : 'Einspeisung ' + fmtW(-sim.grid)}` : ''}</div>` };
  }
  if (t.type === 'clock') {
    const n = now();
    return { on: false, html: `<div class="kt-time ${t.noDate ? 'nodate' : ''}">${hhmm(n)}</div>${t.noDate ? '' : `<div class="kt-date">${n.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</div>`}` };
  }
  if (t.type === 'quick') {
    const q = S.quick.find(x => x.id === t.q);
    return { on: false, quick: true, html: q ? `<div class="kt-q">${ic(q.icon)}<b>${esc(t.title || q.name)}</b></div>` : `<div class="kt-h">${ic('star')}<span>Schnellaktion</span></div><div class="kt-x">Antippen im Bearbeiten-Modus zum Auswählen</div>` };
  }
  if (t.type === 'weather') {
    const j = weather();
    if (!j) return { html: `<div class="kt-h">${ic('cloudsun')}<span>${esc(tileName(t))}</span></div><div class="kt-x">${WX.err ? esc(WX.err) : 'Lädt …'}</div>` };
    const c = j.current;
    const hrs = wide ? wxHours(j, 6).slice(1).map(h => `<span>${String(h.t.getHours()).padStart(2, '0')}<i>${ic(wIcon(h.c, h.day))}</i>${Math.round(h.temp)}°</span>`).join('') : '';
    return { on: false, html: `<div class="kt-h">${ic(wIcon(c.weather_code, c.is_day))}<span>${esc(t.title || S.ortName || 'Wetter')}</span></div>
      <div class="kt-v">${Math.round(c.temperature_2m)}°<small>${esc(WMO[c.weather_code] || '')}</small></div>
      ${wide ? `<div class="kt-hours">${hrs}</div>` : `<div class="kt-x">${ic('wind')} ${Math.round(c.wind_speed_10m)} km/h</div>`}` };
  }
  if (t.type === 'transit') {
    const route = t.mode === 'route';
    if (!t.stop || (route && !t.to)) return { html: `<div class="kt-h">${ic('transit')}<span>Fahrplan</span></div><div class="kt-x">${route ? 'Start und Ziel wählen' : 'Haltestelle wählen'} – antippen</div>` };
    const n = t.count || (tall ? 4 : wide ? 3 : 2);
    const title = t.title || (route ? `${short(t.stop.name)} → ${short(t.to.name)}` : t.stop.name);
    if (route) {
      const c = journeys(t), js = (c.list || []).filter(j => jrnInfo(j).min >= -1).slice(0, n);
      return { html: `<div class="kt-h">${ic('transit')}<span>${esc(title)}</span></div>
        <div class="deps">${c.list ? (js.length ? js.map(j => jrnRow(j, t.walk)).join('') : '<div class="kt-x">Keine Verbindungen</div>') : `<div class="kt-x">${c.err ? esc(c.err) : 'Lädt …'}</div>`}</div>${staleLine(c)}` };
    }
    const c = departures(t), deps = depFiltered(t, c.list).slice(0, n);
    return { html: `<div class="kt-h">${ic('transit')}<span>${esc(title)}</span></div>
      <div class="deps">${c.list ? (deps.length ? deps.map(d => depRow(d, t.walk)).join('') : '<div class="kt-x">Keine Abfahrten</div>') : `<div class="kt-x">${c.err ? esc(c.err) : 'Lädt …'}</div>`}</div>${staleLine(c)}` };
  }
  if (t.type === 'calendar') {
    const n = now(), occ = nextOcc(tall ? 4 : wide ? 3 : 1, 30);
    const dayHtml = `<div class="kt-cal"><b>${n.getDate()}</b><span>${n.toLocaleDateString('de-DE', { weekday: 'short' })}<br>${n.toLocaleDateString('de-DE', { month: 'short' })}</span></div>`;
    const rows = occ.length ? occ.map(o => `<div class="kt-ev">${o.ev.onStart?.q || Object.keys(o.ev.onStart?.acts || {}).length || o.ev.onEnd?.q || Object.keys(o.ev.onEnd?.acts || {}).length ? ic('link') : ''}<b>${esc(occLabel(o))}</b><span>${esc(o.ev.title)}</span></div>`).join('') : '<div class="kt-x">Keine Termine</div>';
    return { html: `<div class="kt-h">${ic('calendar')}<span>${esc(tileName(t))}</span></div>${tall ? dayHtml + `<div class="kt-evs">${rows}</div>` : wide ? `<div class="kt-calw">${dayHtml}<div class="kt-evs">${rows}</div></div>` : dayHtml + rows}` };
  }
  return { html: '' };
}

/* ---------- Seiten rendern ---------- */
let tEdit = false, tIdx = 0;
const TP = () => S.tiles.pages;
function renderTiles() {
  if (!S.tiles || !S.tiles.pages || !S.tiles.pages.length) S.tiles = deep(DEFAULTS.tiles);
  tIdx = clamp(tIdx, 0, TP().length - 1);
  const wrapEl = $('#tPages');
  wrapEl.classList.toggle('editing', tEdit);
  wrapEl.innerHTML = TP().map((p, pi) => `<div class="tpage" data-page="${pi}"><div class="tgrid">
    ${p.tiles.map(t => `<div class="kt ${t.size === 'w' ? 'w' : t.size === 't' ? 's t' : 's'} kt-${t.type}" data-tile="${t.id}" data-p="${pi}">
      <div class="kt-in"></div>${tEdit ? `<button class="kt-del" data-del="${t.id}">${ic('x')}</button><button class="kt-size" data-size="${t.id}">${t.size === 'w' ? '↕' : t.size === 't' ? '1×' : '2×'}</button>` : ''}</div>`).join('')}
    ${tEdit ? `<button class="kt kt-add s" data-add="${pi}">${ic('plus')}<span>Kachel</span></button>` : ''}
  </div></div>`).join('');
  $('#tDots').innerHTML = TP().length > 1 ? TP().map((p, i) => `<button data-dot="${i}" class="${i === tIdx ? 'on' : ''}"></button>`).join('') : '';
  $('#tilesTitle').textContent = TP()[tIdx].name;
  $('#tilesEdit').classList.toggle('active', tEdit);
  const bar = $('#tPageBar');
  bar.classList.toggle('hidden', !tEdit);
  if (tEdit) {
    bar.innerHTML = `<input type="text" id="tpName" value="${esc(TP()[tIdx].name)}"><button class="btn" id="tpNew">${ic('plus')} Seite</button><button class="btn danger" id="tpDel">${ic('trash')}</button>`;
    $('#tpName').onchange = e => { TP()[tIdx].name = e.target.value.trim() || 'Seite'; saveSettings(); $('#tilesTitle').textContent = TP()[tIdx].name; };
    $('#tpNew').onclick = () => { TP().push({ id: 'p' + Date.now().toString(36), name: 'Seite ' + (TP().length + 1), tiles: [] }); tIdx = TP().length - 1; saveSettings(); renderTiles(); };
    $('#tpDel').onclick = () => {
      if (TP().length < 2) return toast('Die letzte Seite bleibt');
      if (!confirm(`Seite „${TP()[tIdx].name}“ mit allen Kacheln löschen?`)) return;
      TP().splice(tIdx, 1); tIdx = Math.max(0, tIdx - 1); saveSettings(); renderTiles();
    };
  }
  requestAnimationFrame(() => { wrapEl.scrollLeft = tIdx * wrapEl.clientWidth; });
  updateTiles(true);
}
function updateTiles(force) {
  for (const el of $$('#tPages .kt[data-tile]')) {
    const p = TP()[+el.dataset.p], t = p && p.tiles.find(x => x.id === el.dataset.tile); if (!t) continue;
    const b = tileBody(t), inn = el.firstElementChild;
    if (force || inn._h !== b.html) { inn.innerHTML = b.html; inn._h = b.html; }
    el.classList.toggle('on', !!b.on); el.classList.toggle('warn', !!b.warn); el.classList.toggle('isquick', !!b.quick);
  }
}
function tileTap(t) {
  if (tEdit) return openTileConfig(t);
  if (CAT[t.type]) return openCategory(t.type, t.room, tileName(t));
  if (t.type === 'energy') return showTab('v-energy');
  if (t.type === 'weather') return openWeather();
  if (t.type === 'transit') return t.stop && (t.mode !== 'route' || t.to) ? openTransit(t) : openTileConfig(t);
  if (t.type === 'calendar') return openCalendar();
  if (t.type === 'run') { const d = BY[t.dev]; if (d && RUN[d.id]?.state === 'done') { RUN[d.id].state = 'idle'; refresh(); toast('Quittiert'); } else if (d) openDevice(d); else openTileConfig(t); return; }
  if (t.type === 'climate') return openClimate();
  if (t.type === 'status') return openStatus();
  if (t.type === 'air') return openAir(t);
  if (t.type === 'list') return openList(t);
  if (t.type === 'sun') return openSun();
  if (t.type === 'waste') return openWaste();
  if (t.type === 'power') return openPower();
  if (t.type === 'sync') { const d = DEV.find(x => x.type === 'syncbox'); return d ? openSync(d) : toast('Keine Sync Box angelegt'); }
  if (t.type === 'coffee') { const d = DEV.find(x => x.type === 'coffee'); return d ? openCoffee(d) : toast('Kein Kaffeevollautomat angelegt'); }
  if (t.type === 'host') return openHost();
  if (t.type === 'cam') { const d = BY[t.dev] || DEV.find(x => x.type === 'camera'); return d ? openDevice(d) : openTileConfig(t); }
  if (t.type === 'people') return openPeople();
  if (t.type === 'quick') { const q = S.quick.find(x => x.id === t.q); if (q) runQuick(q); else openTileConfig(t); }
}
const findTile = id => { for (const p of TP()) { const t = p.tiles.find(x => x.id === id); if (t) return [p, t]; } return [null, null]; };

/* Gesten: Tippen, im Bearbeiten-Modus ziehen zum Umsortieren */
(function tileGestures() {
  const root = $('#tPages'); let D = null, raf = 0;
  const clearMarks = () => $$('#tPages .ins-b, #tPages .ins-a').forEach(x => x.classList.remove('ins-b', 'ins-a'));
  function target(x, y) { // nächstgelegene Kachel + davor/danach
    const tiles = [...D.page.querySelectorAll('.kt[data-tile]')].filter(el => el !== D.el);
    if (!tiles.length) return null;
    let best = null, bd = 1e9;
    for (const el of tiles) {
      const r = el.getBoundingClientRect(), cx = clamp(x, r.left, r.right), cy = clamp(y, r.top, r.bottom), d = Math.hypot(x - cx, y - cy);
      if (d < bd) { bd = d; best = { el, r }; }
    }
    const r = best.r, before = y < r.top + r.height * 0.25 || (y < r.bottom - r.height * 0.25 && x < r.left + r.width / 2);
    return { el: best.el, before };
  }
  function mark() {
    clearMarks(); if (!D.tg) return;
    D.tg.el.classList.add(D.tg.before ? 'ins-b' : 'ins-a');
  }
  function follow() {
    if (!D || !D.moved) return;
    const pr = D.page.getBoundingClientRect(), edge = 80;
    let v = 0;
    if (D.cy < pr.top + edge) v = -Math.ceil((pr.top + edge - D.cy) / 6);
    else if (D.cy > pr.bottom - edge) v = Math.ceil((D.cy - (pr.bottom - edge)) / 6);
    if (v) D.page.scrollTop += v;
    D.el.style.transform = `translate(${D.cx - D.x}px,${D.cy - D.y + (D.page.scrollTop - D.st0)}px) scale(1.04)`;
    D.tg = target(D.cx, D.cy); mark();
    raf = requestAnimationFrame(follow);
  }
  root.addEventListener('pointerdown', e => {
    if (e.target.closest('[data-del],[data-size],[data-add],[data-tc]')) return;
    const el = e.target.closest('.kt[data-tile]'); if (!el) return;
    D = { el, id: el.dataset.tile, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, moved: false, pid: e.pointerId, page: el.closest('.tpage'), st0: 0, tg: null };
  });
  root.addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.pid) return;
    D.cx = e.clientX; D.cy = e.clientY;
    if (!D.moved && Math.hypot(D.cx - D.x, D.cy - D.y) > 8) {
      D.moved = true;
      if (tEdit) { try { root.setPointerCapture(e.pointerId); } catch (_) {} D.el.classList.add('drag'); D.st0 = D.page.scrollTop; cancelAnimationFrame(raf); raf = requestAnimationFrame(follow); }
    }
  });
  const end = e => {
    if (!D || e.pointerId !== D.pid) return;
    const d = D; D = null; cancelAnimationFrame(raf);
    if (!d.moved) { const [, t] = findTile(d.id); if (t) tileTap(t); return; }
    if (!tEdit) return;
    d.el.classList.remove('drag'); d.el.style.transform = ''; clearMarks();
    const tg = d.tg || target(d.cx, d.cy);
    if (tg) {
      const [p, t] = findTile(d.id), [, t2] = findTile(tg.el.dataset.tile);
      if (p && t2) { p.tiles.splice(p.tiles.indexOf(t), 1); let to = p.tiles.indexOf(t2); if (!tg.before) to++; p.tiles.splice(to, 0, t); saveSettings(); renderTiles(); }
    }
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', () => { cancelAnimationFrame(raf); if (D) { D.el.classList.remove('drag'); D.el.style.transform = ''; clearMarks(); } D = null; });
  root.addEventListener('click', e => {
    const tc = e.target.closest('[data-tc]'); if (tc && !tEdit) { tileCtl(tc); return; }
    const del = e.target.closest('[data-del]'), sz = e.target.closest('[data-size]'), add = e.target.closest('[data-add]');
    if (del) { const [p, t] = findTile(del.dataset.del); if (p && confirm(`Kachel „${tileName(t)}“ löschen?`)) { p.tiles.splice(p.tiles.indexOf(t), 1); saveSettings(); renderTiles(); } }
    if (sz) { const [, t] = findTile(sz.dataset.size); if (t) { t.size = t.size === 'w' ? 't' : t.size === 't' ? 's' : 'w'; saveSettings(); renderTiles(); } }
    if (add) addTile(+add.dataset.add);
  });
  root.addEventListener('scroll', () => {
    const i = Math.round(root.scrollLeft / Math.max(1, root.clientWidth));
    if (i !== tIdx && i >= 0 && i < TP().length) { tIdx = i; $('#tilesTitle').textContent = TP()[i].name; $$('#tDots button').forEach((b, k) => b.classList.toggle('on', k === i)); if (tEdit) renderTiles(); }
  }, { passive: true });
  $('#tDots').addEventListener('click', e => { const b = e.target.closest('[data-dot]'); if (b) { tIdx = +b.dataset.dot; root.scrollTo({ left: tIdx * root.clientWidth, behavior: 'smooth' }); } });
  $('#tilesEdit').innerHTML = ic('pencil');
  $('#tilesEdit').onclick = () => { tEdit = !tEdit; renderTiles(); };
})();

function addTile(pi) {
  openSheet(shead('tiles', 'Kachel hinzufügen', 'Was soll die Kachel zeigen?') + `<div class="card">${TILE_TYPES.map(([k, n]) =>
    `<div class="row" data-nt="${k}"><div class="ricon">${ic(CAT[k] ? CAT[k].icon : TILE_IC[k])}</div><div class="rtxt"><b>${n}</b></div><span class="chev">${ic('plus')}</span></div>`).join('')}</div>`,
  r => r.querySelectorAll('[data-nt]').forEach(row => row.onclick = () => {
    const k = row.dataset.nt, t = { id: 't' + Date.now().toString(36), type: k, size: ['weather', 'transit', 'energy', 'clock', 'calendar', 'climate', 'air', 'list', 'waste', 'power'].includes(k) ? 'w' : 's' };
    if (k === 'run') { t.dev = (DEV.find(d => d.id === 'p_wm') || DEV.find(d => d.type === 'plug'))?.id; t.prof = 'wash'; }
    if (k === 'cam') t.dev = DEV.find(d => d.type === 'camera')?.id;
    if (k === 'quick') t.q = S.quick[0]?.id;
    TP()[pi].tiles.push(t); saveSettings(); renderTiles();
    if (['transit', 'quick', 'run', 'air'].includes(k)) openTileConfig(t); else closeSheet();
  }));
}
function stopSearch(r, inp, box, onPick) {
  let timer;
  $(inp, r).oninput = e => {
    clearTimeout(timer); const qv = e.target.value.trim(), el = $(box, r);
    if (qv.length < 3) { el.innerHTML = ''; return; }
    timer = setTimeout(() => {
      el.innerHTML = '<div class="note">Suche …</div>';
      trFetch(() => `/locations?query=${encodeURIComponent(qv)}&results=8&stops=true&addresses=false&poi=false`)
        .then(({ j: list }) => {
          const st = list.filter(s => s.type === 'stop' || s.type === 'station');
          el.innerHTML = st.length ? st.map(s => `<div class="row" data-stop="${esc(s.id)}" data-name="${esc(s.name)}"><div class="ricon">${ic('transit')}</div><div class="rtxt"><b>${esc(s.name)}</b></div><span class="chev">${ic('chev')}</span></div>`).join('') : '<div class="note">Nichts gefunden</div>';
          el.querySelectorAll('[data-stop]').forEach(row => row.onclick = () => onPick({ id: row.dataset.stop, name: row.dataset.name }));
        })
        .catch(e => { el.innerHTML = `<div class="note">${esc(trErr(e))}. Später erneut versuchen.</div>`; });
    }, 450);
  };
}
function openTileConfig(t) {
  const route = t.mode === 'route';
  let h = shead(CAT[t.type] ? CAT[t.type].icon : TILE_IC[t.type], tileName(t), 'Kachel einstellen') + `<div class="card">
    <div class="field"><label>Titel</label><input type="text" id="tcTitle" placeholder="automatisch" value="${esc(t.title || '')}"></div>
    <div class="field"><label>Größe</label><select id="tcSize">${opt([['s', 'Klein'], ['w', 'Breit'], ['t', 'Hochkant']], t.size || 's')}</select></div>
    ${CAT[t.type] ? `<div class="field"><label>Raum</label><select id="tcRoom">${opt([['', 'Alle Räume'], ...FLOOR.rooms.map(r => [r.id, r.name])], t.room || '')}</select></div>` : ''}
    ${t.type === 'quick' ? `<div class="field"><label>Schnellaktion</label><select id="tcQ">${opt(S.quick.map(q => [q.id, q.name]), t.q || '')}</select></div>` : ''}
    ${t.type === 'clock' ? `<div class="field"><label>Datum anzeigen</label><label class="tog"><input type="checkbox" id="tcDate" ${t.noDate ? '' : 'checked'}><span></span></label></div>` : ''}
    ${t.type === 'speaker' ? `<div class="field"><label>Steuerung beim Abspielen</label><label class="tog"><input type="checkbox" id="tcCtrl" ${t.ctrl ? 'checked' : ''}><span></span></label></div>` : ''}
    ${t.type === 'run' ? `<div class="field"><label>Steckdose</label><select id="tcDev">${opt(DEV.filter(d => d.type === 'plug').map(d => [d.id, d.name + ' · ' + roomName(d.room)]), t.dev || '')}</select></div>
      <div class="field"><label>Gerät</label><select id="tcProf">${opt(Object.entries(RUN_PROF).map(([k, p]) => [k, p.name]), t.prof || 'wash')}</select></div>
      ${t.prof === 'custom' ? `<div class="field"><label>Läuft ab (W)</label><input type="number" id="tcOn" value="${runCfg(t).on}"></div><div class="field"><label>Fertig unter (W)</label><input type="number" id="tcOff" value="${runCfg(t).off}"></div><div class="field"><label>… für Minuten</label><input type="number" id="tcMin" value="${runCfg(t).min}"></div>`
        : `<div class="note">Läuft ab ${runCfg(t).on} W · fertig nach ${runCfg(t).min} Min. unter ${runCfg(t).off} W</div>`}` : ''}
    ${t.type === 'cam' ? `<div class="field"><label>Kamera</label><select id="tcDev">${opt(DEV.filter(d => d.type === 'camera').map(d => [d.id, d.name]), t.dev || '')}</select></div>` : ''}
    ${t.type === 'transit' ? `<div class="field"><label>Art</label><select id="tcMode">${opt([['dep', 'Abfahrten'], ['route', 'Verbindung zum Ziel']], route ? 'route' : 'dep')}</select></div>` : ''}
  </div>`;
  if (t.type === 'transit') {
    h += `<div class="sectiontitle">${route ? 'Start' : 'Haltestelle'}</div><div class="card">
      <div class="field col"><label>${t.stop ? 'Aktuell: <b>' + esc(t.stop.name) + '</b>' : 'Noch keine gewählt'}</label><input type="text" id="tcSearch" placeholder="Haltestelle suchen, z. B. Alexanderplatz"></div>
      <div id="tcResults"></div></div>`;
    if (route) h += `<div class="sectiontitle">Ziel</div><div class="card">
      <div class="field col"><label>${t.to ? 'Aktuell: <b>' + esc(t.to.name) + '</b>' : 'Noch keins gewählt'}</label><input type="text" id="tcSearch2" placeholder="Ziel suchen, z. B. Hauptbahnhof"></div>
      <div id="tcResults2"></div></div>`;
    h += `<div class="sectiontitle">Anzeige</div><div class="card">
      ${route ? '' : `<div class="field"><label>Linien</label><input type="text" id="tcLines" placeholder="alle, z. B. U7, M41" value="${esc(t.lines || '')}"></div>
      <div class="field"><label>Richtung enthält</label><input type="text" id="tcDir" placeholder="alle" value="${esc(t.dir || '')}"></div>`}
      <div class="field"><label>${route ? 'Verbindungen' : 'Abfahrten'} in der Kachel</label><select id="tcCount">${opt([['', 'automatisch'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']], String(t.count || ''))}</select></div>
      <div class="field"><label>${route ? 'Verbindungen' : 'Abfahrten'} in der Liste</label><select id="tcList">${opt([['3', '3'], ['5', '5'], ['10', '10'], ['15', '15'], ['20', '20']], String(listN(t)))}</select></div>
      <div class="field"><label>Fußweg (Min.)</label><input type="number" id="tcWalk" min="0" max="60" value="${t.walk || ''}" placeholder="0"></div>
      <div class="note">Mit Fußweg werden ${route ? 'Verbindungen' : 'Abfahrten'}, die du nicht mehr schaffst, ausgegraut.</div></div>
    <div class="sectiontitle">Verkehrsmittel</div><div class="card">${PRODS.map(([k, n]) => `<label class="check"><input type="checkbox" data-pr="${k}" ${t.excl && t.excl[k] ? '' : 'checked'}>${lnBadge(n.slice(0, 1), k)}<span>${n}</span></label>`).join('')}</div>`;
  }
  if (t.type === 'air') h += `<div class="sectiontitle">Pollen in der Kachel</div><div class="card">${POLLEN.map(([k, n]) => `<label class="check"><input type="checkbox" data-pol="${k}" ${(t.pollen || ['birch', 'grass', 'alder']).includes(k) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>`;
  if (t.type === 'weather') h += `<div class="note" style="border:0;padding:0 4px">Standort kommt aus Verwaltung → Standort (${esc(S.ortName)}).</div>`;
  h += `<button class="btn danger" id="tcDel" style="width:100%;margin-top:12px">${ic('trash')} Kachel löschen</button>`;
  openSheet(h, r => {
    const sv = () => { saveSettings(); renderTiles(); };
    $('#tcTitle', r).onchange = e => { t.title = e.target.value.trim() || undefined; sv(); };
    $('#tcSize', r).onchange = e => { t.size = e.target.value; sv(); };
    const rm = $('#tcRoom', r); if (rm) rm.onchange = e => { t.room = e.target.value || undefined; sv(); };
    const q = $('#tcQ', r); if (q) q.onchange = e => { t.q = e.target.value; sv(); };
    const cd = $('#tcDate', r); if (cd) cd.onchange = e => { t.noDate = !e.target.checked || undefined; sv(); };
    const cc = $('#tcCtrl', r); if (cc) cc.onchange = e => { t.ctrl = e.target.checked || undefined; sv(); };
    const dv = $('#tcDev', r); if (dv) dv.onchange = e => { t.dev = e.target.value; sv(); };
    const pf = $('#tcProf', r); if (pf) pf.onchange = e => { t.prof = e.target.value; if (!t.title) t.title = undefined; sv(); openTileConfig(t); };
    for (const [id, k] of [['tcOn', 'on'], ['tcOff', 'off'], ['tcMin', 'min']]) { const x = $('#' + id, r); if (x) x.onchange = e => { t[k] = +e.target.value; sv(); }; }
    r.querySelectorAll('[data-pol]').forEach(c => c.onchange = () => { t.pollen = [...r.querySelectorAll('[data-pol]:checked')].map(x => x.dataset.pol); sv(); });
    $('#tcDel', r).onclick = () => { const [p] = findTile(t.id); if (p && confirm('Kachel löschen?')) { p.tiles.splice(p.tiles.indexOf(t), 1); sv(); closeSheet(); } };
    if (t.type === 'transit') {
      $('#tcMode', r).onchange = e => { t.mode = e.target.value; sv(); openTileConfig(t); };
      stopSearch(r, '#tcSearch', '#tcResults', s => { t.stop = s; sv(); toast((route ? 'Start: ' : 'Haltestelle: ') + s.name); openTileConfig(t); });
      if (route) stopSearch(r, '#tcSearch2', '#tcResults2', s => { t.to = s; sv(); toast('Ziel: ' + s.name); openTileConfig(t); });
      const li = $('#tcLines', r); if (li) li.onchange = e => { t.lines = e.target.value.trim(); sv(); };
      const di = $('#tcDir', r); if (di) di.onchange = e => { t.dir = e.target.value.trim(); sv(); };
      $('#tcCount', r).onchange = e => { t.count = +e.target.value || undefined; sv(); };
      $('#tcList', r).onchange = e => { t.listCount = +e.target.value || 5; sv(); };
      $('#tcWalk', r).onchange = e => { t.walk = clamp(+e.target.value || 0, 0, 60) || undefined; sv(); };
      r.querySelectorAll('[data-pr]').forEach(c => c.onchange = () => { t.excl = t.excl || {}; t.excl[c.dataset.pr] = !c.checked; sv(); });
    }
  });
}

/* ---------- Übersichten ---------- */
function openCategory(cat, room, title) {
  const C = CAT[cat];
  const ds = () => catDevs(cat, room);
  const btns = cat === 'light' ? [['allOn', 'Alle an'], ['allOff', 'Alle aus']] : cat === 'plug' ? [['allOn', 'Alle an'], ['allOff', 'Alle aus']]
    : cat === 'speaker' ? [['allPause', 'Alle pausieren']] : cat === 'cover' ? [['allUp', 'Alle auf'], ['allDown', 'Alle zu']] : [];
  const rooms = FLOOR.rooms.filter(r => ds().some(d => d.room === r.id));
  let h = shead(C.icon, title || C.name, '') + (btns.length ? `<div class="btnrow" style="margin-bottom:12px">${btns.map(([k, n]) => `<button class="btn" data-all="${k}">${n}</button>`).join('')}</div>` : '');
  h += rooms.map(r => `<div class="card"><h3>${esc(r.name)}</h3>${ds().filter(d => d.room === r.id).map(devRow).join('')}</div>`).join('') || '<div class="sub">Keine Geräte.</div>';
  openSheet(h, r => r.querySelectorAll('[data-all]').forEach(b => b.onclick = () => {
    for (const d of ds()) {
      if (b.dataset.all === 'allOn' && 'on' in d.st) setDev(d.id, { on: true }, true);
      if (b.dataset.all === 'allOff' && 'on' in d.st) setDev(d.id, { on: false }, true);
      if (b.dataset.all === 'allPause') setDev(d.id, { playing: false }, true);
      if (b.dataset.all === 'allUp') setDev(d.id, { pos: 100 }, true);
      if (b.dataset.all === 'allDown') setDev(d.id, { pos: 0 }, true);
    }
    log('switch', C.icon, `${title || C.name}: ${b.textContent}`);
  }), () => {
    const el = $('#sheetBody'); updateValues(el);
    const s = catSummary(cat, room); const sp = el.querySelector('.shead .t span'); if (sp) sp.textContent = `${s.v} ${s.s}`;
  });
}
function openWeather() {
  const draw = () => {
    const j = weather(), el = $('#wxBody'); if (!el) return;
    if (!j) { el.innerHTML = `<div class="sub">${WX.err ? esc(WX.err) : 'Lädt …'}</div>`; return; }
    const c = j.current, d = j.daily;
    const html = `<div class="ctl wxnow"><div class="wxbig">${ic(wIcon(c.weather_code, c.is_day))}<b>${Math.round(c.temperature_2m)}°</b></div>
      <div><b>${esc(WMO[c.weather_code] || '')}</b><div class="sub">Gefühlt ${Math.round(c.apparent_temperature)}° · Wind ${Math.round(c.wind_speed_10m)} km/h · Niederschlag ${fmt1(c.precipitation)} mm</div></div></div>
      <div class="sectiontitle">Nächste Stunden</div><div class="ctl wxhours">${wxHours(j, 13).map(x => `<span><small>${String(x.t.getHours()).padStart(2, '0')}:00</small>${ic(wIcon(x.c, x.day))}<b>${Math.round(x.temp)}°</b><small>${x.p ?? 0} %</small></span>`).join('')}</div>
      <div class="sectiontitle">Nächste Tage</div><div class="card">${d.time.slice(0, 6).map((t, i) => `<div class="row"><div class="ricon">${ic(wIcon(d.weather_code[i]))}</div>
        <div class="rtxt"><b>${i === 0 ? 'Heute' : new Date(t).toLocaleDateString('de-DE', { weekday: 'long' })}</b><span>${esc(WMO[d.weather_code[i]] || '')} · Regen ${d.precipitation_probability_max[i] ?? 0} %</span></div>
        <b>${Math.round(d.temperature_2m_min[i])}° / ${Math.round(d.temperature_2m_max[i])}°</b></div>`).join('')}</div>
      <div class="sub" style="text-align:center">Daten: Open-Meteo · ${esc(S.ortName)}</div>`;
    if (el._h !== html) { el.innerHTML = html; el._h = html; }
  };
  openSheet(shead('cloudsun', 'Wetter', S.ortName) + '<div id="wxBody"></div>', null, draw);
}
function openTransit(t) {
  const route = t.mode === 'route', open = new Set();
  const draw = () => {
    const el = $('#trBody'); if (!el) return;
    let html, c;
    if (route) {
      c = journeys(t);
      const js = (c.list || []).filter(j => jrnInfo(j).min >= -1).slice(0, listN(t));
      html = c.list ? (js.map((j, i) => jrnRow(j, t.walk, i) + (open.has(i) ? `<div class="legs">${jrnLegs(j)}</div>` : '')).join('') || '<div class="sub">Keine Verbindungen gefunden.</div>') : `<div class="sub">${c.err ? esc(c.err) : 'Lädt …'}</div>`;
    } else {
      c = departures(t);
      html = c.list ? (depFiltered(t, c.list).slice(0, listN(t)).map(d => depRow(d, t.walk)).join('') || '<div class="sub">Keine Abfahrten in den nächsten 90 Minuten.</div>') : `<div class="sub">${c.err ? esc(c.err) : 'Lädt …'}</div>`;
    }
    const full = `${c.err && c.list ? `<div class="kt-stale big">${ic('warn')} ${esc(c.err)} – angezeigt wird der Stand von ${hhmm(new Date(c.t))}</div>` : ''}<div class="deps big">${html}</div><div class="sub" style="text-align:center;margin-top:10px">${c.t ? 'Stand ' + hhmm(new Date(c.t)) + ' · ' : ''}aktualisiert ${route ? 'jede Minute' : 'alle 30 s'} · Quelle ${c.src || 'BVG'}${route ? ' · Verbindung antippen für Details' : ''}</div>`;
    if (el._h !== full) {
      el.innerHTML = full; el._h = full;
      el.querySelectorAll('.jr[data-j]').forEach(row => row.onclick = () => { const i = +row.dataset.j; open.has(i) ? open.delete(i) : open.add(i); el._h = ''; draw(); });
    }
  };
  const title = t.title || (route ? `${short(t.stop.name)} → ${short(t.to.name)}` : t.stop.name);
  openSheet(shead('transit', title, route ? 'Verbindungen' : ([t.lines, t.dir].filter(Boolean).join(' · ') || 'Alle Linien')) + '<div id="trBody"></div><button class="btn" id="trCfg" style="width:100%;margin-top:12px">Einstellen</button>',
    r => $('#trCfg', r).onclick = () => openTileConfig(t), draw);
}

/* =====================================================================
   KALENDER (v0.5.1)
   ===================================================================== */
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const pymd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const EVS = () => (S.events = S.events || []);
const REP = [['none', 'Keine'], ['daily', 'Täglich'], ['weekdays', 'Wochentags (Mo–Fr)'], ['weekly', 'Wöchentlich'], ['monthly', 'Monatlich'], ['yearly', 'Jährlich']];
function occursOn(ev, d) {
  const b = pymd(ev.date); d = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (d < b) return false;
  if (ev.until && d > pymd(ev.until)) return false;
  switch (ev.rep || 'none') {
    case 'none': return +d === +b;
    case 'daily': return true;
    case 'weekdays': return d.getDay() >= 1 && d.getDay() <= 5;
    case 'weekly': return d.getDay() === b.getDay();
    case 'monthly': return d.getDate() === b.getDate();
    case 'yearly': return d.getDate() === b.getDate() && d.getMonth() === b.getMonth();
  }
  return false;
}
const evOn = d => EVS().filter(e => occursOn(e, d)).sort((a, b) => (a.allDay ? '00:00' : a.start || '') < (b.allDay ? '00:00' : b.start || '') ? -1 : 1);
const at = (d, hm) => { const [h, m] = (hm || '00:00').split(':').map(Number); const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m); return x; };
function nextOcc(n, days) {
  const out = [], n0 = now();
  for (let i = 0; i < days && out.length < n; i++) {
    const d = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate() + i);
    for (const ev of evOn(d)) {
      const end = ev.allDay ? at(d, '23:59') : at(d, ev.end || ev.start);
      if (end < n0) continue;
      out.push({ ev, d, start: ev.allDay ? d : at(d, ev.start) });
      if (out.length >= n) break;
    }
  }
  return out;
}
function occLabel(o) {
  const n0 = now(), td = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate()), diff = Math.round((o.d - td) / 86400000);
  const day = diff === 0 ? 'Heute' : diff === 1 ? 'Morgen' : o.d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' });
  return day + (o.ev.allDay ? '' : ' ' + o.ev.start);
}
const linked = ev => !!(ev.onStart?.q || Object.keys(ev.onStart?.acts || {}).length || ev.onEnd?.q || Object.keys(ev.onEnd?.acts || {}).length);

/* Auslösen (nur solange die App offen ist – zuverlässig erst mit Home Assistant) */
const FIRED_LS = 'wohnwerk.fired.v1', SEEN_LS = 'wohnwerk.seen.v1';
let FIRED = {}; try { FIRED = JSON.parse(localStorage.getItem(FIRED_LS) || '{}'); } catch (e) {}
function runTrigger(tr) {
  if (!tr) return;
  if (tr.q) { const q = S.quick.find(x => x.id === tr.q); if (q) for (const [id, a] of Object.entries(q.acts || {})) if (BY[id]) applyAct(BY[id], a); }
  for (const [id, a] of Object.entries(tr.acts || {})) if (BY[id]) applyAct(BY[id], a);
}
function checkEvents() {
  const t = Date.now(); let last = 0;
  try { last = +localStorage.getItem(SEEN_LS) || t; } catch (e) { last = t; }
  const missed = [];
  for (let k = -1; k <= 0; k++) {
    const base = new Date(); const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + k);
    for (const ev of evOn(d)) for (const kind of ['s', 'e']) {
      const tr = kind === 's' ? ev.onStart : ev.onEnd; if (!tr || !(tr.q || Object.keys(tr.acts || {}).length)) continue;
      let when = kind === 's' ? (ev.allDay ? at(d, '00:00') : at(d, ev.start)) : (ev.allDay ? at(d, '23:59') : at(d, ev.end || ev.start));
      if (kind === 's' && ev.lead) when = new Date(when - ev.lead * 60000);
      const key = `${ev.id}|${ymd(d)}|${kind}`;
      if (FIRED[key] || when > t || when < last - 1000) continue;
      FIRED[key] = t;
      const what = `„${ev.title}“ – ${kind === 's' ? 'Beginn' : 'Ende'}`;
      if (t - when < 3 * 60000) { runTrigger(tr); log('switch', 'calendar', `Kalender: ${what} ausgeführt`); toast(`Kalender: ${ev.title}`); }
      else { missed.push(what + ' ' + hhmm(when)); log('hint', 'calendar', `Kalender verpasst (App war geschlossen): ${what} ${hhmm(when)}`); }
    }
  }
  for (const k of Object.keys(FIRED)) if (t - FIRED[k] > 3 * 86400000) delete FIRED[k];
  try { localStorage.setItem(FIRED_LS, JSON.stringify(FIRED)); localStorage.setItem(SEEN_LS, String(t)); } catch (e) {}
  if (missed.length) toast(`${missed.length} verpasste Kalender-Aktion${missed.length > 1 ? 'en' : ''} – siehe Verlauf`);
}

/* Monats- / Jahresansicht */
const CV = { mode: 'month', y: 0, m: 0, sel: null };
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
function monthCells(y, m) {
  const f = new Date(y, m, 1), start = (f.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), cells = [];
  for (let i = 0; i < start; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(new Date(y, m, d));
  while (cells.length % 7) cells.push(null);
  return cells;
}
function openCalendar(keep) {
  const n0 = now();
  if (!keep || !CV.y) { CV.y = n0.getFullYear(); CV.m = n0.getMonth(); CV.sel = ymd(n0); CV.mode = 'month'; }
  const draw = () => {
    const el = $('#calBody'); if (!el) return;
    const today = ymd(now());
    if (CV.mode === 'year') {
      el.innerHTML = `<div class="calnav"><button data-cn="-1">${ic('chevL')}</button><b>${CV.y}</b><button data-cn="1">${ic('chev')}</button><button class="btn" data-cm="month">Monat</button></div>
        <div class="calyear">${MON.map((mn, mi) => `<button class="cym" data-ym="${mi}"><b>${mn}</b><div class="cyg">${monthCells(CV.y, mi).map(d => d ? `<i class="${ymd(d) === today ? 't' : ''} ${evOn(d).length ? 'e' : ''}">${d.getDate()}</i>` : '<i></i>').join('')}</div></button>`).join('')}</div>`;
    } else {
      const sel = pymd(CV.sel), list = evOn(sel);
      el.innerHTML = `<div class="calnav"><button data-cn="-1">${ic('chevL')}</button><b>${MON[CV.m]} ${CV.y}</b><button data-cn="1">${ic('chev')}</button><button class="btn" data-cm="year">Jahr</button></div>
        <div class="calgrid" id="calGrid">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(w => `<span class="wd">${w}</span>`).join('')}
        ${monthCells(CV.y, CV.m).map(d => { if (!d) return '<span></span>'; const k = ymd(d), evs = evOn(d);
          return `<button class="cd ${k === today ? 't' : ''} ${k === CV.sel ? 's' : ''}" data-cd="${k}"><b>${d.getDate()}</b><span>${evs.slice(0, 3).map(e => `<i class="${linked(e) ? 'l' : ''} ${e.mine ? 'm' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div>
        <div class="caldayh"><b>${sel.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</b><button class="btn primary" id="calAdd">${ic('plus')} Termin</button></div>
        <div class="card">${list.length ? list.map(e => `<div class="row" data-ev="${e.id}"><div class="ricon ${linked(e) ? 'on' : ''}">${ic(linked(e) ? 'link' : 'calendar')}</div>
          <div class="rtxt"><b>${esc(e.title)}</b><span>${e.allDay ? 'Ganztägig' : e.start + (e.end ? '–' + e.end : '')}${e.rep && e.rep !== 'none' ? ' · ' + REP.find(r => r[0] === e.rep)[1] : ''}${e.mine ? ' · nur für mich' : ''}</span></div><span class="chev">${ic('chev')}</span></div>`).join('') : '<div class="note" style="border:0">Keine Termine an diesem Tag.</div>'}</div>`;
    }
    el.querySelectorAll('[data-cn]').forEach(b => b.onclick = () => { if (CV.mode === 'year') CV.y += +b.dataset.cn; else { CV.m += +b.dataset.cn; if (CV.m < 0) { CV.m = 11; CV.y--; } if (CV.m > 11) { CV.m = 0; CV.y++; } } draw(); });
    el.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { CV.mode = b.dataset.cm; draw(); });
    el.querySelectorAll('[data-ym]').forEach(b => b.onclick = () => { CV.m = +b.dataset.ym; CV.mode = 'month'; CV.sel = ymd(new Date(CV.y, CV.m, 1)); draw(); });
    el.querySelectorAll('[data-cd]').forEach(b => b.onclick = () => { CV.sel = b.dataset.cd; draw(); });
    el.querySelectorAll('[data-ev]').forEach(r => r.onclick = () => editEvent(EVS().find(e => e.id === r.dataset.ev)));
    const add = $('#calAdd', el); if (add) add.onclick = () => editEvent(null, CV.sel);
    const g = $('#calGrid', el);
    if (g) { let x0 = null; g.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
      g.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) el.querySelector(`[data-cn="${dx < 0 ? 1 : -1}"]`).click(); }); }
  };
  openSheet(shead('calendar', 'Kalender', 'Termine & Verknüpfungen') + '<div id="calBody"></div>', () => draw());
}
function trigEditor(id, tr) {
  tr = tr || {};
  const groups = ['group', 'light', 'switch', 'cover', 'thermostat', 'plug', 'speaker', 'tv', 'coffee', 'syncbox'];
  return `<div class="field"><label>Schnellaktion</label><select data-tq="${id}">${opt([['', '— keine'], ...S.quick.map(q => [q.id, q.name])], tr.q || '')}</select></div>
    <details class="trdev"><summary>Einzelne Geräte (${Object.keys(tr.acts || {}).length})</summary>
    ${groups.map(g => { const ds = DEV.filter(d => d.type === g && !d.measure); return ds.length ? `<div class="sectiontitle">${TYPE_NAME[g]}</div>` + ds.map(d => `<div class="field"><label>${esc(d.name)} <span class="sub">· ${roomName(d.room)}</span></label><select data-ta="${id}" data-dev="${d.id}">${opt(ACT_OPTS[g], tr.acts?.[d.id] || '')}</select></div>`).join('') : ''; }).join('')}</details>`;
}
function editEvent(ev, date) {
  const isNew = !ev;
  const e = ev ? deep(ev) : { id: 'e' + Date.now().toString(36), title: '', date: date || ymd(now()), allDay: false, start: '18:00', end: '19:00', rep: 'none', mine: false, lead: 0, onStart: {}, onEnd: {} };
  const h = shead('calendar', isNew ? 'Neuer Termin' : 'Termin', e.mine ? 'Nur für mich' : 'Für alle') + `
    <div class="card">
      <div class="field col"><label>Titel</label><input type="text" id="evT" value="${esc(e.title)}" placeholder="z. B. Urlaub, Filmabend"></div>
      <div class="field"><label>Datum</label><input type="date" id="evD" value="${e.date}"></div>
      <div class="field"><label>Ganztägig</label><label class="tog"><input type="checkbox" id="evAll" ${e.allDay ? 'checked' : ''}><span></span></label></div>
      <div class="field evtime"><label>Von</label><input type="time" id="evS" value="${e.start || ''}"></div>
      <div class="field evtime"><label>Bis</label><input type="time" id="evE" value="${e.end || ''}"></div>
      <div class="field"><label>Wiederholung</label><select id="evR">${opt(REP, e.rep || 'none')}</select></div>
      <div class="field" id="evUrow"><label>Wiederholen bis</label><input type="date" id="evU" value="${e.until || ''}"></div>
      <div class="field"><label>Für alle</label><label class="tog"><input type="checkbox" id="evShare" ${e.mine ? '' : 'checked'}><span></span></label></div>
    </div>
    <div class="sectiontitle">Zu Beginn auslösen</div><div class="card">${trigEditor('s', e.onStart)}
      <div class="field"><label>Vorlauf</label><select id="evL">${opt([['0', 'keiner'], ['5', '5 Min. vorher'], ['10', '10 Min. vorher'], ['15', '15 Min. vorher'], ['30', '30 Min. vorher'], ['60', '1 Std. vorher']], String(e.lead || 0))}</select></div></div>
    <div class="sectiontitle">Am Ende auslösen</div><div class="card">${trigEditor('e', e.onEnd)}</div>
    <div class="note" style="border:0;padding:0 4px 10px">Aktionen laufen vorerst nur, solange die App geöffnet ist. Mit Home Assistant werden sie zuverlässig zur richtigen Zeit ausgeführt.</div>
    <div class="btnrow"><button class="btn primary" id="evSave">Speichern</button>${isNew ? '' : '<button class="btn danger" id="evDel">Löschen</button>'}<button class="btn" id="evBack">Zurück</button></div>`;
  openSheet(h, r => {
    const vis = () => { const all = $('#evAll', r).checked; r.querySelectorAll('.evtime').forEach(x => x.style.display = all ? 'none' : ''); $('#evUrow', r).style.display = $('#evR', r).value === 'none' ? 'none' : ''; };
    $('#evAll', r).onchange = vis; $('#evR', r).onchange = vis; vis();
    const back = () => openCalendar(true);
    $('#evBack', r).onclick = back;
    $('#evSave', r).onclick = () => {
      e.title = $('#evT', r).value.trim() || 'Termin'; e.date = $('#evD', r).value || e.date; e.allDay = $('#evAll', r).checked;
      e.start = $('#evS', r).value || '00:00'; e.end = $('#evE', r).value || ''; if (e.end && e.end < e.start) e.end = e.start;
      e.rep = $('#evR', r).value; e.until = e.rep !== 'none' && $('#evU', r).value ? $('#evU', r).value : undefined;
      e.mine = !$('#evShare', r).checked; e.lead = +$('#evL', r).value || 0;
      for (const k of ['s', 'e']) {
        const tr = { q: $(`[data-tq="${k}"]`, r).value || undefined, acts: {} };
        r.querySelectorAll(`[data-ta="${k}"]`).forEach(s => { if (s.value) tr.acts[s.dataset.dev] = s.value; });
        if (k === 's') e.onStart = tr; else e.onEnd = tr;
      }
      const i = EVS().findIndex(x => x.id === e.id); if (i >= 0) EVS()[i] = e; else EVS().push(e);
      // Nicht rückwirkend auslösen, was heute schon vorbei ist
      const d = new Date(); for (const k of ['s', 'e']) { const key = `${e.id}|${ymd(d)}|${k}`; const w = k === 's' ? at(d, e.allDay ? '00:00' : e.start) : at(d, e.allDay ? '23:59' : (e.end || e.start)); if (w < d && occursOn(e, d)) FIRED[key] = Date.now(); }
      saveSettings(); CV.sel = e.date; const dd = pymd(e.date); CV.y = dd.getFullYear(); CV.m = dd.getMonth();
      toast(isNew ? 'Termin angelegt' : 'Termin gespeichert'); refresh(); back();
    };
    const del = $('#evDel', r); if (del) del.onclick = () => { if (!confirm(`„${e.title}“ löschen?`)) return; S.events = EVS().filter(x => x.id !== e.id); saveSettings(); refresh(); back(); };
  });
}

/* =====================================================================
   v0.6 – Weitere Kacheln: Gerätelauf, Raumklima, Fenster & Batterien,
   Luft & Pollen, Liste, Sonne, Müllabfuhr, Kamera, Wer ist zu Hause
   ===================================================================== */

/* ---------- Gerätelauf (Waschmaschine, Geschirrspüler …) ---------- */
const RUN_PROF = { wash: { name: 'Waschmaschine', on: 10, off: 5, min: 3 }, dish: { name: 'Geschirrspüler', on: 10, off: 3, min: 15 }, dry: { name: 'Trockner', on: 100, off: 5, min: 5 }, custom: { name: 'Eigene Werte', on: 10, off: 5, min: 5 } };
const runCfg = t => { const p = RUN_PROF[t.prof || 'wash'] || RUN_PROF.wash; return t.prof === 'custom' ? { on: t.on ?? p.on, off: t.off ?? p.off, min: t.min ?? p.min } : p; };
const RUN = {};
const durTxt = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? `${m} Min` : `${Math.floor(m / 60)} Std ${m % 60} Min`; };
function runTick() {
  const t0 = Date.now(), seen = new Set();
  for (const p of (S.tiles?.pages || [])) for (const t of p.tiles) if (t.type === 'run' && t.dev) seen.add(t.dev);
  for (const d of DEV) if (d.run && !seen.has(d.id) && RUN_PROF[d.run]) runStep(d, RUN_PROF[d.run], d.name, t0);
  for (const p of (S.tiles?.pages || [])) for (const t of p.tiles) if (t.type === 'run' && t.dev && BY[t.dev]) runStep(BY[t.dev], runCfg(t), t.title || BY[t.dev].name, t0);
}
function runStep(d, c, name, t0) {
  const w = d.st.on ? d.st.w : 0;
  const r = RUN[d.id] || (RUN[d.id] = { state: 'idle', since: t0, low: null });
  if (r.state !== 'running' && w >= c.on) { r.state = 'running'; r.since = t0; r.low = null; }
  else if (r.state === 'running') {
    if (w < c.off) { r.low = r.low || t0; if (t0 - r.low >= c.min * 60000) { r.state = 'done'; r.doneAt = r.low; log('hint', 'washer', `${name} ist fertig`); toast(`${name} ist fertig`); } }
    else r.low = null;
  }
}

/* ---------- Raumklima & Lüften ---------- */
const HUM = { bad: 66, kueche: 54, wohnen: 47, schlafen: 52, kind: 50, diele: 45, hwr: 57 };
const DTEMP = { kind: 21.2, schlafen: 18.4, kueche: 21.6, diele: 20.4, hwr: 19.3 };
function climateTick(dt) {
  for (const k of Object.keys(HUM)) {
    HUM[k] = clamp(HUM[k] + (Math.random() - 0.5) * 0.25 + ((k === 'bad' ? 55 : 48) - HUM[k]) * 0.0008 * dt, 28, 90);
    if (k === 'bad' && Math.random() < 0.0015 * dt) HUM.bad = 80; // jemand duscht
    if (k === 'kueche' && DEV.some(d => d.id === 'p_kaffee' && d.st.w > 500)) HUM.kueche = Math.min(75, HUM.kueche + 0.05 * dt);
  }
  for (const k of Object.keys(DTEMP)) DTEMP[k] = Math.round((DTEMP[k] + (Math.random() - 0.5) * 0.03) * 100) / 100;
}
const absHum = (T, RH) => 6.112 * Math.exp(17.67 * T / (T + 243.5)) * RH * 2.1674 / (273.15 + T);
function roomClimate(rid) {
  const th = DEV.find(d => d.room === rid && d.type === 'thermostat'), m = DEV.find(d => d.room === rid && d.type === 'motion');
  const t = th ? th.st.cur : m ? m.st.temp : DTEMP[rid];
  return { t, h: HUM[rid] != null ? Math.round(HUM[rid]) : null };
}
function airAdvice(rid) {
  const C = S.climate, c = roomClimate(rid), wx = WX.data?.current, out = { ...c, lvl: 0, txt: 'Alles gut', rid };
  if (c.t == null || c.h == null) return out;
  const rng = C.temps[rid] || [20, 22];
  const ahIn = absHum(c.t, c.h), ahOut = wx && wx.relative_humidity_2m != null ? absHum(wx.temperature_2m, wx.relative_humidity_2m) : null;
  const worth = ahOut == null || ahOut < ahIn - 1;
  const dur = !wx ? 5 : wx.temperature_2m < 5 ? 5 : wx.temperature_2m < 15 ? 10 : 18;
  if (c.h >= C.urgent) Object.assign(out, worth ? { lvl: 3, txt: `Dringend lüften · ${dur} Min.` } : { lvl: 2, txt: 'Sehr feucht – draußen aber feuchter' });
  else if (c.h >= C.warn) Object.assign(out, worth ? { lvl: 2, txt: `Lüften empfohlen · ${dur} Min.` } : { lvl: 1, txt: 'Lüften bringt gerade nichts' });
  else if (c.h < C.dry) Object.assign(out, { lvl: 1, txt: 'Luft zu trocken – nicht lüften' });
  else if (c.t < rng[0] - 0.5) Object.assign(out, { lvl: 1, txt: `Zu kühl (Ziel ${rng[0]}–${rng[1]} °C)` });
  else if (c.t > rng[1] + 0.5) Object.assign(out, { lvl: 1, txt: `Zu warm (Ziel ${rng[0]}–${rng[1]} °C)` });
  out.dur = dur; out.worth = worth; out.ahIn = ahIn; out.ahOut = ahOut;
  return out;
}
const climateRooms = () => FLOOR.rooms.filter(r => !r.outdoor && HUM[r.id] != null);

/* ---------- Luft & Pollen ---------- */
const POLLEN = [['alder', 'Erle'], ['birch', 'Birke'], ['grass', 'Gräser'], ['mugwort', 'Beifuß'], ['ragweed', 'Ambrosia'], ['olive', 'Olive']];
let AQ = { data: null, t: 0, err: null, busy: false, key: '' };
function airq() {
  const key = S.lat + ',' + S.lon;
  if (!AQ.busy && (key !== AQ.key || Date.now() - AQ.t > 15 * 60000)) {
    AQ.busy = true; AQ.key = key;
    fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${S.lat}&longitude=${S.lon}&current=european_aqi,pm10,pm2_5,nitrogen_dioxide,ozone,${POLLEN.map(p => p[0] + '_pollen').join(',')}&timezone=auto`)
      .then(r => { if (!r.ok) throw 0; return r.json(); })
      .then(j => { AQ.data = j; AQ.err = null; AQ.t = Date.now(); })
      .catch(() => { AQ.err = 'Luftdaten nicht erreichbar'; AQ.t = Date.now() - 13 * 60000; })
      .finally(() => { AQ.busy = false; refresh(); });
  }
  return AQ.data;
}
const aqiTxt = v => v == null ? '–' : v <= 20 ? 'Gut' : v <= 40 ? 'Ordentlich' : v <= 60 ? 'Mäßig' : v <= 80 ? 'Schlecht' : v <= 100 ? 'Sehr schlecht' : 'Extrem';
const aqiCol = v => v == null ? 'var(--muted)' : v <= 20 ? '#1fa971' : v <= 40 ? '#7cc443' : v <= 60 ? '#e6b800' : v <= 80 ? '#f07c1a' : '#e0313a';
const polTxt = v => v == null ? '–' : v < 1 ? 'keine' : v <= 10 ? 'gering' : v <= 50 ? 'mittel' : 'hoch';
const polCol = v => v == null || v < 1 ? 'var(--muted)' : v <= 10 ? '#7cc443' : v <= 50 ? '#e6b800' : '#e0313a';

/* ---------- Sonne ---------- */
function sunTimes(day) {
  const base = new Date(day.getFullYear(), day.getMonth(), day.getDate()); let rise = null, set = null, prev = null;
  for (let m = 0; m <= 1440; m += 2) {
    const t = new Date(base.getTime() + m * 60000), e = sunElev(t, S.lat, S.lon) + 0.833;
    if (prev != null) { if (prev < 0 && e >= 0) rise = t; if (prev >= 0 && e < 0) set = t; }
    prev = e;
  }
  return { rise, set };
}

/* ---------- Müllabfuhr ---------- */
const WTYPES = [['rest', 'Restmüll', '#5f646b'], ['gelb', 'Gelbe Tonne', '#f2c200'], ['pappe', 'Pappe', '#2f6fd6'], ['bio', 'Bio', '#8a5a2b']];
const wName = k => (WTYPES.find(w => w[0] === k) || [, k])[1];
const wCol = k => (WTYPES.find(w => w[0] === k) || [, , '#888'])[2];
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], WDL = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const NTH = [['1', '1.'], ['2', '2.'], ['3', '3.'], ['4', '4.'], ['-1', 'letzten']];
const wMode = r => r.mode || (r.every > 0 ? 'w' : r.start ? 'once' : '');
function nthWd(y, m, n, wd) { // n-ter Wochentag im Monat, n = -1 → letzter
  if (n > 0) { const f = new Date(y, m, 1), d = 1 + (wd - f.getDay() + 7) % 7 + (n - 1) * 7; const r = new Date(y, m, d); return r.getMonth() === m ? r : null; }
  const l = new Date(y, m + 1, 0); return new Date(y, m, l.getDate() - (l.getDay() - wd + 7) % 7);
}
function ruleDates(r, from, to) { // Termine einer Regel im Zeitraum [from, to)
  const out = [], mode = wMode(r);
  if (mode === 'w' && r.start && r.every > 0) {
    const s = pymd(r.start), step = r.every * 7;
    const diff = Math.round((from - s) / 86400000); let n = Math.max(0, Math.ceil(diff / step));
    for (let d = new Date(s.getFullYear(), s.getMonth(), s.getDate() + n * step); d < to; n++, d = new Date(s.getFullYear(), s.getMonth(), s.getDate() + n * step)) out.push(d);
  } else if (mode === 'm' && r.wd != null && r.nth) {
    const s = r.start ? pymd(r.start) : from;
    for (let i = 0; new Date(from.getFullYear(), from.getMonth() + i, 1) < to; i++) { const b = new Date(from.getFullYear(), from.getMonth() + i, 1), d = nthWd(b.getFullYear(), b.getMonth(), +r.nth, +r.wd); if (d && d >= from && d < to && d >= s) out.push(d); }
  } else if (mode === 'once' && r.start) { const d = pymd(r.start); if (d >= from && d < to) out.push(d); }
  const mv = r.moves || [], gone = new Set(mv.map(x => x.from));
  for (const x of r.extra || []) { const d = pymd(x); if (d >= from && d < to) out.push(d); }
  const res = out.filter(d => !gone.has(ymd(d)));
  for (const x of mv.map(m => m.to).filter(Boolean)) { const d = pymd(x); if (d >= from && d < to) res.push(d); }
  return res;
}
function wastePickups(days = 70) {
  const W = S.waste, map = {}, t0 = new Date(), today = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate()), to = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
  const add = (d, k) => { const key = ymd(d); (map[key] = map[key] || new Set()).add(k); };
  for (const r of W.rules || []) for (const d of ruleDates(r, today, to)) add(d, r.type);
  for (const e of W.ics || []) { const d = pymd(e.date); if (d >= today && d < to) add(d, e.type); }
  return Object.keys(map).sort().map(k => ({ date: pymd(k), types: [...map[k]] }));
}
const fmtD = (s, long) => pymd(s).toLocaleDateString('de-DE', long ? { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' } : { weekday: 'short', day: '2-digit', month: '2-digit' });
function ruleText(r) {
  if (!r) return 'nicht eingetragen';
  const m = wMode(r), ex = (r.extra || []).length + (r.moves || []).length;
  const base = m === 'w' ? (r.every === 1 ? 'jede Woche' : `alle ${r.every} Wochen`) + (r.start ? ' · ' + WDL[pymd(r.start).getDay()] : '')
    : m === 'm' ? `monatlich · ${NTH.find(n => n[0] === String(r.nth))?.[1] || ''} ${WDL[r.wd] || ''}`
    : m === 'once' ? 'nur einzelne Termine' : (r.extra || []).length ? 'nur einzelne Termine' : 'nicht eingetragen';
  return base + (ex ? ` · ${ex} Sondertermin${ex > 1 ? 'e' : ''}` : '');
}
const wasteNoRhythm = () => (S.waste.rules || []).some(r => r.start && !r.every && !r.mode);
function dayWord(d) {
  const t0 = new Date(), td = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate()), diff = Math.round((d - td) / 86400000);
  return diff === 0 ? 'Heute' : diff === 1 ? 'Morgen' : d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' });
}
const wDots = types => types.map(k => `<i class="wdot" style="background:${wCol(k)}"></i>`).join('');
function wasteTick() {
  const W = S.waste; if (!W) return;
  const n = new Date(), tm = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  const p = wastePickups(3).find(x => ymd(x.date) === ymd(tm)); if (!p) return;
  const key = 'waste|' + ymd(tm);
  if (FIRED[key] || n < at(n, W.remind || '18:00')) return;
  FIRED[key] = Date.now(); try { localStorage.setItem(FIRED_LS, JSON.stringify(FIRED)); } catch (e) {}
  const txt = `Morgen Abholung: ${p.types.map(wName).join(' + ')} – Tonnen rausstellen`;
  log('hint', 'trash', txt); toast(txt);
}
function parseIcs(txt) {
  const lines = txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), out = []; let ev = null;
  const typeOf = s => { s = s.toLowerCase(); return /bio/.test(s) ? 'bio' : /papier|pappe|ppk/.test(s) ? 'pappe' : /gelb|wertstoff|verpack/.test(s) ? 'gelb' : /rest|hausm/.test(s) ? 'rest' : null; };
  for (const l of lines) {
    if (l === 'BEGIN:VEVENT') ev = {};
    else if (l === 'END:VEVENT') { if (ev && ev.date && ev.type) out.push(ev); ev = null; }
    else if (ev && l.startsWith('DTSTART')) { const m = l.match(/:(\d{4})(\d{2})(\d{2})/); if (m) ev.date = `${m[1]}-${m[2]}-${m[3]}`; }
    else if (ev && l.startsWith('SUMMARY')) { ev.title = l.split(':').slice(1).join(':'); ev.type = typeOf(ev.title); }
  }
  return out;
}

/* ---------- Wer ist zu Hause ---------- */
const initials = n => String(n || '?').trim().split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();
const PCOLS = ['#2f7cf6', '#e0478f', '#17a673', '#f08c2e', '#7c5cff', '#d6453d', '#0aa5b8', '#8a5a2b'];

/* ---------- Kachel-Inhalte der neuen Typen ---------- */
/* ---------- Hochkant-Ansichten ---------- */
const BIN = { rest: ['#4a4f57', '#2a2d33'], gelb: ['#f2c200', '#d9a900'], pappe: ['#2f6fd6', '#2257b0'], bio: ['#8a5a2b', '#5c3a1a'] };
function binSvg(k, open) {
  const [b, l] = BIN[k] || ['#888', '#666'];
  return `<svg class="bin ${open ? 'open' : ''}" viewBox="0 0 60 84"><path d="M10 22h40l-4 52H14z" fill="${b}"/><path d="M14 30h32M15 44h30M16 58h28" stroke="rgba(0,0,0,.18)" stroke-width="2"/>
    <rect x="22" y="64" width="16" height="4" rx="2" fill="rgba(255,255,255,.35)"/><circle cx="17" cy="77" r="5" fill="#222"/><circle cx="43" cy="77" r="5" fill="#222"/><circle cx="17" cy="77" r="2" fill="#777"/><circle cx="43" cy="77" r="2" fill="#777"/>
    <g class="lid"><rect x="6" y="15" width="48" height="8" rx="3" fill="${l}"/><rect x="24" y="11" width="12" height="5" rx="2" fill="${l}"/></g></svg>`;
}
const listRows = rows => `<div class="tl">${rows.map(([a, b, c]) => `<div class="tlr${c ? ' ' + c : ''}"><b>${a}</b><span>${b}</span></div>`).join('')}</div>`;
function tileTall(t) {
  const head = (icn, name) => `<div class="kt-h">${ic(icn)}<span>${esc(name)}</span></div>`;
  if (t.type === 'sync') {
    const d = DEV.find(x => x.type === 'syncbox'); if (!d) return null;
    return { on: d.st.sync, html: head('sync', tileName(t)) + `<div class="kt-v">${d.st.sync ? 'läuft' : 'aus'}<small>${esc(SYNC_MODE[d.st.mode])} · ${esc(SYNC_INT[d.st.intensity])}</small></div>` +
      listRows([['Eingang', esc((S.syncInputs || [])[d.st.input - 1] || 'HDMI ' + d.st.input)], ['Helligkeit', d.st.bri + ' %'], ...(d.lights || []).filter(id => BY[id]).map(id => [esc(BY[id].name), BY[id].st.sync ? 'Sync' : BY[id].st.on ? 'an' : 'aus'])]) };
  }
  if (t.type === 'coffee') {
    const d = DEV.find(x => x.type === 'coffee'); if (!d) return null; const cs = coffeeStats();
    return { on: d.st.state === 'brew', warn: ['water', 'tray', 'milk'].includes(d.st.state), html: head('coffee', tileName(t)) + `<div class="kt-v">${esc(coffeeShort(d))}<small>${esc(coffeeText(d))}</small></div>` +
      listRows([['Heute', `${cs.today} Tassen`], ['Woche', `${cs.week} Tassen`], ['Pro Tasse', `${fmtCt(cs.ct)} · ${Math.round(cs.kwh * 1000)} Wh`], ['Wasser', d.st.water + ' %'], ['Schale', d.st.tray + ' %']]) };
  }
  if (t.type === 'host') {
    const w = hostWarnings();
    return { warn: w.length > 0, html: head('server', tileName(t)) + `<div class="kt-v">${w.length ? w.length : '✓'}<small>${w.length ? 'Hinweise' : 'Alles in Ordnung'}</small></div>` + listRows(hostRows().map(([a, v]) => [a, v])) };
  }
  if (t.type === 'power') {
    const td = pwSum('day', 0), wk = pwSum('week', 0), mo = pwSum('month', 0), yr = pwSum('year', 0);
    return { html: head('euro', tileName(t)) + `<div class="kt-v">${eur(td.cost)}<small>heute · ${fmt1(td.grid)} kWh</small></div>` +
      listRows([['Woche', `${eur(wk.cost)} · ${Math.round(wk.grid)} kWh`], ['Monat', `${eur(mo.cost)} · ${Math.round(mo.grid)} kWh`], ['Hochr. Monat', eur(pwProject('month'))], ['Abr.-Jahr', `${eur(yr.cost)}`], ['Solar gespart', eur(mo.saved)]]) };
  }
  if (CAT[t.type]) {
    const s = catSummary(t.type, t.room), ds = catDevs(t.type, t.room).sort((a, b) => !!isOn(b) - !!isOn(a));
    return { on: s.on, warn: s.warn, html: head(CAT[t.type].icon, tileName(t)) + `<div class="kt-v">${s.v}<small>${esc(s.s)}</small></div>` +
      listRows(ds.slice(0, 6).map(d => [esc(d.name), esc(d.type === 'cover' ? Math.round(d.st.pos) + ' %' : d.type === 'thermostat' ? fmt1(d.st.cur) + '°' : isOn(d) ? (badgeText(d) || 'an') : 'aus'), isOn(d) ? 'on' : ''])) };
  }
  if (t.type === 'clock') {
    const n = now(), a = sunTimes(n), kw = (() => { const d = new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); const dn = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - dn); return Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7); })();
    return { html: `<div class="kt-time">${hhmm(n)}</div>${t.noDate ? '' : `<div class="kt-date">${n.toLocaleDateString('de-DE', { weekday: 'long' })}<br>${n.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}</div>`}` +
      listRows([[ic('sunrise'), a.rise ? hhmm(a.rise) : '–'], [ic('moon'), a.set ? hhmm(a.set) : '–'], ['KW', String(kw)]]) };
  }
  if (t.type === 'weather') {
    const j = weather(); if (!j) return null;
    const c = j.current;
    return { html: `<div class="kt-h">${ic(wIcon(c.weather_code, c.is_day))}<span>${esc(t.title || S.ortName || 'Wetter')}</span></div>
      <div class="kt-v">${Math.round(c.temperature_2m)}°<small>${esc(WMO[c.weather_code] || '')}</small></div>` +
      listRows(wxHours(j, 6).slice(1).map(h => [`${String(h.t.getHours()).padStart(2, '0')} Uhr`, `${ic(wIcon(h.c, h.day))} ${Math.round(h.temp)}°`])) };
  }
  if (t.type === 'energy') {
    const so = SOL();
    return { on: (so?.st.pv || 0) > 0, html: head('bolt', tileName(t)) + `<div class="kt-v">${fmtW(sim.cons)}<small>Verbrauch</small></div>` +
      listRows([[ic('sun') + 'Solar', fmtW(so?.st.pv || 0)], [ic('battery') + 'Akku', (so ? Math.round(so.st.soc) : '–') + ' %'], [ic('grid2') + (sim.grid >= 0 ? 'Netz' : 'Einsp.'), fmtW(Math.abs(sim.grid))]]) };
  }
  if (t.type === 'climate') {
    weather();
    const list = climateRooms().map(r => airAdvice(r.id)).sort((a, b) => b.lvl - a.lvl), need = list.filter(a => a.lvl >= 2);
    return { warn: need.length > 0, html: head('drop', tileName(t)) + listRows(list.slice(0, 6).map(a => [esc(roomName(a.rid)), `${fmt1(a.t)}° · ${a.h} %`, 'lv' + a.lvl])) +
      `<div class="kt-x">${need.length ? esc(need[0].txt) : 'Alles gut'}</div>` };
  }
  if (t.type === 'status') {
    const open = DEV.filter(d => d.type === 'contact' && d.st.open), low = DEV.filter(d => d.st.bat != null && d.st.bat < (S.batWarn || 20)), ok = !open.length && !low.length;
    const bats = DEV.filter(d => d.st.bat != null).sort((a, b) => a.st.bat - b.st.bat);
    return { on: ok, warn: !ok, html: head('shield', tileName(t)) + `<div class="kt-v">${ok ? '✓' : open.length + low.length}<small>${ok ? 'Alles zu · Akkus ok' : 'Hinweise'}</small></div>` +
      listRows([...open.map(d => [esc(d.name), 'offen', 'lv3']), ...bats.slice(0, 5).map(d => [esc(d.name + ' ' + roomName(d.room)), d.st.bat + ' %', d.st.bat < (S.batWarn || 20) ? 'lv3' : ''])].slice(0, 6)) };
  }
  if (t.type === 'air') {
    const j = airq(); if (!j) return null;
    const c = j.current;
    return { html: head('leaf', tileName(t)) + `<div class="kt-v" style="color:${aqiCol(c.european_aqi)}">${Math.round(c.european_aqi ?? 0)}<small>Luft: ${aqiTxt(c.european_aqi)}</small></div>` +
      listRows(POLLEN.map(([k, n]) => [`<i class="pd" style="background:${polCol(c[k + '_pollen'])}"></i>${n}`, polTxt(c[k + '_pollen'])])) };
  }
  if (t.type === 'list') {
    const L = (S.lists = S.lists || {})[t.id] || [], open = L.filter(x => !x.done);
    return { html: head('list', t.title || 'Einkaufsliste') + `<div class="tl">${open.slice(0, 8).map(x => `<div class="tlr"><b>• ${esc(x.text)}</b></div>`).join('') || '<div class="kt-x">Liste ist leer</div>'}${open.length > 8 ? `<div class="kt-x">+ ${open.length - 8} weitere</div>` : ''}</div>` };
  }
  if (t.type === 'sun') {
    const n = now(), a = sunTimes(n), b = sunTimes(new Date(n.getTime() + 86400000));
    const next = a.rise && n < a.rise ? ['Aufgang', a.rise] : a.set && n < a.set ? ['Untergang', a.set] : ['Aufgang', b.rise];
    return { html: head('sunrise', tileName(t)) + `<div class="kt-v">${next[1] ? hhmm(next[1]) : '–'}<small>${next[0]} · in ${next[1] ? durTxt(next[1] - n) : '–'}</small></div>` +
      listRows([['Aufgang', a.rise ? hhmm(a.rise) : '–'], ['Untergang', a.set ? hhmm(a.set) : '–'], ['Tageslänge', a.rise && a.set ? durTxt(a.set - a.rise) : '–'], ['Morgen', b.rise ? hhmm(b.rise) : '–']]) };
  }
  if (t.type === 'people') {
    const P = S.people || [], home = P.filter(p => p.home);
    if (!P.length) return null;
    return { on: home.length > 0, html: head('users', tileName(t)) + `<div class="kt-v">${home.length}<small>von ${P.length} zu Hause</small></div>` +
      listRows(P.map(p => [`<i class="av" style="background:${p.color}">${esc(initials(p.name))}</i>${esc(p.name)}`, p.home ? 'zu Hause' : 'unterwegs', p.home ? 'on' : ''])) };
  }
  if (t.type === 'run') {
    const d = BY[t.dev]; if (!d) return null;
    const r = RUN[d.id] || { state: 'idle' }, n = Date.now();
    const v = r.state === 'running' ? 'läuft' : r.state === 'done' ? 'fertig' : 'aus';
    return { on: r.state === 'running', warn: r.state === 'done', html: head('washer', t.title || RUN_PROF[t.prof || 'wash'].name) +
      `<div class="runbig ${r.state}">${ic('washer')}</div><div class="kt-v">${v}<small>${r.state === 'running' ? 'seit ' + durTxt(n - r.since) : r.state === 'done' ? 'antippen zum Quittieren' : 'bereit'}</small></div>` +
      (r.state === 'running' ? `<div class="kt-x">${fmtW(d.st.w)}</div>` : '') };
  }
  if (t.type === 'waste') {
    const ps = wastePickups(); if (!ps.length) return null;
    const td = new Date(new Date().toDateString()), p = ps[0], diff = Math.round((p.date - td) / 86400000);
    const show = diff <= 1, outNow = diff === 0 || (diff === 1 && new Date() >= at(new Date(), S.waste.remind || '18:00'));
    const rest = ps.slice(show ? 1 : 0, show ? 3 : 5);
    return { warn: show, html: head('trash', tileName(t)) + (show
      ? `<div class="bins n${p.types.length}">${p.types.map(k => binSvg(k, outNow)).join('')}</div><div class="kt-v">${diff === 0 ? 'Heute' : 'Morgen'}<small>${esc(p.types.map(wName).join(' + '))}</small></div>${outNow ? `<div class="kt-x wout">${diff === 0 ? 'Wird heute abgeholt' : 'Rausstellen!'}</div>` : ''}`
      : '') + `<div class="tl">${rest.map(x => `<div class="tlr"><b>${dayWord(x.date)}</b><span>${wDots(x.types)}</span></div>`).join('')}</div>` +
      (show ? '' : `<div class="kt-x" style="margin-top:auto">${esc(ps[0].types.map(wName).join(' + '))} als Nächstes</div>`) };
  }
  return null;
}
function tileBody2(t, wide) {
  if (t.type === 'sync') {
    const d = DEV.find(x => x.type === 'syncbox'), head = `<div class="kt-h">${ic('sync')}<span>${esc(tileName(t))}</span></div>`;
    if (!d) return { html: head + '<div class="kt-x">Keine Sync Box angelegt</div>' };
    return { on: d.st.sync, html: head + `<div class="kt-v">${d.st.sync ? 'läuft' : 'aus'}<small>${d.st.sync ? SYNC_MODE[d.st.mode] + ' · ' + SYNC_INT[d.st.intensity] : 'HDMI ' + d.st.input + ' · ' + esc((S.syncInputs || [])[d.st.input - 1] || '')}</small></div>${wide ? `<div class="kt-x">${(d.lights || []).length} Lampen · Helligkeit ${d.st.bri} %</div>` : ''}` };
  }
  if (t.type === 'coffee') {
    const d = DEV.find(x => x.type === 'coffee'), head = `<div class="kt-h">${ic('coffee')}<span>${esc(tileName(t))}</span></div>`;
    if (!d) return { html: head + '<div class="kt-x">Kein Kaffeevollautomat angelegt</div>' };
    const cs = coffeeStats();
    return { on: d.st.state === 'brew', warn: ['water', 'tray', 'milk'].includes(d.st.state), html: head + `<div class="kt-v">${esc(coffeeShort(d))}<small>${cs.today} heute · ${fmtCt(cs.ct)}/Tasse</small></div>${wide ? `<div class="kt-x">${esc(coffeeText(d))} · Woche ${cs.week} Tassen</div>` : ''}` };
  }
  if (t.type === 'host') {
    const w = hostWarnings(), head = `<div class="kt-h">${ic('server')}<span>${esc(tileName(t))}</span></div>`;
    return { warn: w.length > 0, html: head + `<div class="kt-v">${w.length ? w.length : '✓'}<small>${w.length ? esc(w[0]) : `CPU ${Math.round(HOST.cpu)} % · ${Math.round(HOST.temp)} °C`}</small></div>${wide ? `<div class="kt-x">RAM ${Math.round(HOST.ram)} % · Speicher ${Math.round(HOST.disk)} %</div>` : ''}` };
  }
  if (t.type === 'power') {
    const td = pwSum('day', 0), head = `<div class="kt-h">${ic('euro')}<span>${esc(tileName(t))}</span></div>`;
    if (!wide) return { html: head + `<div class="kt-v">${eur(td.cost)}<small>heute · ${fmt1(td.grid)} kWh</small></div>` };
    const mo = pwSum('month', 0), days = pwSeries('month', 0);
    const mx = Math.max(0.1, ...days.map(d => d.cost)), today = new Date(now()).getDate();
    return { html: head + `<div class="pwrow"><div class="kt-v">${eur(td.cost)}<small>heute · ${fmt1(td.grid)} kWh</small></div><div class="kt-v r">${eur(mo.cost)}<small>Monat · Hochr. ${eur(pwProject('month'))}</small></div></div>
      <div class="pwbars">${days.map((d, i) => `<i class="${i + 1 === today ? 'now' : ''}" style="height:${Math.max(4, d.cost / mx * 100)}%"></i>`).join('')}</div>` };
  }
  if (t.type === 'run') {
    const d = BY[t.dev]; if (!d) return { html: `<div class="kt-h">${ic('washer')}<span>Gerätelauf</span></div><div class="kt-x">Steckdose wählen – im Bearbeiten-Modus antippen</div>` };
    const r = RUN[d.id] || { state: 'idle' }, n = Date.now();
    const v = r.state === 'running' ? 'läuft' : r.state === 'done' ? 'fertig' : 'aus';
    const s = r.state === 'running' ? `seit ${durTxt(n - r.since)} · ${fmtW(d.st.w)}` : r.state === 'done' ? `seit ${durTxt(n - r.doneAt)} · antippen zum Quittieren` : 'bereit';
    return { on: r.state === 'running', warn: r.state === 'done', html: `<div class="kt-h">${ic('washer')}<span>${esc(t.title || RUN_PROF[t.prof || 'wash'].name)}</span></div><div class="kt-v">${v}<small>${esc(s)}</small></div>` };
  }
  if (t.type === 'climate') {
    weather();
    const list = climateRooms().map(r => airAdvice(r.id)).sort((a, b) => b.lvl - a.lvl);
    const need = list.filter(a => a.lvl >= 2);
    const head = `<div class="kt-h">${ic('drop')}<span>${esc(tileName(t))}</span></div>`;
    if (!wide) return { on: false, warn: need.length > 0, html: head + `<div class="kt-v">${need.length ? need.length : '✓'}<small>${need.length ? (need.length === 1 ? 'Raum lüften' : 'Räume lüften') : 'Alles gut'}</small></div>` };
    return { warn: need.length > 0, html: head + `<div class="clist">${list.slice(0, 3).map(a => `<div class="cl lv${a.lvl}"><b>${esc(roomName(a.rid))}</b><span>${fmt1(a.t)}° · ${a.h} %</span><em>${esc(a.txt)}</em></div>`).join('')}</div>` };
  }
  if (t.type === 'status') {
    const open = DEV.filter(d => d.type === 'contact' && d.st.open), low = DEV.filter(d => d.st.bat != null && d.st.bat < (S.batWarn || 20));
    const ok = !open.length && !low.length;
    return { on: ok, warn: !ok, html: `<div class="kt-h">${ic('shield')}<span>${esc(tileName(t))}</span></div>
      <div class="kt-v">${ok ? '✓' : open.length + low.length}<small>${ok ? 'Alles zu · Akkus ok' : [open.length ? open.length + ' offen' : '', low.length ? low.length + ' Akku schwach' : ''].filter(Boolean).join(' · ')}</small></div>
      ${wide && !ok ? `<div class="kt-x">${esc([...open.map(d => d.name + ' ' + roomName(d.room)), ...low.map(d => d.name + ' ' + roomName(d.room) + ' ' + d.st.bat + ' %')].join(', '))}</div>` : ''}` };
  }
  if (t.type === 'air') {
    const j = airq(), head = `<div class="kt-h">${ic('leaf')}<span>${esc(tileName(t))}</span></div>`;
    if (!j) return { html: head + `<div class="kt-x">${AQ.err ? esc(AQ.err) : 'Lädt …'}</div>` };
    const c = j.current, sel = t.pollen || ['birch', 'grass', 'alder'];
    return { html: head + `<div class="kt-v" style="color:${aqiCol(c.european_aqi)}">${Math.round(c.european_aqi ?? 0)}<small>Luft: ${aqiTxt(c.european_aqi)}</small></div>
      <div class="pol">${sel.slice(0, wide ? 6 : 2).map(k => `<span><i style="background:${polCol(c[k + '_pollen'])}"></i>${esc(POLLEN.find(p => p[0] === k)?.[1] || k)}${wide ? ' ' + polTxt(c[k + '_pollen']) : ''}</span>`).join('')}</div>` };
  }
  if (t.type === 'list') {
    const L = (S.lists = S.lists || {})[t.id] || [], open = L.filter(x => !x.done);
    return { html: `<div class="kt-h">${ic('list')}<span>${esc(t.title || 'Einkaufsliste')}</span></div>
      ${wide ? `<div class="kl">${open.slice(0, 4).map(x => `<span>${esc(x.text)}</span>`).join('') || '<em>Liste ist leer</em>'}${open.length > 4 ? `<em>+ ${open.length - 4} weitere</em>` : ''}</div>` : `<div class="kt-v">${open.length}<small>offen</small></div>`}` };
  }
  if (t.type === 'sun') {
    const n = now(), a = sunTimes(n), b = sunTimes(new Date(n.getTime() + 86400000));
    const next = a.rise && n < a.rise ? ['Aufgang', a.rise] : a.set && n < a.set ? ['Untergang', a.set] : ['Aufgang', b.rise];
    const len = a.rise && a.set ? durTxt(a.set - a.rise) : '–';
    return { html: `<div class="kt-h">${ic('sunrise')}<span>${esc(tileName(t))}</span></div>
      <div class="kt-v">${next[1] ? hhmm(next[1]) : '–'}<small>${next[0]} · in ${next[1] ? durTxt(next[1] - n) : '–'}</small></div>
      ${wide ? `<div class="kt-x">${ic('sunrise')} ${a.rise ? hhmm(a.rise) : '–'} &nbsp; ${ic('moon')} ${a.set ? hhmm(a.set) : '–'} &nbsp; Tag ${len}</div>` : ''}` };
  }
  if (t.type === 'waste') {
    const ps = wastePickups(), head = `<div class="kt-h">${ic('trash')}<span>${esc(tileName(t))}</span></div>`;
    if (!ps.length) return { html: head + `<div class="kt-x">${wasteNoRhythm() ? 'Rhythmus fehlt – in Verwaltung → Müllabfuhr die Tonne antippen' : 'Keine Termine – in Verwaltung → Müllabfuhr eintragen'}</div>` };
    const p = ps[0], soon = Math.round((p.date - new Date(new Date().toDateString())) / 86400000) <= 1;
    return { warn: soon, html: head + `<div class="kt-v">${dayWord(p.date)}<small>${wDots(p.types)} ${esc(p.types.map(wName).join(' + '))}</small></div>
      ${wide ? `<div class="kt-x wn">${ps.slice(1, 4).map(x => `${dayWord(x.date)} ${wDots(x.types)}`).join(' &nbsp; ')}</div>` : ''}${wasteNoRhythm() ? '<div class="kt-x wwarn">Rhythmus fehlt bei einer Tonne</div>' : ''}` };
  }
  if (t.type === 'cam') {
    const d = BY[t.dev] || DEV.find(x => x.type === 'camera');
    return { html: `<div class="kt-camview"><span>${ic('camera')}</span><b>${esc(t.title || d?.name || 'Kamera')}</b><em>${d?.st.last ? 'Ereignis ' + hhmm(d.st.last) : 'Bild kommt mit Home Assistant'}</em></div>` };
  }
  if (t.type === 'people') {
    const P = S.people || [], home = P.filter(p => p.home);
    return { on: home.length > 0, html: `<div class="kt-h">${ic('users')}<span>${esc(tileName(t))}</span></div>
      ${P.length ? `<div class="kt-v">${home.length}<small>von ${P.length} zu Hause</small></div><div class="avs">${P.map(p => `<i class="${p.home ? '' : 'away'}" style="background:${p.color}">${esc(initials(p.name))}</i>`).join('')}</div>` : '<div class="kt-x">Personen in der Verwaltung anlegen</div>'}` };
  }
  return null;
}
function speakerCtl(t) { // Lautsprecher-Kachel mit Steuerung
  const p = catDevs('speaker', t.room).find(d => d.st.playing); if (!p) return null;
  const tr = trackOf(p.st);
  return { on: true, html: `<div class="kt-h">${ic(devIcon(p))}<span>${esc(p.name)} · ${esc(roomName(p.room))}</span></div>
    <div class="kt-np"><b>${esc(tr[0])}</b><span>${esc(tr[1])} · ${p.st.vol} %</span></div>
    <div class="kt-tc"><button data-tc="prev" data-d="${p.id}">${ic('prev')}</button><button data-tc="pp" data-d="${p.id}">${ic('pause')}</button><button data-tc="next" data-d="${p.id}">${ic('next')}</button></div>` };
}
function tileCtl(btn) {
  const d = BY[btn.dataset.d]; if (!d) return;
  const lead = d.st.group && BY[d.st.group] ? BY[d.st.group] : d;
  if (btn.dataset.tc === 'pp') setDev(d.id, { playing: !d.st.playing });
  else setDev(d.id, { idx: Math.max(0, (lead.st.idx || 0) + (btn.dataset.tc === 'next' ? 1 : -1)), pos: 0 }, true);
}

/* ---------- Fenster der neuen Typen ---------- */
function openClimate() {
  const draw = () => {
    const el = $('#clBody'); if (!el) return; weather();
    const wx = WX.data?.current;
    const html = `${wx ? `<div class="ctl"><div class="ctlrow"><b>Draußen</b><span>${fmt1(wx.temperature_2m)} °C · ${wx.relative_humidity_2m ?? '–'} %</span></div></div>` : ''}
      <div class="card">${climateRooms().map(r => airAdvice(r.id)).sort((a, b) => b.lvl - a.lvl).map(a => `<div class="row cl lv${a.lvl}"><div class="ricon ${a.lvl >= 2 ? 'on' : ''}">${ic(a.lvl >= 2 ? 'wind' : 'drop')}</div>
        <div class="rtxt"><b>${esc(roomName(a.rid))}</b><span>${esc(a.txt)}</span></div><b>${fmt1(a.t)}°<br><small>${a.h} %</small></b></div>`).join('')}</div>
      <div class="sub">Lüften lohnt nur, wenn draußen absolut weniger Feuchte in der Luft ist als drinnen. Luftfeuchte innen sind Demo-Werte, bis Sensoren dafür eingebunden sind. Grenzwerte: Verwaltung → Raumklima.</div>`;
    if (el._h !== html) { el.innerHTML = html; el._h = html; }
  };
  openSheet(shead('drop', 'Raumklima', 'Lüftungsempfehlung') + '<div id="clBody"></div>', null, draw);
}
function openStatus() {
  const draw = () => {
    const el = $('#stBody'); if (!el) return;
    const cs = DEV.filter(d => d.type === 'contact'), bs = DEV.filter(d => d.st.bat != null).sort((a, b) => a.st.bat - b.st.bat);
    const html = `<div class="sectiontitle">Fenster & Türen</div><div class="card">${cs.length ? cs.map(d => `<div class="row" data-dev="${d.id}"><div class="ricon ${d.st.open ? 'on' : ''}">${ic('contact')}</div><div class="rtxt"><b>${esc(d.name)}</b><span>${roomName(d.room)} · ${d.st.open ? 'offen' : 'zu'}</span></div></div>`).join('') : '<div class="note" style="border:0">Noch keine Kontakte angelegt.</div>'}</div>
      <div class="sectiontitle">Batterien</div><div class="card">${bs.map(d => `<div class="row" data-dev="${d.id}"><div class="ricon">${ic(devIcon(d))}</div><div class="rtxt"><b>${esc(d.name)}</b><span>${roomName(d.room)}</span><div class="bar"><i style="width:${d.st.bat}%;background:${d.st.bat < (S.batWarn || 20) ? 'var(--warn)' : 'var(--ok)'}"></i></div></div><b>${d.st.bat} %</b></div>`).join('')}</div>`;
    if (el._h !== html) { el.innerHTML = html; el._h = html; el.querySelectorAll('[data-dev]').forEach(r => r.onclick = () => openDevice(BY[r.dataset.dev])); }
  };
  openSheet(shead('shield', 'Fenster & Batterien', `Warnung unter ${S.batWarn || 20} %`) + '<div id="stBody"></div>', null, draw);
}
function openAir(t) {
  const draw = () => {
    const el = $('#aqBody'); if (!el) return; const j = airq();
    if (!j) { el.innerHTML = `<div class="sub">${AQ.err ? esc(AQ.err) : 'Lädt …'}</div>`; return; }
    const c = j.current;
    const html = `<div class="ctl"><div class="ctlrow"><b>Luftqualität</b><b style="color:${aqiCol(c.european_aqi)}">${Math.round(c.european_aqi ?? 0)} · ${aqiTxt(c.european_aqi)}</b></div>
      <div class="sub" style="margin-top:6px">Feinstaub PM2,5 ${fmt1(c.pm2_5 ?? 0)} · PM10 ${fmt1(c.pm10 ?? 0)} · NO₂ ${Math.round(c.nitrogen_dioxide ?? 0)} · Ozon ${Math.round(c.ozone ?? 0)} µg/m³</div></div>
      <div class="sectiontitle">Pollen</div><div class="card">${POLLEN.map(([k, n]) => `<div class="row"><div class="ricon" style="color:${polCol(c[k + '_pollen'])}">${ic('leaf')}</div><div class="rtxt"><b>${n}</b><span>${fmt1(c[k + '_pollen'] ?? 0)} Körner/m³</span></div><b style="color:${polCol(c[k + '_pollen'])}">${polTxt(c[k + '_pollen'])}</b></div>`).join('')}</div>
      <div class="sub" style="text-align:center">Daten: Open-Meteo · ${esc(S.ortName)}</div>`;
    if (el._h !== html) { el.innerHTML = html; el._h = html; }
  };
  openSheet(shead('leaf', 'Luft & Pollen', S.ortName) + '<div id="aqBody"></div>', null, draw);
}
function openList(t) {
  const L = () => ((S.lists = S.lists || {})[t.id] = S.lists[t.id] || []);
  const draw = () => {
    const el = $('#liBody'); if (!el) return;
    el.innerHTML = `<div class="liadd"><input type="text" id="liIn" placeholder="Neuer Eintrag …"><button class="btn primary" id="liAdd">${ic('plus')}</button></div>
      <div class="card">${L().map(x => `<label class="check li ${x.done ? 'done' : ''}"><input type="checkbox" data-li="${x.id}" ${x.done ? 'checked' : ''}><span>${esc(x.text)}</span><button data-lx="${x.id}">${ic('x')}</button></label>`).join('') || '<div class="note" style="border:0">Noch nichts auf der Liste.</div>'}</div>
      ${L().some(x => x.done) ? '<button class="btn" id="liClr" style="width:100%">Erledigte löschen</button>' : ''}`;
    const add = () => { const v = $('#liIn').value.trim(); if (!v) return; L().push({ id: 'i' + Date.now().toString(36), text: v, done: false }); saveSettings(); draw(); refresh(); $('#liIn').focus(); };
    $('#liAdd').onclick = add; $('#liIn').onkeydown = e => { if (e.key === 'Enter') add(); };
    el.querySelectorAll('[data-li]').forEach(c => c.onchange = () => { const x = L().find(i => i.id === c.dataset.li); x.done = c.checked; saveSettings(); draw(); refresh(); });
    el.querySelectorAll('[data-lx]').forEach(b => b.onclick = e => { e.preventDefault(); S.lists[t.id] = L().filter(i => i.id !== b.dataset.lx); saveSettings(); draw(); refresh(); });
    const clr = $('#liClr'); if (clr) clr.onclick = () => { S.lists[t.id] = L().filter(i => !i.done); saveSettings(); draw(); refresh(); };
  };
  openSheet(shead('list', t.title || 'Einkaufsliste', 'Für alle gleich') + '<div id="liBody"></div>', () => draw());
}
function openSun() {
  const n = now(), rows = [0, 1, 2, 3, 4, 5, 6].map(i => { const d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + i), s = sunTimes(d); return { d, ...s }; });
  openSheet(shead('sunrise', 'Sonne', S.ortName) + `<div class="card">${rows.map(r => `<div class="row"><div class="rtxt"><b>${dayWord(r.d)}</b><span>Tag ${r.rise && r.set ? durTxt(r.set - r.rise) : '–'}</span></div><span>${ic('sunrise')} ${r.rise ? hhmm(r.rise) : '–'} &nbsp; ${ic('moon')} ${r.set ? hhmm(r.set) : '–'}</span></div>`).join('')}</div>`);
}
function openWaste() {
  const ps = wastePickups(120).slice(0, 14);
  openSheet(shead('trash', 'Müllabfuhr', `Erinnerung am Vortag ${S.waste.remind || '18:00'}`) + `<div class="card">${ps.map(p => `<div class="row"><div class="rtxt"><b>${dayWord(p.date)}</b><span>${p.date.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div><span class="wlist">${p.types.map(k => `<em style="background:${wCol(k)}">${esc(wName(k))}</em>`).join('')}</span></div>`).join('') || '<div class="note" style="border:0">Keine Termine. In Verwaltung → Müllabfuhr eintragen oder BSR-Kalender importieren.</div>'}</div>
    <button class="btn" id="wCfg" style="width:100%">Einstellungen</button>`, r => $('#wCfg', r).onclick = () => { closeSheet(); showTab('v-admin'); setTimeout(() => $('#admWaste')?.scrollIntoView({ behavior: 'smooth' }), 150); });
}
function openPeople() {
  const draw = () => {
    const el = $('#peBody'); if (!el) return; const P = S.people || [];
    el.innerHTML = `<div class="card">${P.map(p => `<div class="row"><div class="ricon av" style="background:${p.color}">${esc(initials(p.name))}</div><div class="rtxt"><b>${esc(p.name)}</b><span>${p.home ? 'zu Hause' : 'unterwegs'}</span></div><label class="tog"><input type="checkbox" data-ph="${p.id}" ${p.home ? 'checked' : ''}><span></span></label></div>`).join('') || '<div class="note" style="border:0">Noch keine Personen – in der Verwaltung anlegen.</div>'}</div>
      <div class="sub">Vorerst von Hand umschalten. Mit Home Assistant kommt der Status automatisch über die Handys.</div>`;
    el.querySelectorAll('[data-ph]').forEach(c => c.onchange = () => { const p = S.people.find(x => x.id === c.dataset.ph); p.home = c.checked; saveSettings(); log('motion', 'users', `${p.name} ${p.home ? 'ist zu Hause' : 'ist unterwegs'}`); draw(); refresh(); });
  };
  openSheet(shead('users', 'Wer ist zu Hause', '') + '<div id="peBody"></div>', () => draw());
}

function openWasteRule(k) {
  const W = S.waste; W.rules = W.rules || [];
  const old = W.rules.find(x => x.type === k);
  const r = JSON.parse(JSON.stringify(old || { type: k }));
  r.mode = wMode(r) || 'w'; r.extra = r.extra || [];
  if (r.mode === 'once' && r.start) { if (!r.extra.includes(r.start)) r.extra.push(r.start); r.start = ''; } if (!r.every) r.every = 2; r.extra = r.extra || []; r.moves = r.moves || [];
  if (r.wd == null) r.wd = r.start ? pymd(r.start).getDay() : 2; if (!r.nth) r.nth = 1;
  const MODES = [['w1', 'jede Woche'], ['w2', 'alle 2 Wo.'], ['w3', 'alle 3 Wo.'], ['w4', 'alle 4 Wo.'], ['m', 'monatlich'], ['once', 'nur Einzeltermine']];
  const cur = () => r.mode === 'w' ? 'w' + r.every : r.mode;
  const draw = () => {
    const el = $('#wrBody'); if (!el) return;
    const t0 = new Date(new Date().toDateString()), prev = ruleDates(r, t0, new Date(t0.getTime() + 400 * 86400000)).sort((a, b) => a - b).slice(0, 5);
    el.innerHTML = `<div class="sectiontitle">Rhythmus</div><div class="segs">${MODES.map(([m, n]) => `<button class="seg ${cur() === m ? 'on' : ''}" data-m="${m}">${n}</button>`).join('')}</div>
      <div class="card">${r.mode === 'm' ? `<div class="field"><label>Jeden</label><select id="wrNth">${opt(NTH, String(r.nth))}</select><select id="wrWd">${opt(WDL.map((n, i) => [String(i), n]), String(r.wd))}</select></div>
        <div class="field"><label>Ab (optional)</label><input type="date" id="wrStart" value="${r.start || ''}"></div>`
        : r.mode === 'w' ? `<div class="field"><label>Datum einer Abholung</label><input type="date" id="wrStart" value="${r.start || ''}"></div>
        <div class="note" style="border:0">Von diesem Tag an wird ${r.every === 1 ? 'jede Woche' : `alle ${r.every} Wochen`} weitergezählt – egal ob das Datum in der Vergangenheit oder Zukunft liegt.</div>`
        : `<div class="note" style="border:0">Nur die Termine unten unter „Sondertermine“ zählen.</div>`}</div>
      <div class="sectiontitle">Sondertermine & Verschiebungen</div><div class="card">
        ${r.extra.map((d, i) => `<div class="row"><div class="rtxt"><b>${esc(fmtD(d, 1))}</b><span>zusätzlicher Termin</span></div><button class="btn danger" data-xe="${i}" style="flex:none;padding:6px 10px">${ic('trash')}</button></div>`).join('')}
        ${r.moves.map((m, i) => `<div class="row"><div class="rtxt"><b>${esc(fmtD(m.from))} → ${m.to ? esc(fmtD(m.to)) : 'entfällt'}</b><span>verschoben</span></div><button class="btn danger" data-xm="${i}" style="flex:none;padding:6px 10px">${ic('trash')}</button></div>`).join('')}
        <div class="field"><label>Termin hinzufügen</label><input type="date" id="wrAdd"></div>
        ${r.mode !== 'once' ? `<div class="field"><label>Verschieben</label><select id="wrMvF"><option value="">Termin wählen</option>${prev.map(d => `<option value="${ymd(d)}">${esc(fmtD(ymd(d)))}</option>`).join('')}</select></div>
        <div class="field"><label>auf</label><input type="date" id="wrMvT"><button class="btn" id="wrMv" style="flex:none;padding:8px 12px">OK</button></div>
        <div class="note" style="border:0">Leeres Zieldatum = Termin entfällt (z. B. Feiertag).</div>` : ''}</div>
      <div class="sectiontitle">Vorschau</div><div class="card">${prev.map(d => `<div class="row"><div class="rtxt"><b>${dayWord(d)}</b><span>${d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></div></div>`).join('') || `<div class="note" style="border:0">${r.mode === 'w' && !r.start ? 'Bitte ein Datum einer Abholung eintragen.' : 'Noch keine Termine.'}</div>`}</div>
      <div class="btnrow" style="margin-top:12px">${old ? '<button class="btn danger" id="wrDel">Entfernen</button>' : ''}<button class="btn primary" id="wrSave">Speichern</button></div>`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const m = b.dataset.m; if (m[0] === 'w') { r.mode = 'w'; r.every = +m.slice(1); } else r.mode = m; draw(); });
    const on = (id, f) => { const i = $('#' + id, el); if (i) i.onchange = () => { f(i.value); draw(); }; };
    on('wrStart', v => { r.start = v; if (v && r.mode === 'w') r.wd = pymd(v).getDay(); });
    on('wrNth', v => r.nth = +v); on('wrWd', v => r.wd = +v);
    on('wrAdd', v => { if (v && !r.extra.includes(v)) r.extra.push(v); r.extra.sort(); });
    $('#wrMv', el) && ($('#wrMv', el).onclick = () => { const f = $('#wrMvF', el).value; if (!f) return toast('Erst einen Termin wählen'); r.moves = r.moves.filter(x => x.from !== f); r.moves.push({ from: f, to: $('#wrMvT', el).value || '' }); draw(); });
    el.querySelectorAll('[data-xe]').forEach(b => b.onclick = () => { r.extra.splice(+b.dataset.xe, 1); draw(); });
    el.querySelectorAll('[data-xm]').forEach(b => b.onclick = () => { r.moves.splice(+b.dataset.xm, 1); draw(); });
    $('#wrSave', el).onclick = () => {
      if (r.mode === 'w' && !r.start && !r.extra.length) return toast('Bitte ein Datum einer Abholung eintragen');
      const keep = { type: k, mode: r.mode, every: r.mode === 'w' ? r.every : 0, start: r.start || '', extra: r.extra, moves: r.moves };
      if (r.mode === 'm') { keep.nth = r.nth; keep.wd = r.wd; }
      W.rules = W.rules.filter(x => x.type !== k); W.rules.push(keep); saveSettings(); closeSheet(); refresh(); renderAdmin(); toast(`${wName(k)} gespeichert`);
    };
    $('#wrDel', el) && ($('#wrDel', el).onclick = () => { W.rules = W.rules.filter(x => x.type !== k); saveSettings(); closeSheet(); refresh(); renderAdmin(); });
  };
  openSheet(shead('trash', wName(k), 'Abholung einstellen') + '<div id="wrBody"></div>', () => draw());
}

/* ---------- HA-Rechner ---------- */
// Demo-Werte; mit Home Assistant kommen sie aus „System Monitor“, Updates und Backups
const HOST = { cpu: 14, ram: 46, temp: 52, disk: 38, up: Date.now() - 3.2 * 86400000, updates: 1, backup: Date.now() - 19 * 3600000, online: true, name: 'Shuttle XS35V3L' };
setInterval(() => {
  HOST.cpu = clamp(HOST.cpu + (Math.random() - 0.5) * 8 + (14 - HOST.cpu) * 0.1, 3, 98);
  HOST.temp = clamp(HOST.temp + (Math.random() - 0.5) * 1.2 + (48 + HOST.cpu * 0.15 - HOST.temp) * 0.08, 35, 95);
  HOST.ram = clamp(HOST.ram + (Math.random() - 0.5) * 1.5, 20, 99);
}, 5000);
function hostWarnings() {
  const L = S.hostWarn || {}, w = [];
  if (!HOST.online) { w.push('HA-Rechner nicht erreichbar'); return w; }
  if (HOST.temp >= (L.temp ?? 75)) w.push(`HA-Rechner heiß: ${Math.round(HOST.temp)} °C`);
  if (HOST.disk >= (L.disk ?? 85)) w.push(`HA-Rechner Speicher fast voll: ${Math.round(HOST.disk)} %`);
  if (HOST.ram >= (L.ram ?? 90)) w.push(`HA-Rechner Arbeitsspeicher knapp: ${Math.round(HOST.ram)} %`);
  if (Date.now() - HOST.backup > (L.backupDays ?? 7) * 86400000) w.push('HA-Rechner: Backup zu alt');
  return w;
}
const hostRows = () => {
  const L = S.hostWarn || {}, b = (v, lim) => `<div class="hbar ${v >= lim ? 'hot' : ''}"><i style="width:${Math.round(v)}%"></i></div>`;
  return [
    ['CPU', Math.round(HOST.cpu) + ' %', b(HOST.cpu, 90)],
    ['Temperatur', Math.round(HOST.temp) + ' °C', b(HOST.temp, L.temp ?? 75)],
    ['Arbeitsspeicher', Math.round(HOST.ram) + ' %', b(HOST.ram, L.ram ?? 90)],
    ['Speicherplatz', Math.round(HOST.disk) + ' %', b(HOST.disk, L.disk ?? 85)],
    ['Läuft seit', durTxt(Date.now() - HOST.up).replace(/ Std .*/, ' Std').replace(/^(\d+) Std$/, (m, h) => h >= 48 ? Math.floor(h / 24) + ' Tagen' : m), ''],
    ['Updates', HOST.updates ? HOST.updates + ' verfügbar' : 'aktuell', ''],
    ['Backup', (() => { const b = new Date(HOST.backup), d = Math.floor((new Date(new Date().toDateString()) - new Date(b.toDateString())) / 86400000); return d <= 0 ? 'heute ' + hhmm(b) : d === 1 ? 'gestern ' + hhmm(b) : 'vor ' + d + ' Tagen'; })(), ''],
  ];
};
function hostCard() {
  const w = hostWarnings();
  return `<div class="card hostcard">
    <div class="row"><div class="ricon ${w.length ? '' : 'on'}">${ic('server')}</div><div class="rtxt"><b>${esc(HOST.name)}</b><span>${HOST.online ? 'Verbunden' : 'Nicht erreichbar'} · Demo-Werte</span></div><b style="color:${w.length ? 'var(--warn)' : 'var(--ok)'}">${w.length ? w.length + ' Hinweis' + (w.length > 1 ? 'e' : '') : '✓'}</b></div>
    ${w.map(t => `<div class="note warnline">${esc(t)}</div>`).join('')}
    ${hostRows().map(([a, v, bar]) => `<div class="field hrow"><label>${a}</label><span>${v}</span>${bar}</div>`).join('')}</div>`;
}
function openHost() { openSheet(shead('server', 'HA-Rechner', 'Home Assistant'), r => { r.insertAdjacentHTML('beforeend', '<div id="hoBody"></div>'); }, () => { const el = $('#hoBody'); if (el) el.innerHTML = hostCard(); }); }

/* ---------- Strom: Verbrauch & Kosten ---------- */
// Demo: berechneter Tagesverlauf (Haushalt + Solarbank mit Akku). Mit Home Assistant kommen hier die Smart-Meter-Werte.
const eur = v => (v ?? 0).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
const PWC = new Map();
const hash01 = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
function pwDay(key) {
  if (PWC.has(key)) return PWC.get(key);
  const d0 = pymd(key), wd = d0.getDay(), mon = d0.getMonth();
  const f = (0.82 + 0.4 * hash01(key)) * (wd === 0 || wd === 6 ? 1.1 : 1) * (1 + 0.14 * Math.cos((mon + 0.5) / 12 * Math.PI * 2));
  const grid = [], self = [], load = []; let bat = 0.3;
  for (let h = 0; h < 24; h++) {
    let l = 0, pv = 0;
    for (let q = 0; q < 4; q++) { const t = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate(), h, q * 15 + 7); l += consModel(h + q / 4, t.getTime() / 1000) * f / 4000; pv += Math.min(800, pvAt(t)) / 4000; }
    let use = Math.min(l, pv), rest = pv - use; bat = Math.min(1.6, bat + rest * 0.92);
    if (use < l && (h >= 17 || h < 7)) { const dis = Math.min(l - use, bat, 0.25); use += dis; bat -= dis; }
    load.push(l); self.push(use); grid.push(Math.max(0, l - use));
  }
  const r = { grid, self, load }; PWC.set(key, r); return r;
}
function pwPrice(key) {
  const P = S.power || {}; let price = +P.price || 0, base = +P.base || 0;
  for (const c of [...(P.changes || [])].sort((a, b) => a.from < b.from ? -1 : 1)) if (c.from <= key) { price = +c.price; base = +c.base; }
  return { price, base };
}
const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
function pwDayVal(key, upto) { // upto: Stunden (Bruchteil) bei heute
  const D = pwDay(key), pr = pwPrice(key), d = pymd(key);
  let grid = 0, self = 0;
  const lim = upto ?? 24;
  for (let h = 0; h < 24 && h < lim; h++) { const k = Math.min(1, lim - h); grid += D.grid[h] * k; self += D.self[h] * k; }
  const baseDay = pr.base * 12 / 365 * Math.min(1, lim / 24);
  return { grid, self, work: grid * pr.price / 100, baseC: baseDay, cost: grid * pr.price / 100 + baseDay, saved: self * pr.price / 100, h: D.grid, hs: D.self, d };
}
function billStart(ref) {
  const [mm, dd] = String(S.power?.start || '01-01').split('-').map(Number);
  let s = new Date(ref.getFullYear(), (mm || 1) - 1, dd || 1);
  if (s > ref) s = new Date(ref.getFullYear() - 1, (mm || 1) - 1, dd || 1);
  return s;
}
function pwRange(kind, off) { // Zeitraum [a, b) als Tage
  const n = new Date(now()), t0 = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  let a, b;
  if (kind === 'day') { a = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + off); b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1); }
  else if (kind === 'week') { const m = (t0.getDay() + 6) % 7; a = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() - m + off * 7); b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 7); }
  else if (kind === 'month') { a = new Date(t0.getFullYear(), t0.getMonth() + off, 1); b = new Date(a.getFullYear(), a.getMonth() + 1, 1); }
  else { const s = billStart(t0); a = new Date(s.getFullYear() + off, s.getMonth(), s.getDate()); b = new Date(a.getFullYear() + 1, a.getMonth(), a.getDate()); }
  return { a, b, n, t0 };
}
function pwVal(d, n, t0) { // ein Tag bis jetzt
  if (d > t0) return null;
  const k = ymd(d); return pwDayVal(k, +d === +t0 ? n.getHours() + n.getMinutes() / 60 : null);
}
function pwSum(kind, off, cut) { // cut: nur bis zur gleichen Stelle wie heute (für Vergleiche)
  const { a, b, n, t0 } = pwRange(kind, off), out = { grid: 0, self: 0, cost: 0, work: 0, baseC: 0, saved: 0, days: 0 };
  let lim = b;
  if (cut) { const cur = pwRange(kind, 0); lim = new Date(a.getTime() + (t0 - cur.a) + 86400000); }
  for (let d = new Date(a); d < b && d < lim; d.setDate(d.getDate() + 1)) {
    let v;
    if (cut && +new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) === +lim) v = pwDayVal(ymd(d), n.getHours() + n.getMinutes() / 60);
    else v = pwVal(new Date(d), n, t0);
    if (!v) break;
    for (const k of ['grid', 'self', 'cost', 'work', 'baseC', 'saved']) out[k] += v[k];
    out.days++;
  }
  return out;
}
function pwSeries(kind, off) {
  const { a, b, n, t0 } = pwRange(kind, off);
  if (kind === 'day') { const v = pwVal(a, n, t0); const lim = +a === +t0 ? n.getHours() + 1 : 24; const pr = pwPrice(ymd(a)); return Array.from({ length: 24 }, (_, h) => v && h < lim ? { l: String(h), grid: v.h[h], self: v.hs[h], cost: v.h[h] * pr.price / 100 } : { l: String(h), grid: 0, self: 0, cost: 0, empty: true }); }
  if (kind === 'year') {
    const out = [];
    for (let m = 0; m < 12; m++) {
      const ma = new Date(a.getFullYear(), a.getMonth() + m, a.getDate()), mb = new Date(a.getFullYear(), a.getMonth() + m + 1, a.getDate());
      const o = { l: ma.toLocaleDateString('de-DE', { month: 'narrow' }), grid: 0, self: 0, cost: 0, empty: ma > t0 };
      for (let d = new Date(ma); d < mb; d.setDate(d.getDate() + 1)) { const v = pwVal(new Date(d), n, t0); if (!v) break; o.grid += v.grid; o.self += v.self; o.cost += v.cost; }
      out.push(o);
    }
    return out;
  }
  const out = [];
  for (let d = new Date(a); d < b; d.setDate(d.getDate() + 1)) { const v = pwVal(new Date(d), n, t0); out.push(v ? { l: kind === 'week' ? WD[d.getDay()] : String(d.getDate()), grid: v.grid, self: v.self, cost: v.cost } : { l: kind === 'week' ? WD[d.getDay()] : String(d.getDate()), grid: 0, self: 0, cost: 0, empty: true }); }
  return out;
}
function pwProject(kind) { // Hochrechnung auf den ganzen Zeitraum
  const { a, b, n } = pwRange(kind, 0), s = pwSum(kind, 0), el = Math.max(0.05, (n - a) / 86400000), tot = (b - a) / 86400000;
  return s.cost / el * tot;
}
// Wer verbraucht was: Demo-Tageswerte je Steckdose / Messkreis
const DEV_KWH = { p_tv: 0.32, p_wm: 0.55, p_kaffee: 0.24, p_spuel: 0.85, p_desk: 0.2 };
function devKwhDay(d, key, frac = 1) {
  const base = d.type === 'meter' ? (d.kwh ?? 1) : DEV_KWH[d.id] ?? (d.watt || 30) * 4 / 1000;
  return base * (0.55 + 0.9 * hash01(key + d.id)) * frac;
}
function pwSplit(kind, off) {
  const { a, b, n, t0 } = pwRange(kind, off), devs = DEV.filter(d => (d.type === 'plug' || d.type === 'meter') && !d.hidden);
  const out = devs.map(d => ({ d, kwh: 0, eur: 0 })); let load = 0, loadEur = 0;
  for (let d = new Date(a); d < b && d <= t0; d.setDate(d.getDate() + 1)) {
    const key = ymd(d), frac = +d === +t0 ? (n.getHours() + n.getMinutes() / 60) / 24 : 1, pr = pwPrice(key).price / 100, v = pwVal(new Date(d), n, t0);
    load += v.grid + v.self; loadEur += (v.grid + v.self) * pr;
    for (const o of out) { const k = devKwhDay(o.d, key, frac); o.kwh += k; o.eur += k * pr; }
  }
  const sum = out.reduce((x, o) => x + o.kwh, 0), sumE = out.reduce((x, o) => x + o.eur, 0);
  out.sort((x, y) => y.kwh - x.kwh);
  return { list: out, rest: Math.max(0, load - sum), restEur: Math.max(0, loadEur - sumE), load };
}
let PWV = { kind: 'month', off: 0 };
function openPower() {
  const KINDS = [['day', 'Tag'], ['week', 'Woche'], ['month', 'Monat'], ['year', 'Jahr']];
  const draw = () => {
    const el = $('#pwBody'); if (!el) return;
    const { kind, off } = PWV, { a, b } = pwRange(kind, off), cur = pwSum(kind, off), prev = pwSum(kind, off - 1, off === 0);
    const ser = pwSeries(kind, off), mx = Math.max(0.05, ...ser.map(x => x.grid + x.self));
    const title = kind === 'day' ? a.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
      : kind === 'week' ? `${a.toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })} – ${new Date(b - 86400000).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric', year: 'numeric' })}`
      : kind === 'month' ? a.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })
      : `Abrechnungsjahr ${a.toLocaleDateString('de-DE')} – ${new Date(b - 86400000).toLocaleDateString('de-DE')}`;
    const diff = prev.grid > 0 ? (cur.grid - prev.grid) / prev.grid * 100 : null;
    const pn = { day: 'gestern', week: 'Vorwoche', month: 'Vormonat', year: 'Vorjahr' }[kind];
    const lab = (i, x) => kind === 'day' ? (i % 6 === 0 ? x.l : '') : kind === 'month' ? ((i + 1) % 5 === 0 || i === 0 ? x.l : '') : x.l;
    let h = `<div class="segs">${KINDS.map(([k, n]) => `<button class="seg ${kind === k ? 'on' : ''}" data-pk="${k}">${n}</button>`).join('')}</div>
      <div class="calnav pwnav"><button data-po="-1">${ic('chevL')}</button><b>${esc(title)}</b><button data-po="1" ${off >= 0 ? 'disabled' : ''}>${ic('chev')}</button></div>
      <div class="card pwchart"><div class="pwc">${ser.map((x, i) => `<div class="pwcol ${x.empty ? 'empty' : ''}"><div class="pwst"><i class="s" style="height:${x.self / mx * 100}%"></i><i class="g" style="height:${x.grid / mx * 100}%"></i></div><span>${lab(i, x)}</span></div>`).join('')}</div>
        <div class="legend"><span><i style="background:var(--c-cons)"></i>Netzbezug</span><span><i style="background:var(--c-solar)"></i>Solar selbst genutzt</span></div></div>
      <div class="stats">
        <div class="stat"><span>Kosten</span><b>${eur(cur.cost)}</b></div>
        <div class="stat"><span>Netzbezug</span><b>${fmt1(cur.grid)} kWh</b></div>
        <div class="stat"><span>Arbeitspreis</span><b>${eur(cur.work)}</b></div>
        <div class="stat"><span>Grundpreis</span><b>${eur(cur.baseC)}</b></div>
        <div class="stat"><span>Solar gespart</span><b style="color:var(--ok)">${eur(cur.saved)}</b></div>
        <div class="stat"><span>Solar genutzt</span><b>${fmt1(cur.self)} kWh</b></div>
      </div>
      ${diff != null ? `<div class="note pwcmp ${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'} ${Math.abs(Math.round(diff))} % Netzbezug gegenüber ${pn}${off === 0 && kind !== 'day' ? ' (gleicher Zeitpunkt)' : off === 0 ? ' bis zur gleichen Uhrzeit' : ''}</div>` : ''}`;
    const sp = pwSplit(kind, off), mxs = Math.max(0.01, sp.rest, ...sp.list.map(o => o.kwh));
    h += `<div class="sectiontitle">Wer verbraucht was?</div><div class="card wvw">${sp.list.map(o => `<div class="row"><div class="ricon">${ic(devIcon(o.d))}</div><div class="rtxt"><b>${esc(o.d.name)}</b><span>${fmt1(o.kwh)} kWh · ${eur(o.eur)} · ${Math.round(o.kwh / Math.max(0.01, sp.load) * 100)} %</span><div class="bar"><i style="width:${o.kwh / mxs * 100}%"></i></div></div></div>`).join('')}
      <div class="row"><div class="ricon">${ic('grid2')}</div><div class="rtxt"><b>Rest (nicht einzeln gemessen)</b><span>${fmt1(sp.rest)} kWh · ${eur(sp.restEur)} · ${Math.round(sp.rest / Math.max(0.01, sp.load) * 100)} %</span><div class="bar rest"><i style="width:${sp.rest / mxs * 100}%"></i></div></div></div></div>
      <div class="sub" style="margin:-4px 2px 10px">Gesamtverbrauch der Wohnung ${fmt1(sp.load)} kWh (Netz + Solar). Mehr Geräte messen: Steckdosen oder Shelly-Messkreise im Bearbeiten-Modus hinzufügen.</div>`;
    if (off === 0 && kind !== 'day') h += `<div class="note">Hochrechnung ${kind === 'week' ? 'Woche' : kind === 'month' ? 'Monat' : 'Abrechnungsjahr'}: <b>${eur(pwProject(kind))}</b></div>`;
    const P = S.power || {};
    if (+P.abschlag > 0) {
      const yr = pwProject('year'), pay = +P.abschlag * 12, d = pay - yr;
      h += `<div class="sectiontitle">Abschlag-Check</div><div class="card"><div class="row"><div class="rtxt"><b>Hochrechnung Abrechnungsjahr</b><span>bei aktuellem Verbrauch</span></div><b>${eur(yr)}</b></div>
        <div class="row"><div class="rtxt"><b>Abschläge</b><span>12 × ${eur(+P.abschlag)}</span></div><b>${eur(pay)}</b></div>
        <div class="row"><div class="rtxt"><b>${d >= 0 ? 'Voraussichtliches Guthaben' : 'Voraussichtliche Nachzahlung'}</b><span>${Math.abs(d) < 20 ? 'Abschlag passt gut' : d >= 0 ? 'Abschlag könnte sinken' : 'Abschlag eher erhöhen'}</span></div><b style="color:${d >= 0 ? 'var(--ok)' : 'var(--warn)'}">${eur(Math.abs(d))}</b></div></div>`;
    }
    h += `<div class="sub" style="text-align:center;margin-top:10px">Demo-Werte · ${fmt1(pwPrice(ymd(new Date(now()))).price)} ct/kWh · Grundpreis ${eur(pwPrice(ymd(new Date(now()))).base)}/Monat · Preise in Verwaltung → Strom</div>`;
    el.innerHTML = h;
    el.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { PWV = { kind: b.dataset.pk, off: 0 }; draw(); });
    el.querySelectorAll('[data-po]').forEach(b => b.onclick = () => { PWV.off = Math.min(0, PWV.off + +b.dataset.po); draw(); });
  };
  openSheet(shead('euro', 'Stromkosten', 'Verbrauch vom Smart Meter') + '<div id="pwBody"></div>', () => draw());
}

/* ---------- Verwaltung: Raumklima, Müll, Personen ---------- */
function adminExtra() {
  const C = S.climate, W = S.waste, P = S.people || [];
  const num = (id, v, w = 60) => `<input type="number" id="${id}" value="${v}" style="max-width:${w}px">`;
  return `<div class="sectiontitle">Raumklima & Lüften</div><div class="card">
    <div class="field"><label>Luftfeuchte gut bis (%)</label>${num('ckOk', C.ok)}</div>
    <div class="field"><label>Lüften empfohlen ab (%)</label>${num('ckWarn', C.warn)}</div>
    <div class="field"><label>Dringend ab (%)</label>${num('ckUrg', C.urgent)}</div>
    <div class="field"><label>Zu trocken unter (%)</label>${num('ckDry', C.dry)}</div>
    ${climateRooms().map(r => `<div class="field"><label>${esc(r.name)} (°C von–bis)</label>${num('ckt_' + r.id + '_0', (C.temps[r.id] || [20, 22])[0], 52)}${num('ckt_' + r.id + '_1', (C.temps[r.id] || [20, 22])[1], 52)}</div>`).join('')}
    <div class="note">Stoßlüften: unter 5 °C außen 5 Min., bis 15 °C 10 Min., darüber 18 Min.</div></div>
  <div class="sectiontitle">Batterien</div><div class="card"><div class="field"><label>Warnung unter (%)</label>${num('bWarn', S.batWarn || 20)}</div></div>
  <div class="sectiontitle">Grundriss</div><div class="card">
    <div class="field"><label>Zoom beim Raum antippen <b id="rzL">${S.roomZoom ?? 100} %</b></label><input type="range" id="rzI" min="100" max="200" step="5" value="${S.roomZoom ?? 100}" style="max-width:150px;--p:${((S.roomZoom ?? 100) - 100)}%"></div>
    <div class="field"><label>Zurück zur Gesamtansicht nach (Sek.)</label>${num('pIdle', S.planIdle ?? 30)}</div>
    <div class="field"><label>Steckdose „viel Verbrauch“ ab (W)</label>${num('pHigh', S.plugHigh ?? 300, 70)}</div>
    <div class="note">0 Sekunden = nie automatisch zurück.</div></div>
  <div class="sectiontitle">Wetter im Grundriss</div><div class="card">
    <div class="field"><label>Wetter in der Gesamtansicht</label><label class="tog"><input type="checkbox" id="wxShow" ${S.wxShow !== false ? 'checked' : ''}><span></span></label></div>
    <div class="field"><label>Wetter testen</label><label class="tog"><input type="checkbox" id="wxT" ${S.wxTest?.on ? 'checked' : ''}><span></span></label></div>
    ${S.wxTest?.on ? `<div class="field"><label>Wetterart</label><select id="wxK">${opt(WX_KINDS, S.wxTest.kind || 'rain')}</select></div>
    <div class="field"><label>Stärke <b id="wxIL">${Math.round((S.wxTest.int ?? 0.5) * 100)} %</b></label><input type="range" id="wxI" min="5" max="100" value="${Math.round((S.wxTest.int ?? 0.5) * 100)}" style="max-width:150px;--p:${Math.round((S.wxTest.int ?? 0.5) * 100)}%"></div>
    <div class="field"><label>Wind <b id="wxWL">${S.wxTest.wind ?? 15} km/h</b></label><input type="range" id="wxW" min="0" max="60" value="${S.wxTest.wind ?? 15}" style="max-width:150px;--p:${(S.wxTest.wind ?? 15) / 60 * 100}%"></div>` : ''}
    <div class="note">Aktuell: ${(() => { const w = wxNow(); return esc((WX_KINDS.find(x => x[0] === w.kind) || [, w.kind])[1]) + (w.int ? ' · Stärke ' + Math.round(w.int * 100) + ' %' : '') + ' · Wind ' + Math.round(w.wind) + ' km/h' + (w.test ? ' (Test)' : ''); })()}. Gezeigt wird das Wetter nur in der Gesamtansicht, nicht beim Raum-Zoom.</div></div>
  <div class="sectiontitle" id="admHost">HA-Rechner</div><div id="admHostCard">${hostCard()}</div>
  <div class="card"><div class="field"><label>Warnung ab Temperatur (°C)</label>${num('hwT', S.hostWarn?.temp ?? 75)}</div>
    <div class="field"><label>Warnung ab Speicher belegt (%)</label>${num('hwD', S.hostWarn?.disk ?? 85)}</div>
    <div class="field"><label>Warnung ab Arbeitsspeicher (%)</label>${num('hwR', S.hostWarn?.ram ?? 90)}</div>
    <div class="field"><label>Backup älter als (Tage)</label>${num('hwB', S.hostWarn?.backupDays ?? 7)}</div></div>
  <div class="sectiontitle">Fire TV: Apps</div><div class="card">
    ${(S.tvApps || []).map((a, i) => `<div class="row"><div class="rtxt"><b>${esc(a[0])}</b><span>${esc(a[1] || '')}</span></div><button class="btn danger" data-tvx="${i}" style="flex:none;padding:6px 10px">${ic('trash')}</button></div>`).join('')}
    <div class="field"><input type="text" id="tvAN" placeholder="Name" style="max-width:none;text-align:left;flex:1"><input type="text" id="tvAP" placeholder="Paketname" style="max-width:none;text-align:left;flex:1.3"><button class="btn primary" id="tvAdd" style="flex:none;padding:8px 12px">${ic('plus')}</button></div>
    <div class="note">Der Paketname wird erst mit Home Assistant gebraucht, um die App am Fire TV zu starten.</div></div>
  <div class="sectiontitle">Strom</div><div class="card">
    <div class="field"><label>Arbeitspreis (ct/kWh)</label><input type="number" step="0.01" id="pwP" value="${S.power.price}" style="max-width:80px"></div>
    <div class="field"><label>Grundpreis (€/Monat)</label><input type="number" step="0.01" id="pwB" value="${S.power.base}" style="max-width:80px"></div>
    <div class="field"><label>Abschlag (€/Monat)</label><input type="number" step="1" id="pwA" value="${S.power.abschlag}" style="max-width:80px"></div>
    <div class="field"><label>Abrechnungsjahr beginnt am</label><input type="date" id="pwS" value="${new Date().getFullYear()}-${S.power.start || '01-01'}"></div>
    ${(S.power.changes || []).map((c, i) => `<div class="row"><div class="rtxt"><b>Ab ${esc(fmtD(c.from, 1))}</b><span>${String(c.price).replace('.', ',')} ct/kWh · ${eur(+c.base)}/Monat</span></div><button class="btn danger" data-pwx="${i}" style="flex:none;padding:6px 10px">${ic('trash')}</button></div>`).join('')}
    <div class="field"><label>Preisänderung ab</label><input type="date" id="pwCd"></div>
    <div class="field"><label>Neuer Preis</label><input type="number" step="0.01" id="pwCp" placeholder="ct" style="max-width:64px"><input type="number" step="0.01" id="pwCb" placeholder="€" style="max-width:64px"><button class="btn" id="pwCadd" style="flex:none;padding:8px 12px">${ic('plus')}</button></div>
    <div class="note">Die Werte oben gelten bis zur ersten Preisänderung. Ältere Zeiträume werden immer mit dem damals gültigen Preis gerechnet.</div></div>
  <div class="sectiontitle">Lampengruppen</div><div class="card">
    ${(S.groups || []).map((g, i) => `<div class="row" data-ge="${i}"><div class="ricon">${ic('bulbs')}</div><div class="rtxt"><b>${esc(g.name)}</b><span>${(g.members || []).length} Lampen${g.collapse !== false ? ' · ein Knopf im Grundriss' : ''}${(g.members || []).length < 2 ? ' · erst ab 2 Lampen aktiv' : ''}</span></div><span class="chev">${ic('chev')}</span></div>`).join('')}
    <div class="row" id="gNew"><div class="ricon">${ic('plus')}</div><div class="rtxt"><b>Gruppe hinzufügen</b></div></div>
    <div class="note">Einzelne Lampen bleiben einzeln schaltbar. Alle gemeinsam schalten sie nur über die Gruppe. Mit Home Assistant kommen deine Hue-Gruppen automatisch dazu.</div></div>
  <div class="sectiontitle">Hue Sync Box</div><div class="card">
    ${[0, 1, 2, 3].map(i => `<div class="field"><label>HDMI ${i + 1}</label><input type="text" id="sbIn${i}" value="${esc((S.syncInputs || [])[i] || '')}"></div>`).join('')}
    <div class="note">Fernseher und Sync-Lampen stellst du unter Geräte → Hue Sync Box ein.</div></div>
  <div class="sectiontitle">Kaffeevollautomat</div><div class="card">
    <div class="field"><label>Favorit</label><select id="cfaFav">${opt(COFFEE_DRINKS.map(x => [x[0], x[1]]), S.coffee.fav)}</select></div>
    <div class="field"><label>Favorit-Stärke (1–5)</label>${num('cfaStr', S.coffee.favStrength || 3)}</div>
    <div class="field"><label>Favorit-Menge (ml, 0 = Standard)</label>${num('cfaMl', S.coffee.favMl || 0, 70)}</div>
    <div class="field"><label>Brühvorgang erkennen ab (W)</label>${num('cfaThr', S.coffee.thr || 800, 70)}</div>
    <div class="note">Der Favorit lässt sich in Schnellaktionen (z. B. „Guten Morgen“) als „Favorit brühen“ auswählen. Die Mess-Steckdose stellst du unter Geräte auf „Nur messen“.</div></div>
  <div class="sectiontitle" id="admWaste">Müllabfuhr</div><div class="card">
    ${WTYPES.map(([k, n, col]) => { const r = (W.rules || []).find(x => x.type === k), nx = r ? ruleDates(r, new Date(new Date().toDateString()), new Date(Date.now() + 400 * 86400000))[0] : null;
      return `<div class="row" data-wr="${k}"><div class="ricon"><i class="wdot big" style="background:${col}"></i></div><div class="rtxt"><b>${n}</b><span>${esc(ruleText(r))}${nx ? ' · nächste ' + esc(fmtD(ymd(nx))) : ''}</span></div><span class="chev">${ic('chev')}</span></div>`; }).join('')}
    <div class="note">Tonne antippen, um Rhythmus, Startdatum und Sondertermine einzustellen. Termine aus dem BSR-Kalender werden zusätzlich angezeigt.</div>
    <div class="field"><label>Erinnerung am Vortag um</label><input type="time" id="wRem" value="${W.remind || '18:00'}"></div>
    <div class="row" id="wImp"><div class="ricon">${ic('upload')}</div><div class="rtxt"><b>BSR-Kalender importieren (.ics)</b><span>${(W.ics || []).length} importierte Termine</span></div></div>
    <input type="file" id="wImpFile" accept=".ics,text/calendar" class="hidden">
    ${(W.ics || []).length ? '<div class="field"><button class="btn danger" id="wClr" style="width:100%">Importierte Termine löschen</button></div>' : ''}</div>
  <div class="sectiontitle">Personen (Wer ist zu Hause)</div><div class="card">
    ${P.map(p => `<div class="row"><div class="ricon av" style="background:${p.color}">${esc(initials(p.name))}</div><div class="rtxt"><b>${esc(p.name)}</b></div><button class="btn danger" data-pd="${p.id}" style="flex:none;padding:6px 10px">${ic('trash')}</button></div>`).join('')}
    <div class="field"><input type="text" id="pName" placeholder="Name" style="max-width:none;text-align:left;flex:1"><button class="btn primary" id="pAdd" style="flex:none;padding:8px 12px">${ic('plus')}</button></div></div>`;
}
function bindAdminExtra(el, save) {
  const C = S.climate, W = S.waste;
  const n = (id, f) => { const i = $('#' + id, el); if (i) i.onchange = () => { f(+i.value); saveSettings(); refresh(); }; };
  n('ckOk', v => C.ok = v); n('ckWarn', v => C.warn = v); n('ckUrg', v => C.urgent = v); n('ckDry', v => C.dry = v); n('bWarn', v => S.batWarn = v); n('pIdle', v => S.planIdle = Math.max(0, v));
  const rz = $('#rzI', el); if (rz) { rz.oninput = () => { rz.style.setProperty('--p', (rz.value - 100) + '%'); $('#rzL', el).textContent = rz.value + ' %'; }; rz.onchange = () => { S.roomZoom = +rz.value; saveSettings(); }; } n('pHigh', v => S.plugHigh = Math.max(1, v)); n('cfaStr', v => S.coffee.favStrength = clamp(Math.round(v), 1, 5)); n('cfaMl', v => S.coffee.favMl = Math.max(0, v)); n('cfaThr', v => S.coffee.thr = Math.max(100, v));
  el.querySelectorAll('[data-ge]').forEach(r => r.onclick = () => editGroup(+r.dataset.ge));
  const gn = $('#gNew', el); if (gn) gn.onclick = () => { S.groups.push({ id: 'g_' + Date.now(), name: 'Neue Gruppe', room: 'wohnen', members: [], collapse: true }); saveSettings(); editGroup(S.groups.length - 1); };
  [0, 1, 2, 3].forEach(i => { const x = $('#sbIn' + i, el); if (x) x.onchange = () => { S.syncInputs[i] = x.value.trim() || 'HDMI ' + (i + 1); saveSettings(); refresh(); }; });
  const cff = $('#cfaFav', el); if (cff) cff.onchange = e => { S.coffee.fav = e.target.value; S.coffee.favMl = 0; saveSettings(); };
  for (const r of climateRooms()) for (const k of [0, 1]) n(`ckt_${r.id}_${k}`, v => { C.temps[r.id] = C.temps[r.id] || [20, 22]; C.temps[r.id][k] = v; });
  const rule = k => { W.rules = W.rules || []; let r = W.rules.find(x => x.type === k); if (!r) { r = { type: k }; W.rules.push(r); } return r; };
  el.querySelectorAll('[data-wr]').forEach(r => r.onclick = () => openWasteRule(r.dataset.wr));
  $('#wRem', el).onchange = e => { W.remind = e.target.value || '18:00'; saveSettings(); };
  $('#wxShow', el).onchange = e => { S.wxShow = e.target.checked; saveSettings(); dirty = true; };
  $('#wxT', el).onchange = e => { S.wxTest = Object.assign({ kind: 'rain', int: 0.5, wind: 15 }, S.wxTest || {}, { on: e.target.checked }); saveSettings(); updateScene(); dirty = true; renderAdmin(); };
  if ($('#wxK', el)) {
    $('#wxK', el).onchange = e => { S.wxTest.kind = e.target.value; saveSettings(); updateScene(); dirty = true; };
    const sl = (id, lab, f, fmt) => { const i = $('#' + id, el); i.oninput = () => { i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'); $('#' + lab, el).textContent = fmt(i.value); f(+i.value); dirty = true; }; i.onchange = () => { saveSettings(); updateScene(); }; };
    sl('wxI', 'wxIL', v => S.wxTest.int = v / 100, v => v + ' %'); sl('wxW', 'wxWL', v => S.wxTest.wind = v, v => v + ' km/h');
  }
  S.hostWarn = S.hostWarn || {};
  n('hwT', v => S.hostWarn.temp = v); n('hwD', v => S.hostWarn.disk = v); n('hwR', v => S.hostWarn.ram = v); n('hwB', v => S.hostWarn.backupDays = v);
  el.querySelectorAll('[data-tvx]').forEach(b => b.onclick = () => { S.tvApps.splice(+b.dataset.tvx, 1); saveSettings(); renderAdmin(); });
  $('#tvAdd', el).onclick = () => { const nm = $('#tvAN', el).value.trim(); if (!nm) return toast('Namen eintragen'); S.tvApps = S.tvApps || []; S.tvApps.push([nm, $('#tvAP', el).value.trim()]); saveSettings(); renderAdmin(); };
  const PW = S.power, pv = (id, f) => { const i = $('#' + id, el); if (i) i.onchange = () => { f(i.value); saveSettings(); refresh(); }; };
  pv('pwP', v => PW.price = +v || 0); pv('pwB', v => PW.base = +v || 0); pv('pwA', v => PW.abschlag = +v || 0); pv('pwS', v => { if (v) PW.start = v.slice(5); });
  el.querySelectorAll('[data-pwx]').forEach(b => b.onclick = () => { PW.changes.splice(+b.dataset.pwx, 1); saveSettings(); renderAdmin(); });
  $('#pwCadd', el).onclick = () => {
    const d = $('#pwCd', el).value, p = $('#pwCp', el).value, bb = $('#pwCb', el).value;
    if (!d || p === '') return toast('Datum und Preis eintragen');
    PW.changes = (PW.changes || []).filter(c => c.from !== d); PW.changes.push({ from: d, price: +p, base: bb === '' ? PW.base : +bb }); PW.changes.sort((a, b) => a.from < b.from ? -1 : 1);
    saveSettings(); renderAdmin(); toast('Preisänderung gespeichert');
  };
  $('#wImp', el).onclick = () => $('#wImpFile', el).click();
  $('#wImpFile', el).onchange = e => {
    const f = e.target.files[0]; if (!f) return; const fr = new FileReader();
    fr.onload = () => { const evs = parseIcs(fr.result); if (!evs.length) return toast('Keine Abfuhrtermine erkannt'); W.ics = evs.map(x => ({ date: x.date, type: x.type })); saveSettings(); refresh(); renderAdmin(); toast(`${evs.length} Termine importiert`); };
    fr.readAsText(f); e.target.value = '';
  };
  const clr = $('#wClr', el); if (clr) clr.onclick = () => { if (confirm('Importierte Abfuhrtermine löschen?')) { W.ics = []; saveSettings(); refresh(); renderAdmin(); } };
  $('#pAdd', el).onclick = () => { const v = $('#pName', el).value.trim(); if (!v) return; S.people = S.people || []; S.people.push({ id: 'u' + Date.now().toString(36), name: v, color: PCOLS[S.people.length % PCOLS.length], home: true }); saveSettings(); refresh(); renderAdmin(); };
  el.querySelectorAll('[data-pd]').forEach(b => b.onclick = () => { const p = S.people.find(x => x.id === b.dataset.pd); if (p && confirm(`${p.name} entfernen?`)) { S.people = S.people.filter(x => x !== p); saveSettings(); refresh(); renderAdmin(); } });
}

/* ---------------- Start ---------------- */
function seedLog() {
  const n = new Date(), base = n.getTime();
  const ev = [[-5, 'motion', 'motion', 'Bewegung erkannt · Diele'], [-22, 'switch', 'bulb', 'Stehlampe (Wohnen) · An · 60 %'], [-48, 'motion', 'presence', 'Anwesenheit erkannt · HWR'],
    [-75, 'switch', 'plug', 'Waschmaschine (HWR) · An'], [-120, 'hint', 'warn', 'Bewegungsmelder Bad: Batterie 18 %'], [-190, 'switch', 'sunrise', 'Schnellaktion „Guten Morgen“ ausgeführt']];
  for (const [m, t, i, x] of ev.reverse()) LOG.unshift({ t: new Date(base + m * 60000), type: t, icon: i, text: x });
}
seedLog();
for (const d of DEV) if (d.type === 'tv') tvClamp(d);
buildOverlay();
devBtn(); layerUi(); replayUi(); roomBar(); ctlInit();
renderQuick();
updateScene();
window.addEventListener('resize', () => { resize(); fitView(); });
// Zeichenfläche bei jeder Größenänderung des Grundriss-Bereichs anpassen (z. B. nach Schrift-Nachladen)
if (window.ResizeObserver) new ResizeObserver(() => {
  const r = wrap.getBoundingClientRect();
  if (!r.width || !r.height) return;
  if (Math.abs(r.width - W) > 0.5 || Math.abs(r.height - H) > 0.5) {
    const oW = W, oH = H; resize();
    if (oW && oH) { view.ox += (W - oW) / 2; view.oy += (H - oH) / 2; }
    dirty = true;
  }
}).observe(wrap);
resize(); fitView();
simTick();
setInterval(simTick, 2000);
setInterval(() => { if (curTab === 'v-energy') drawChart(); }, 60000);
requestAnimationFrame(loop);
if (S.pin) showPad('unlock'); else showPad('setup');

