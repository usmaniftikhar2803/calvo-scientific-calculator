/* Calvo modern layer: mobile bottom bar + home search. Uses the site's existing
   tab buttons / More menu, so nothing in script.js has to change. */
(function () {
  'use strict';
  var ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
    calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="3"/><rect x="7.5" y="6" width="9" height="3.5" rx="1"/><path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17.5h.01M12 17.5h.01M16 17.5h.01"/></svg>',
    formulas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>',
    aisolver: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l2.3 6.2 6.2 2.3-6.2 2.3L12 19.5l-2.3-6.2L3.5 11l6.2-2.3z"/><path d="M19 3v4M17 5h4"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>'
  };
  var ITEMS = [
    { id: 'home', label: 'Home' }, { id: 'calc', label: 'Calculator' },
    { id: 'formulas', label: 'Formulas' }, { id: 'aisolver', label: 'AI Solver' },
    { id: 'more', label: 'Tools' }
  ];

  function activeTab() {
    var a = document.querySelector('.topbar-tab.active[data-tab]');
    return a ? { id: a.getAttribute('data-tab'), secondary: a.classList.contains('secondary') } : { id: 'home', secondary: false };
  }

  function buildBottomNav() {
    if (!document.querySelector('.topbar-tabs')) return;
    var nav = document.createElement('nav');
    nav.className = 'm-bnav'; nav.setAttribute('aria-label', 'Main');
    ITEMS.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'm-bn'; b.setAttribute('data-m', it.id);
      b.innerHTML = ICON[it.id] + '<span>' + it.label + '</span>';
      b.addEventListener('click', function () {
        if (it.id === 'more') {
          var mb = document.getElementById('topbarMoreBtn'); if (mb) mb.click(); return;
        }
        var t = document.querySelector('.topbar-tab[data-tab="' + it.id + '"]'); if (t) t.click();
        window.scrollTo(0, 0);
      });
      nav.appendChild(b);
    });
    document.body.appendChild(nav);
    document.body.classList.add('m-has-bnav');

    function sync() {
      var cur = activeTab();
      nav.querySelectorAll('.m-bn').forEach(function (b) {
        var id = b.getAttribute('data-m');
        b.classList.toggle('on', id === 'more' ? cur.secondary : id === cur.id);
      });
    }
    sync();
    new MutationObserver(sync).observe(document.querySelector('.topbar-tabs'), { subtree: true, attributes: true, attributeFilter: ['class'] });

    // hide the bar while the on-screen keyboard is open
    var typing = /^(INPUT|TEXTAREA|SELECT)$/;
    document.addEventListener('focusin', function (e) { if (typing.test(e.target.tagName)) nav.classList.add('hide'); });
    document.addEventListener('focusout', function () { setTimeout(function () { if (!typing.test((document.activeElement || {}).tagName || '')) nav.classList.remove('hide'); }, 120); });
  }

  function buildSearch() {
    var anchor = document.querySelector('#tab-home .p-hero');
    if (!anchor || document.querySelector('.m-search')) return;
    var wrap = document.createElement('div');
    wrap.className = 'm-search';
    wrap.innerHTML =
      '<label class="m-search-box"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<input type="search" id="mSearch" placeholder="Search a tool: CGPA, Image to PDF, matrix…" autocomplete="off" aria-label="Search tools"></label>' +
      '<div class="m-results" id="mResults" role="listbox"></div>';
    anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    var input = wrap.querySelector('input'), box = wrap.querySelector('.m-results');
    var pool = null, sel = -1, shown = [];

    function collect() {
      var seen = {}, out = [];
      document.querySelectorAll('#tab-home .home-big, #homeTools .tool-row, #morePop .tool-row, #morePop [data-go]').forEach(function (el) {
        var bEl = el.querySelector('b'), sEl = el.querySelector('small');
        var name = (bEl ? bEl.textContent : el.textContent || '').trim();
        if (!name || seen[name.toLowerCase()]) return;
        seen[name.toLowerCase()] = 1;
        out.push({ name: name, sub: sEl ? sEl.textContent.trim() : '', el: el, key: (name + ' ' + (sEl ? sEl.textContent : '')).toLowerCase() });
      });
      return out;
    }
    function render(q) {
      q = q.trim().toLowerCase();
      if (!q) { box.classList.remove('open'); box.innerHTML = ''; return; }
      if (!pool || !pool.length) pool = collect();
      var words = q.split(/\s+/);
      shown = pool.filter(function (p) { return words.every(function (w) { return p.key.indexOf(w) > -1; }); }).slice(0, 8);
      sel = shown.length ? 0 : -1;
      box.innerHTML = shown.length ? '' : '<div class="m-empty">No tool found. Try another word, or open <a href="all-tools.html">All tools</a>.</div>';
      shown.forEach(function (p, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'm-res' + (i === 0 ? ' sel' : '');
        b.innerHTML = '<b></b><small></small>';
        b.firstChild.textContent = p.name; b.lastChild.textContent = p.sub;
        b.addEventListener('click', function () { go(p); });
        box.appendChild(b);
      });
      box.classList.add('open');
    }
    function go(p) {
      box.classList.remove('open'); input.value = ''; input.blur();
      p.el.click();
    }
    input.addEventListener('focus', function () { pool = collect(); });
    input.addEventListener('input', function () { render(input.value); });
    input.addEventListener('keydown', function (e) {
      var items = box.querySelectorAll('.m-res');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!items.length) return;
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach(function (it, i) { it.classList.toggle('sel', i === sel); });
      } else if (e.key === 'Enter') {
        e.preventDefault(); if (shown[sel]) go(shown[sel]);
      } else if (e.key === 'Escape') { box.classList.remove('open'); }
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) box.classList.remove('open'); });
  }

  function init() { buildBottomNav(); buildSearch(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
