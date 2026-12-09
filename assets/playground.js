/* Code playground: make your own HTML/CSS/JavaScript projects, saved in this browser.
   localStorage key: cgscode-playground  { current, projects: { id: { name, html, css, js, storage, created, updated } } } */
(function () {
  'use strict';
  var root = document.querySelector('.pg');
  if (!root) return;
  var KEY = 'cgscode-playground';
  var FILES = [
    { k: 'html', name: 'index.html', lang: 'html' },
    { k: 'css', name: 'style.css', lang: 'css' },
    { k: 'js', name: 'script.js', lang: 'js' }
  ];

  var TEMPLATES = {
    starter: {
      label: 'Starter web page',
      html: '<!DOCTYPE html>\n<html>\n<head>\n  <title>My website</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Hello!</h1>\n  <p>This is my website.</p>\n  <button id="btn">Click me</button>\n  <p id="message"></p>\n\n  <script src="script.js"></script>\n</body>\n</html>\n',
      css: 'body {\n  font-family: Arial, sans-serif;\n  background-color: #f0f4ff;\n  text-align: center;\n  padding: 30px;\n}\n\nh1 {\n  color: #2f5fd0;\n}\n\nbutton {\n  font-size: 18px;\n  padding: 10px 20px;\n  border-radius: 8px;\n  border: none;\n  background-color: #2f5fd0;\n  color: white;\n  cursor: pointer;\n}\n',
      js: 'let btn = document.querySelector("#btn");\nlet message = document.querySelector("#message");\nlet clicks = 0;\n\nfunction sayHello() {\n  clicks = clicks + 1;\n  message.textContent = "You clicked " + clicks + " times!";\n  console.log("clicks:", clicks);\n}\n\nbtn.onclick = sayHello;\n'
    },
    flex: {
      label: 'Flexbox cards',
      html: '<!DOCTYPE html>\n<html>\n<head>\n  <title>Cards</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>My favourite things</h1>\n  <div class="cards">\n    <div class="card">Games</div>\n    <div class="card">Music</div>\n    <div class="card">Sport</div>\n  </div>\n  <script src="script.js"></script>\n</body>\n</html>\n',
      css: 'body {\n  font-family: Arial, sans-serif;\n  margin: 20px;\n}\n\n.cards {\n  display: flex;\n  justify-content: space-around;\n  align-items: center;\n  gap: 16px;\n}\n\n.card {\n  width: 150px;\n  height: 100px;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  border-radius: 12px;\n  background: linear-gradient(135deg, #ff9a8b, #ff6a88);\n  color: white;\n  font-size: 20px;\n}\n\n.card:hover {\n  transform: scale(1.05);\n}\n',
      js: '// Click a card to highlight it\nlet cards = document.querySelectorAll(".card");\n\nfor (let i = 0; i < cards.length; i++) {\n  cards[i].onclick = function () {\n    cards[i].classList.toggle("picked");\n    console.log("You picked " + cards[i].textContent);\n  };\n}\n'
    },
    blank: { label: 'Blank project', html: '', css: '', js: '' }
  };

  var state = readState();

  function readState() {
    var s;
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
    s.projects = s.projects || {};
    return s;
  }
  var saveTimer = null, savedEl = root.querySelector('.pg-saved');
  function save(now) {
    clearTimeout(saveTimer);
    var go = function () {
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
        flash('Saved');
      } catch (e) {
        flash('Not saved: this browser’s storage is full. Delete or download some projects.', true);
      }
    };
    if (now) go(); else { flash('Saving…'); saveTimer = setTimeout(go, 400); }
  }
  function flash(msg, bad) {
    savedEl.textContent = msg;
    savedEl.classList.toggle('bad', !!bad);
  }

  function newId() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function sorted() {
    return Object.keys(state.projects).sort(function (a, b) { return state.projects[b].updated - state.projects[a].updated; });
  }
  function cur() { return state.projects[state.current]; }

  function create(tpl, name, from) {
    var t = from || TEMPLATES[tpl] || TEMPLATES.starter, now = Date.now(), id = newId();
    var n = 1, base = name || 'My project', nm = base;
    var names = Object.keys(state.projects).map(function (k) { return state.projects[k].name; });
    while (names.indexOf(nm) >= 0) nm = base + ' ' + (++n);
    state.projects[id] = { name: nm, html: t.html, css: t.css, js: t.js, storage: from && from.storage ? JSON.parse(JSON.stringify(from.storage)) : {}, created: now, updated: now };
    state.current = id;
    save(true);
    return id;
  }
  if (!state.current || !cur()) {
    var ids = sorted();
    if (ids.length) state.current = ids[0];
    else create('starter', 'My first website');
  }

  /* ---------------------------------------------------------- elements ---- */
  var listEl = root.querySelector('.pg-list');
  var nameEl = root.querySelector('.pg-name');
  var tabsEl = root.querySelector('.pg-tabs');
  var edWrap = root.querySelector('.pg-editors');
  var frame = root.querySelector('.pg-frame');
  var consoleEl = root.querySelector('.pg-console-out');
  var autoEl = root.querySelector('.pg-auto');
  var editors = {};
  var activeFile = 'html';

  FILES.forEach(function (f) {
    var tab = document.createElement('button');
    tab.type = 'button'; tab.className = 'pg-tab'; tab.setAttribute('role', 'tab');
    tab.setAttribute('data-file', f.k); tab.textContent = f.name;
    tab.addEventListener('click', function () { showFile(f.k); });
    tabsEl.appendChild(tab);

    var box = document.createElement('div');
    box.className = 'pg-ed'; box.setAttribute('data-file', f.k);
    box.innerHTML = '<div class="pg-gutter" aria-hidden="true"></div><div class="pg-ed-main"><pre class="pg-hl" aria-hidden="true"><code></code></pre>' +
      '<textarea class="pg-ta" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="' + f.name + '"></textarea></div>';
    edWrap.appendChild(box);
    var ta = box.querySelector('textarea'), hl = box.querySelector('.pg-hl'), code = hl.querySelector('code'), gutter = box.querySelector('.pg-gutter');
    var ed = editors[f.k] = { box: box, ta: ta, tab: tab };
    ed.paint = function () {
      var v = ta.value;
      code.innerHTML = (window.cgsHighlight ? window.cgsHighlight(v, f.lang) : escapeHtml(v)) + '\n';
      var n = v.split('\n').length, g = '';
      for (var i = 1; i <= n; i++) g += i + '\n';
      gutter.textContent = g;
      sync();
    };
    function sync() { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; gutter.scrollTop = ta.scrollTop; }
    ta.addEventListener('scroll', sync);
    ta.addEventListener('input', function () {
      var p = cur(); p[f.k] = ta.value; p.updated = Date.now();
      ed.paint(); save(); renderList(); scheduleRun();
    });
    ta.addEventListener('keydown', function (e) { keys(e, ta); });
  });

  function escapeHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  // Tab indents, Shift+Tab unindents, Enter keeps the indent, Ctrl+Enter runs, Ctrl+S saves
  function keys(e, ta) {
    var v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); save(true); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      var ls = v.lastIndexOf('\n', s - 1) + 1;
      if (s === en && !e.shiftKey) { ta.setRangeText('  ', s, en, 'end'); }
      else {
        var block = v.slice(ls, en), lines = block.split('\n');
        lines = lines.map(function (l) { return e.shiftKey ? l.replace(/^ {1,2}/, '') : '  ' + l; });
        var out = lines.join('\n');
        ta.setRangeText(out, ls, en, 'select');
      }
      ta.dispatchEvent(new Event('input'));
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var lineStart = v.lastIndexOf('\n', s - 1) + 1, indent = v.slice(lineStart, s).match(/^[ \t]*/)[0];
      var before = v.slice(lineStart, s).trim(), after = v.slice(en, en + 1);
      if (/[{(\[]$/.test(before) || (/>$/.test(before) && !/^<\/|\/>$/.test(before) && /^<[a-z]/i.test(before) && after === '<')) {
        e.preventDefault();
        ta.setRangeText('\n' + indent + '  ' + (/[}\])<]/.test(after) ? '\n' + indent : ''), s, en, 'end');
        var pos = s + 1 + indent.length + 2; ta.setSelectionRange(pos, pos);
        ta.dispatchEvent(new Event('input'));
      } else if (indent) {
        e.preventDefault();
        ta.setRangeText('\n' + indent, s, en, 'end');
        ta.dispatchEvent(new Event('input'));
      }
    }
  }

  function showFile(k) {
    activeFile = k;
    FILES.forEach(function (f) {
      var on = f.k === k;
      editors[f.k].box.hidden = !on;
      editors[f.k].tab.classList.toggle('sel', on);
      editors[f.k].tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    editors[k].ta.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------ project list ---- */
  function when(t) {
    var d = new Date(t), now = new Date();
    if (d.toDateString() === now.toDateString()) return 'today ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
  }
  function renderList() {
    listEl.innerHTML = '';
    sorted().forEach(function (id) {
      var p = state.projects[id], li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'pg-proj' + (id === state.current ? ' sel' : '');
      b.innerHTML = '<b></b><small></small>';
      b.querySelector('b').textContent = p.name || 'Untitled';
      b.querySelector('small').textContent = 'Edited ' + when(p.updated);
      if (id === state.current) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () { open(id); });
      li.appendChild(b); listEl.appendChild(li);
    });
    root.querySelector('.pg-count').textContent = Object.keys(state.projects).length;
  }

  function open(id) {
    state.current = id;
    save(true);
    var p = cur();
    nameEl.value = p.name;
    FILES.forEach(function (f) { editors[f.k].ta.value = p[f.k] || ''; editors[f.k].ta.scrollTop = 0; editors[f.k].paint(); });
    renderList();
    root.classList.remove('list-open');
    run();
  }

  nameEl.addEventListener('input', function () {
    var p = cur(); p.name = nameEl.value; p.updated = Date.now(); save(); renderList();
  });
  nameEl.addEventListener('blur', function () {
    if (!nameEl.value.trim()) { nameEl.value = cur().name = 'Untitled'; save(); renderList(); }
  });

  /* ---------------------------------------------------------- running ---- */
  // The preview runs in a sandboxed frame. It reports console output and errors back here, and its
  // localStorage is kept with the project (sandboxed frames can't use the real one).
  function bridge(storage) {
    return '<script>(function(){var P=parent;function s(t,a){try{P.postMessage({pg:1,type:t,args:Array.prototype.map.call(a,function(x){' +
      'if(x instanceof Error)return x.name+": "+x.message;if(typeof x==="object"&&x!==null){try{return JSON.stringify(x)}catch(e){return String(x)}}return String(x)})},"*")}catch(e){}}' +
      '["log","info","warn","error"].forEach(function(t){var o=console[t];console[t]=function(){s(t,arguments);try{o.apply(console,arguments)}catch(e){}}});' +
      'console.clear=function(){s("clear",[])};' +
      'window.addEventListener("error",function(e){try{P.postMessage({pg:1,type:"error",args:[e.message||"Error"],line:e.lineno||0},"*")}catch(x){}});' +
      'window.addEventListener("unhandledrejection",function(e){s("error",["Uncaught (in promise): "+(e.reason&&e.reason.message||e.reason)])});' +
      'var d=' + JSON.stringify(storage || {}).replace(/</g, '\\u003c') + ';function push(){try{P.postMessage({pg:1,type:"storage",data:d},"*")}catch(e){}}' +
      'var ls={getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[String(k)]=String(v);push()},' +
      'removeItem:function(k){delete d[String(k)];push()},clear:function(){d={};push()},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}};' +
      'try{Object.defineProperty(window,"localStorage",{configurable:true,value:ls})}catch(e){}' +
      'document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var h=a.getAttribute("href");' +
      'if(h&&h.charAt(0)!=="#"&&!/^javascript:/i.test(h)){e.preventDefault();s("warn",["Links to other pages don\\u2019t open in the playground preview: "+h])}},true);' +
      '})();<\/script>';
  }
  function buildDoc(p, forExport) {
    var html = p.html || '', css = p.css || '', js = p.js || '';
    var style = css ? '<style>\n' + css + '\n</style>' : '';
    var script = js ? '<script>/*pg-js*/\n' + js.replace(/<\/script/gi, '<\\/script') + '\n<\/script>' : '';
    // put style.css and script.js where the page links to them, or add them in the usual places
    var linkRe = /<link\b[^>]*href=["']?(\.\/)?style\.css["']?[^>]*>/i, scriptRe = /<script\b[^>]*src=["']?(\.\/)?script\.js["']?[^>]*>\s*<\/script>/i;
    if (linkRe.test(html)) html = html.replace(linkRe, function () { return style; });
    else if (style) html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, function () { return style + '\n</head>'; }) : style + '\n' + html;
    if (scriptRe.test(html)) html = html.replace(scriptRe, function () { return script; });
    else if (script) html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, function () { return script + '\n</body>'; }) : html + '\n' + script;
    if (forExport) return html;
    var b = bridge(p.storage);
    if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, function (m) { return m + b; });
    return b + html;
  }
  var runTimer = null;
  function scheduleRun() {
    if (!autoEl.checked) return;
    clearTimeout(runTimer);
    runTimer = setTimeout(run, 700);
  }
  var jsStart = -1, jsLines = 0;
  function run() {
    clearTimeout(runTimer);
    consoleEl.innerHTML = '';
    setCount(0);
    var doc = buildDoc(cur()), at = doc.indexOf('/*pg-js*/');
    // remember where script.js starts, so error line numbers can point into script.js
    jsStart = at < 0 ? -1 : doc.slice(0, at).split('\n').length;
    jsLines = (cur().js || '').split('\n').length;
    frame.srcdoc = doc;
  }
  var nLogs = 0;
  function setCount(n) {
    nLogs = n;
    var c = root.querySelector('.pg-console-count');
    c.textContent = n ? '(' + n + ')' : '';
  }
  window.addEventListener('message', function (e) {
    if (e.source !== frame.contentWindow || !e.data || e.data.pg !== 1) return;
    var m = e.data;
    if (m.type === 'storage') { var p = cur(); p.storage = m.data; save(); return; }
    if (m.type === 'clear') { consoleEl.innerHTML = ''; setCount(0); return; }
    var line = document.createElement('div');
    line.className = 'pg-log pg-log-' + m.type;
    var where = '';
    if (m.line) where = jsStart >= 0 && m.line > jsStart && m.line <= jsStart + jsLines ? ' (script.js, line ' + (m.line - jsStart) + ')' : ' (index.html)';
    line.textContent = (m.args || []).join(' ') + where;
    consoleEl.appendChild(line);
    consoleEl.scrollTop = consoleEl.scrollHeight;
    setCount(nLogs + 1);
    if (m.type === 'error') root.querySelector('.pg-console').open = true;
  });

  /* ---------------------------------------------------------- buttons ---- */
  function on(sel, fn) { root.querySelector(sel).addEventListener('click', fn); }
  on('.pg-run', run);
  autoEl.checked = state.auto !== false;
  autoEl.addEventListener('change', function () { state.auto = autoEl.checked; save(true); if (autoEl.checked) run(); });
  on('.pg-new', function () {
    var dlg = root.querySelector('.pg-newbox');
    dlg.hidden = !dlg.hidden;
    if (!dlg.hidden) dlg.querySelector('input').focus();
  });
  root.querySelector('.pg-newbox').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, nm = f.querySelector('input').value.trim() || 'My project', tpl = f.querySelector('select').value;
    f.hidden = true; f.reset();
    open(create(tpl, nm));
    nameEl.focus(); nameEl.select();
  });
  on('.pg-newcancel', function () { root.querySelector('.pg-newbox').hidden = true; });
  on('.pg-dup', function () { var p = cur(); open(create(null, p.name + ' copy', p)); });
  on('.pg-del', function () {
    var p = cur();
    if (!confirm('Delete "' + p.name + '"? This can’t be undone. (Download it first if you want to keep a copy.)')) return;
    delete state.projects[state.current];
    var ids = sorted();
    if (ids.length) { state.current = ids[0]; }
    else { create('starter', 'My first website'); }
    save(true);
    open(state.current);
  });
  on('.pg-download', function () {
    var p = cur(), html = buildDoc(p, true);
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = (p.name || 'project').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() + '.html';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
  root.querySelector('.pg-import input').addEventListener('change', function () {
    var file = this.files[0], input = this;
    if (!file) return;
    var r = new FileReader();
    r.onload = function () {
      var src = String(r.result), css = '', js = '';
      // pull a single inline <style> and the last inline <script> back out into their own files
      src = src.replace(/<style>\n?([\s\S]*?)\n?<\/style>/i, function (m, c) { css = c; return '<link rel="stylesheet" href="style.css">'; });
      var scripts = src.match(/<script>\n?([\s\S]*?)\n?<\/script>/gi);
      if (scripts && scripts.length === 1) {
        src = src.replace(/<script>\n?([\s\S]*?)\n?<\/script>/i, function (m, c) { js = c; return '<script src="script.js"><\/script>'; });
      }
      open(create(null, file.name.replace(/\.html?$/i, ''), { html: src, css: css, js: js }));
      input.value = '';
    };
    r.readAsText(file);
  });
  on('.pg-clearstore', function () {
    var p = cur();
    if (!Object.keys(p.storage || {}).length) { flash('This project has no saved localStorage data.'); return; }
    if (!confirm('Clear the localStorage data saved by "' + p.name + '"?')) return;
    p.storage = {}; save(true); run();
  });
  on('.pg-clearlog', function () { consoleEl.innerHTML = ''; setCount(0); });
  on('.pg-listtoggle', function () { root.classList.toggle('list-open'); });
  on('.pg-full', function () {
    root.classList.toggle('full');
    this.textContent = root.classList.contains('full') ? 'Exit full screen' : 'Full screen';
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('full')) root.querySelector('.pg-full').click();
  });
  // layout: drag the divider between the code and the preview
  var split = root.querySelector('.pg-split'), work = root.querySelector('.pg-work');
  if (state.split) work.style.setProperty('--pg-left', state.split + '%');
  split.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    split.setPointerCapture(e.pointerId);
    frame.style.pointerEvents = 'none';
    var r = work.getBoundingClientRect();
    function move(ev) {
      var pct = Math.min(80, Math.max(20, (ev.clientX - r.left) / r.width * 100));
      work.style.setProperty('--pg-left', pct.toFixed(1) + '%');
      state.split = +pct.toFixed(1);
    }
    function up() { split.removeEventListener('pointermove', move); split.removeEventListener('pointerup', up); frame.style.pointerEvents = ''; save(true); }
    split.addEventListener('pointermove', move);
    split.addEventListener('pointerup', up);
  });

  open(state.current);
  showFile('html');
})();
