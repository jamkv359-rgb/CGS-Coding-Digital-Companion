/* Theme engine: loaded in <head> on every page, after the two stylesheets, so the saved style and theme apply before first paint.
   Two styles: "gallery" (the new look, gallery.css, default) and "legacy" (the original look, style.css, with its own themes). */
(function () {
  var KEY = 'cgscode-theme';          // legacy theme (unchanged format)
  var STYLE_KEY = 'cgscode-style';     // 'gallery' | 'legacy'
  var G_KEY = 'cgscode-gallery';       // gallery theme

  var PRESETS = {
    classic:   { name: 'Classic',       bg: '#f4f6fb', section: '#ffffff', text: '#1d2433', accent: '#2f5fd0', radius: 12, borders: true },
    navy:      { name: 'Navy & Gold',   bg: '#0f1b33', section: '#18284a', text: '#eef2fa', accent: '#e3b23c', radius: 10, borders: true },
    midnight:  { name: 'Midnight',      bg: '#111318', section: '#1b1e26', text: '#e4e7ee', accent: '#7aa2ff', radius: 12, borders: true },
    forest:    { name: 'Forest',        bg: '#eef3ec', section: '#fbfdf9', text: '#1f2d22', accent: '#2e7d4f', radius: 14, borders: true },
    ocean:     { name: 'Ocean',         bg: '#e6f3f7', section: '#ffffff', text: '#10303b', accent: '#0a7ea4', radius: 18, borders: false },
    paper:     { name: 'Paper',         bg: '#f5efe3', section: '#fffaf0', text: '#3a2f22', accent: '#a4512b', radius: 4,  borders: true },
    lavender:  { name: 'Lavender',      bg: '#f1eefb', section: '#ffffff', text: '#2a2540', accent: '#6b4fd1', radius: 20, borders: false },
    contrast:  { name: 'High contrast', bg: '#000000', section: '#000000', text: '#ffffff', accent: '#ffd400', radius: 0,  borders: true },
    sunset:    { name: 'Sunset',        bg: '#2a1b2e', section: '#3a2540', text: '#fbeee6', accent: '#ff8a5c', radius: 16, borders: false },
    terminal:  { name: 'Terminal',      bg: '#0b0f0c', section: '#121a14', text: '#d7f5dc', accent: '#3ddc84', radius: 4,  borders: true },
    dracula:   { name: 'Dracula',       bg: '#21222c', section: '#282a36', text: '#f8f8f2', accent: '#bd93f9', radius: 10, borders: true },
    solar:     { name: 'Solarised',     bg: '#fdf6e3', section: '#fffbef', text: '#073642', accent: '#268bd2', radius: 8,  borders: true }
  };

  function hexToRgb(h) {
    h = String(h || '').replace('#', '');
    if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
    var n = parseInt(h, 16);
    if (isNaN(n) || h.length !== 6) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function luminance(h) {
    var c = hexToRgb(h);
    if (!c) return 1;
    var a = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function contrastText(h) { return luminance(h) > 0.4 ? '#111111' : '#ffffff'; }

  function load() {
    var t = null;
    try { t = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { t = null; }
    var base = PRESETS.classic;
    if (!t || typeof t !== 'object') t = {};
    var out = {};
    for (var k in base) out[k] = (t[k] !== undefined ? t[k] : base[k]);
    out.preset = t.preset || (t.bg ? 'custom' : 'classic');
    return out;
  }

  function apply(t) {
    var r = document.documentElement;
    var dark = luminance(t.section) < 0.2;
    r.style.setProperty('--bg', t.bg);
    r.style.setProperty('--section', t.section);
    r.style.setProperty('--text', t.text);
    r.style.setProperty('--accent', t.accent);
    r.style.setProperty('--on-accent', contrastText(t.accent));
    r.style.setProperty('--radius', (parseInt(t.radius, 10) || 0) + 'px');
    r.style.setProperty('--border-w', t.borders ? '1px' : '0px');
    r.setAttribute('data-borders', t.borders ? 'on' : 'off');
    r.setAttribute('data-tone', dark ? 'dark' : 'light');
    r.style.colorScheme = dark ? 'dark' : 'light';
  }

  function save(t) {
    try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) { /* storage unavailable: theme lasts this page only */ }
  }


  // ---------- gallery style ----------
  var G_PRESETS = {
    gallery:     { name: 'Gallery',      ground: '#e9ebe6', surface: '#ffffff', ink: '#15181b' },
    concrete:    { name: 'Concrete',     ground: '#d9dcdc', surface: '#f3f4f4', ink: '#101314' },
    specimen:    { name: 'Specimen',     ground: '#dfe8e0', surface: '#f7faf6', ink: '#11201a' },
    afterhours:  { name: 'After hours',  ground: '#101214', surface: '#191c1f', ink: '#e8eae5' },
    planetarium: { name: 'Planetarium',  ground: '#0a1222', surface: '#111c31', ink: '#e4eaf6' },
    contrast:    { name: 'High contrast', ground: '#000000', surface: '#000000', ink: '#ffffff' }
  };
  var G_BASE = { preset: 'gallery', zone: 'course', custom: '#c2410c', size: 'm', motion: 'full' };

  function gLoad() {
    var t = null;
    try { t = JSON.parse(localStorage.getItem(G_KEY) || 'null'); } catch (e) { t = null; }
    if (!t || typeof t !== 'object') t = {};
    var out = {};
    for (var k in G_BASE) out[k] = (t[k] !== undefined ? t[k] : G_BASE[k]);
    var p = G_PRESETS[out.preset] || G_PRESETS.gallery;
    if (!G_PRESETS[out.preset]) out.preset = 'gallery';
    out.ground = p.ground; out.surface = p.surface; out.ink = p.ink;
    return out;
  }
  function gApply(t) {
    var r = document.documentElement;
    var dark = luminance(t.surface) < 0.2;
    r.style.setProperty('--g-ground', t.ground);
    r.style.setProperty('--g-surface', t.surface);
    r.style.setProperty('--g-ink', t.ink);
    r.style.setProperty('--g-custom', t.custom);
    r.style.setProperty('--g-on-custom', contrastText(t.custom));
    r.setAttribute('data-gtone', dark ? 'dark' : 'light');
    r.setAttribute('data-gpreset', t.preset);
    r.setAttribute('data-gzone', t.zone === 'custom' ? 'custom' : 'course');
    r.setAttribute('data-gsize', t.size);
    r.setAttribute('data-motion', t.motion === 'reduced' ? 'reduced' : 'full');
  }
  function gSave(t) {
    var keep = {};
    for (var k in G_BASE) keep[k] = t[k];
    try { localStorage.setItem(G_KEY, JSON.stringify(keep)); } catch (e) { /* storage unavailable */ }
  }

  // ---------- which style ----------
  function getStyle() {
    var s = null;
    try { s = localStorage.getItem(STYLE_KEY); } catch (e) { s = null; }
    return s === 'legacy' ? 'legacy' : 'gallery';
  }
  function setStyle(s) {
    s = s === 'legacy' ? 'legacy' : 'gallery';
    try { localStorage.setItem(STYLE_KEY, s); } catch (e) { /* storage unavailable */ }
    applyStyle(s);
  }
  function applyStyle(s) {
    var r = document.documentElement;
    var leg = document.getElementById('css-legacy'), gal = document.getElementById('css-gallery');
    if (leg) leg.disabled = s !== 'legacy';
    if (gal) gal.disabled = s === 'legacy';
    r.setAttribute('data-style', s);
    if (s === 'legacy') { apply(load()); }
    else { var g = gLoad(); gApply(g); r.style.colorScheme = luminance(g.surface) < 0.2 ? 'dark' : 'light'; }
  }

  window.Y9Theme = {
    PRESETS: PRESETS, load: load, apply: apply, save: save, KEY: KEY,
    G_PRESETS: G_PRESETS, gLoad: gLoad, gApply: gApply, gSave: gSave,
    getStyle: getStyle, setStyle: setStyle, applyStyle: applyStyle
  };
  applyStyle(getStyle());

  // keep open tabs in sync
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === G_KEY || e.key === STYLE_KEY) applyStyle(getStyle());
  });
})();
