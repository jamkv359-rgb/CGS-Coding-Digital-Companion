/* Home page theme controls. */
(function () {
  'use strict';
  var T = window.Y9Theme;
  if (!T) return;
  var theme = T.load();
  var grid = document.getElementById('presets');

  Object.keys(T.PRESETS).forEach(function (id) {
    var p = T.PRESETS[id];
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'preset';
    b.setAttribute('data-preset', id);
    b.setAttribute('aria-label', 'Use the ' + p.name + ' theme');
    b.innerHTML = '<span class="sw" style="background:' + p.bg + '"><i style="background:' + p.section +
      (p.borders ? ';box-shadow:0 0 0 1px ' + p.text + '33' : '') + ';border-radius:' + Math.min(p.radius, 12) + 'px ' + Math.min(p.radius, 12) + 'px 0 0"></i>' +
      '<b style="background:' + p.text + '"></b><u style="background:' + p.accent + '"></u></span><span class="nm">' + p.name + '</span>';
    b.addEventListener('click', function () {
      theme = {};
      for (var k in p) if (k !== 'name') theme[k] = p[k];
      theme.preset = id;
      commit();
    });
    grid.appendChild(b);
  });

  var inputs = Array.prototype.slice.call(document.querySelectorAll('[data-k]'));
  inputs.forEach(function (el) {
    var k = el.getAttribute('data-k');
    var ev = (el.type === 'checkbox' || el.type === 'text') ? 'change' : 'input';
    el.addEventListener(ev, function () {
      var v;
      if (el.type === 'checkbox') v = el.checked;
      else if (el.type === 'range') v = parseInt(el.value, 10);
      else {
        v = el.value.trim();
        if (el.type === 'text') {
          if (!/^#?[0-9a-f]{6}$/i.test(v)) { el.value = theme[k]; return; }
          if (v[0] !== '#') v = '#' + v;
        }
        v = v.toLowerCase();
      }
      theme[k] = v;
      theme.preset = 'custom';
      commit();
    });
  });

  document.getElementById('theme-reset').addEventListener('click', function () {
    var p = T.PRESETS.classic;
    theme = {};
    for (var k in p) if (k !== 'name') theme[k] = p[k];
    theme.preset = 'classic';
    commit();
  });

  function contrast(a, b) {
    function lum(h) {
      var n = parseInt(h.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
        .reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
    }
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  function sync() {
    inputs.forEach(function (el) {
      var k = el.getAttribute('data-k');
      if (el.type === 'checkbox') el.checked = !!theme[k];
      else el.value = theme[k];
    });
    document.getElementById('radius-out').textContent = theme.radius + 'px';
    Array.prototype.forEach.call(grid.children, function (b) {
      b.classList.toggle('sel', b.getAttribute('data-preset') === theme.preset);
    });
    document.getElementById('contrast-warn').hidden = contrast(theme.text, theme.section) >= 3;
  }

  function commit() {
    T.save(theme);
    if (T.getStyle() === 'legacy') T.apply(theme);
    sync();
  }

  sync();

  // ---------- style switch (new / legacy) ----------
  var picks = Array.prototype.slice.call(document.querySelectorAll('[data-style-pick]'));
  var panes = Array.prototype.slice.call(document.querySelectorAll('[data-pane]'));
  function syncStyle() {
    var s = T.getStyle();
    picks.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-style-pick') === s)); });
    panes.forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== s; });
  }
  picks.forEach(function (b) {
    b.addEventListener('click', function () { T.setStyle(b.getAttribute('data-style-pick')); syncStyle(); });
  });

  // ---------- new-style theme controls ----------
  var g = T.gLoad();
  var gGrid = document.getElementById('g-presets');
  var ZONES = ['#0b7285', '#c2261d', '#9a5b00', '#6b2fd6'];
  if (gGrid) Object.keys(T.G_PRESETS).forEach(function (id) {
    var p = T.G_PRESETS[id];
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'preset g-preset';
    b.setAttribute('data-gpreset', id);
    b.setAttribute('aria-label', 'Use the ' + p.name + ' theme');
    var dark = id === 'afterhours' || id === 'planetarium' || id === 'contrast';
    var zs = id === 'contrast' ? ['#ffd400', '#ffd400', '#ffd400', '#ffd400'] :
      dark ? ['#4fd1e0', '#ff8a80', '#f2c14e', '#b99bff'] : ZONES;
    b.innerHTML = '<span class="sw" style="background:' + p.ground + '"><i style="background:' + p.surface +
      ';box-shadow:0 0 0 1px ' + p.ink + '33"></i><b style="background:' + p.ink + '"></b>' +
      '<s>' + zs.map(function (z) { return '<em style="background:' + z + '"></em>'; }).join('') + '</s></span>' +
      '<span class="nm">' + p.name + '</span>';
    b.addEventListener('click', function () { g.preset = id; gCommit(); });
    gGrid.appendChild(b);
  });
  var zoneRadios = Array.prototype.slice.call(document.querySelectorAll('input[name="g-zone"]'));
  var gCustom = document.getElementById('g-custom');
  var gMotion = document.getElementById('g-motion');
  var sizeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-size]'));
  zoneRadios.forEach(function (r) { r.addEventListener('change', function () { if (r.checked) { g.zone = r.value; gCommit(); } }); });
  if (gCustom) gCustom.addEventListener('input', function () { g.custom = gCustom.value.toLowerCase(); g.zone = 'custom'; gCommit(); });
  if (gMotion) gMotion.addEventListener('change', function () { g.motion = gMotion.checked ? 'reduced' : 'full'; gCommit(); });
  sizeBtns.forEach(function (b) { b.addEventListener('click', function () { g.size = b.getAttribute('data-size'); gCommit(); }); });
  var gReset = document.getElementById('g-reset');
  if (gReset) gReset.addEventListener('click', function () {
    g = { preset: 'gallery', zone: 'course', custom: '#c2410c', size: 'm', motion: 'full' };
    gCommit();
  });
  function gSync() {
    if (gGrid) Array.prototype.forEach.call(gGrid.children, function (b) {
      b.classList.toggle('sel', b.getAttribute('data-gpreset') === g.preset);
      b.setAttribute('aria-pressed', String(b.getAttribute('data-gpreset') === g.preset));
    });
    zoneRadios.forEach(function (r) { r.checked = r.value === g.zone; });
    if (gCustom) gCustom.value = g.custom;
    if (gMotion) gMotion.checked = g.motion === 'reduced';
    sizeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-size') === g.size)); });
  }
  function gCommit() {
    T.gSave(g);
    g = T.gLoad();
    if (T.getStyle() !== 'legacy') T.applyStyle('gallery');
    gSync();
  }
  gSync();
  syncStyle();
})();
