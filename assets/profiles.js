/* Profiles: several people can keep their own progress in one browser, and any profile can be
   exported to a JSON file and imported on another device. Nothing is sent anywhere.

   The profile in use keeps its data in the normal keys (PREFIX…), so the rest of the site never
   needs to know about profiles. The others are stored as snapshots under SNAP + id, and the list
   of profiles under REG. Switching saves a snapshot of the current profile and restores the other. */
(function () {
  'use strict';
  var PREFIX = 'cgscode-';
  var APP = 'cgs-coding-companion';
  var FILE = 'coding';
  var REG = PREFIX.slice(0, -1) + ':profiles';
  var SNAP = PREFIX.slice(0, -1) + ':profile:';
  var LOOK = [PREFIX + 'theme', PREFIX + 'style', PREFIX + 'gallery'];   // a new profile starts with the current look

  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function readJSON(k) { try { return JSON.parse(read(k) || 'null'); } catch (e) { return null; } }
  function write(k, v) { localStorage.setItem(k, v); }

  function liveKeys() {
    var ks = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREFIX) === 0) ks.push(k); } } catch (e) { /* storage blocked */ }
    return ks;
  }
  function liveData() { var d = {}; liveKeys().forEach(function (k) { d[k] = read(k); }); return d; }
  function clean(data) {   // only this site's keys, as strings
    var d = {};
    if (data && typeof data === 'object') Object.keys(data).forEach(function (k) { if (k.indexOf(PREFIX) === 0 && data[k] != null) d[k] = String(data[k]); });
    return d;
  }
  function newId() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function registry() {
    var r = readJSON(REG);
    if (!r || !r.list || !r.list.length || !r.active) r = { active: 'p1', list: [{ id: 'p1', name: 'My profile', created: Date.now() }] };
    if (!r.list.some(function (p) { return p.id === r.active; })) r.active = r.list[0].id;
    return r;
  }
  function saveRegistry(r) { write(REG, JSON.stringify(r)); }
  function find(r, id) { return r.list.filter(function (p) { return p.id === id; })[0]; }
  function uniqueName(r, name) {
    name = String(name || '').trim().slice(0, 40) || 'Profile';
    var base = name, n = 2, taken = function (x) { return r.list.some(function (p) { return p.name.toLowerCase() === x.toLowerCase(); }); };
    while (taken(name)) name = base + ' (' + (n++) + ')';
    return name;
  }
  function dataOf(r, id) { return id === r.active ? liveData() : clean(readJSON(SNAP + id) || {}); }

  function switchTo(id) {
    var r = registry();
    if (id === r.active || !find(r, id)) return;
    var target = clean(readJSON(SNAP + id) || {});
    write(SNAP + r.active, JSON.stringify(liveData()));
    liveKeys().forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(target).forEach(function (k) { write(k, target[k]); });
    localStorage.removeItem(SNAP + id);
    r.active = id;
    saveRegistry(r);
  }
  function create(name, data) {
    var r = registry(), id = newId();
    if (!data) { data = {}; LOOK.forEach(function (k) { var v = read(k); if (v != null) data[k] = v; }); }
    r.list.push({ id: id, name: uniqueName(r, name), created: Date.now() });
    write(SNAP + id, JSON.stringify(clean(data)));
    saveRegistry(r);
    return id;
  }
  function rename(id, name) {
    var r = registry(), p = find(r, id);
    if (!p) return;
    var others = { list: r.list.filter(function (x) { return x.id !== id; }) };
    p.name = uniqueName(others, name);
    saveRegistry(r);
  }
  function remove(id) {
    var r = registry();
    if (r.list.length < 2 || !find(r, id)) return;
    if (id === r.active) switchTo(r.list.filter(function (p) { return p.id !== id; })[0].id);
    r = registry();
    r.list = r.list.filter(function (p) { return p.id !== id; });
    localStorage.removeItem(SNAP + id);
    saveRegistry(r);
  }
  function replaceActive(data) {
    liveKeys().forEach(function (k) { localStorage.removeItem(k); });
    data = clean(data);
    Object.keys(data).forEach(function (k) { write(k, data[k]); });
  }

  /* ---------- files ---------- */
  function fileFor(ids) {
    var r = registry();
    return {
      app: APP, version: 2, exported: new Date().toISOString(),
      profiles: ids.map(function (id) { var p = find(r, id); return { name: p.name, data: dataOf(r, id) }; })
    };
  }
  function download(obj, name) {
    var blob = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'profile'; }
  function today() { return new Date().toISOString().slice(0, 10); }
  // Version 1 files (one browser's progress, from before profiles) and version 2 files both import.
  function parseFile(text, fileName) {
    var f;
    try { f = JSON.parse(text); } catch (e) { return null; }
    if (!f || f.app !== APP) return null;
    if (Array.isArray(f.profiles)) {
      var ps = f.profiles.filter(function (p) { return p && p.data && typeof p.data === 'object'; })
        .map(function (p) { return { name: String(p.name || 'Imported').slice(0, 40), data: clean(p.data) }; });
      return ps.length ? ps : null;
    }
    if (f.data && typeof f.data === 'object') {
      var n = String(fileName || '').replace(/\.json$/i, '').replace(new RegExp('^' + FILE + '-progress-?'), '') || 'Imported';
      return [{ name: /^\d{4}-\d\d-\d\d$/.test(n) ? 'Imported ' + n : n, data: clean(f.data) }];
    }
    return null;
  }

  window.CGSProfiles = { registry: registry, switchTo: switchTo, create: create, rename: rename, remove: remove };

  // another tab switched profile: reload so this tab doesn't write into the wrong one
  window.addEventListener('storage', function (e) {
    if (e.key !== REG) return;
    var before = (function () { try { return JSON.parse(e.oldValue || 'null'); } catch (x) { return null; } })();
    var after = (function () { try { return JSON.parse(e.newValue || 'null'); } catch (x) { return null; } })();
    if ((before && before.active) !== (after && after.active)) location.reload();
  });

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  ready(function () {
    var r = registry();

    // who is using the site, in the top bar (only once there is more than one profile)
    var bar = document.querySelector('.topbar');
    if (bar && r.list.length > 1) {
      var me = find(r, r.active), chip = document.createElement('a');
      chip.className = 'profile-chip';
      chip.href = 'index.html#progress';
      chip.title = 'Profile in use: ' + me.name + '. Switch profile';
      chip.innerHTML = '<i aria-hidden="true"></i><span></span>';
      chip.querySelector('i').textContent = me.name.trim().charAt(0).toUpperCase();
      chip.querySelector('span').textContent = me.name;
      var first = bar.querySelector('.theme-link');
      bar.insertBefore(chip, first || null);
    }

    // the profiles panel on the home page
    var panel = document.querySelector('.data-panel');
    var list = panel && panel.querySelector('.pf-list');
    if (!list) return;
    var msg = panel.querySelector('.dp-msg');
    var choice = panel.querySelector('.pf-choice');
    var pending = null;
    function say(t) { msg.textContent = t; }

    function render() {
      r = registry();
      list.innerHTML = '';
      r.list.forEach(function (p) {
        var li = document.createElement('li'), active = p.id === r.active;
        li.className = 'pf-row' + (active ? ' pf-active' : '');
        li.innerHTML = '<span class="pf-mark" aria-hidden="true"></span><span class="pf-name"></span>' +
          (active ? '<span class="pf-tag">In use</span>' : '<button type="button" class="pf-switch">Switch to this profile</button>') +
          '<span class="pf-tools"><button type="button" class="pf-rename">Rename</button>' +
          '<button type="button" class="pf-export">Export</button>' +
          (r.list.length > 1 ? '<button type="button" class="pf-delete">Delete</button>' : '') + '</span>';
        li.querySelector('.pf-mark').textContent = p.name.trim().charAt(0).toUpperCase();
        li.querySelector('.pf-name').textContent = p.name;
        var sw = li.querySelector('.pf-switch');
        if (sw) sw.addEventListener('click', function () {
          try { switchTo(p.id); } catch (e) { say('Your browser would not let the site switch profiles (storage may be full or blocked).'); return; }
          location.reload();
        });
        li.querySelector('.pf-rename').addEventListener('click', function () { startRename(li, p); });
        li.querySelector('.pf-export').addEventListener('click', function () {
          download(fileFor([p.id]), FILE + '-' + slug(p.name) + '-' + today() + '.json');
          say('Saved ' + p.name + '’s progress to your downloads.');
        });
        var del = li.querySelector('.pf-delete');
        if (del) del.addEventListener('click', function () {
          if (!confirm('Delete the profile “' + p.name + '” and all of its progress from this browser? This cannot be undone, so export it first if you might want it back.')) return;
          var wasActive = p.id === r.active;
          remove(p.id);
          if (wasActive) location.reload(); else { render(); say('Deleted ' + p.name + '.'); }
        });
        list.appendChild(li);
      });
      var all = panel.querySelector('.pf-export-all');
      if (all) all.hidden = r.list.length < 2;
      var cur = panel.querySelector('.pf-current');
      if (cur) cur.textContent = find(r, r.active).name;
    }
    function startRename(li, p) {
      var name = li.querySelector('.pf-name');
      var form = document.createElement('form');
      form.className = 'pf-rename-form';
      form.innerHTML = '<input type="text" maxlength="40" aria-label="New name"><button type="submit">Save</button><button type="button" class="pf-cancel">Cancel</button>';
      var inp = form.querySelector('input');
      inp.value = p.name;
      name.replaceWith(form);
      inp.focus(); inp.select();
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!inp.value.trim()) { inp.focus(); return; }
        rename(p.id, inp.value);
        render(); say('Renamed to ' + find(registry(), p.id).name + '.');
        if (p.id === registry().active) location.reload();   // the top bar shows the name
      });
      form.querySelector('.pf-cancel').addEventListener('click', render);
    }

    var newForm = panel.querySelector('.pf-new');
    newForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = newForm.querySelector('input');
      if (!inp.value.trim()) { say('Type a name for the new profile first.'); inp.focus(); return; }
      var id;
      try { id = create(inp.value); } catch (x) { say('Your browser would not let the site save a new profile.'); return; }
      inp.value = '';
      render();
      say('Added ' + find(registry(), id).name + '. Choose “Switch to this profile” to start using it.');
    });

    panel.querySelector('.pf-export-all').addEventListener('click', function () {
      download(fileFor(registry().list.map(function (p) { return p.id; })), FILE + '-all-profiles-' + today() + '.json');
      say('Saved every profile to one file in your downloads.');
    });

    var fileIn = panel.querySelector('.dp-import input');
    fileIn.addEventListener('change', function () {
      var f = fileIn.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var ps = parseFile(rd.result, f.name);
        fileIn.value = '';
        if (!ps) { say('That file is not a progress file from this site.'); return; }
        pending = ps;
        var t = choice.querySelector('.pf-choice-text');
        var one = ps.length === 1;
        t.textContent = one ? 'This file has the progress of “' + ps[0].name + '”. What would you like to do with it?'
          : 'This file has ' + ps.length + ' profiles: ' + ps.map(function (p) { return p.name; }).join(', ') + '.';
        choice.querySelector('.pf-add').textContent = one ? 'Add it as a new profile' : 'Add them as new profiles';
        var rep = choice.querySelector('.pf-replace');
        rep.hidden = !one;
        rep.textContent = 'Replace the progress of ' + find(registry(), registry().active).name;
        choice.hidden = false;
        say('');
        choice.querySelector('.pf-add').focus();
      };
      rd.readAsText(f);
    });
    choice.querySelector('.pf-add').addEventListener('click', function () {
      if (!pending) return;
      try { pending.forEach(function (p) { create(p.name, p.data); }); } catch (e) { say('Your browser would not let the site save the imported profiles (storage may be full).'); return; }
      var n = pending.length;
      pending = null; choice.hidden = true;
      render();
      say(n === 1 ? 'Added the profile. Choose “Switch to this profile” to use it.' : 'Added ' + n + ' profiles.');
    });
    choice.querySelector('.pf-replace').addEventListener('click', function () {
      if (!pending || pending.length !== 1) return;
      if (!confirm('Replace all the progress in the profile you are using with the progress in this file? This cannot be undone.')) return;
      try { replaceActive(pending[0].data); } catch (e) { say('Your browser would not let the site save the imported progress.'); return; }
      location.reload();
    });
    choice.querySelector('.pf-cancel-import').addEventListener('click', function () { pending = null; choice.hidden = true; say('Import cancelled.'); });

    render();
  });
})();
