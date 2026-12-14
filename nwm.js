/* AI News mega menu: 4 design options (prototype only, prefix nwm-). Builds the panel for the chosen variant (A, B, C, D) from the data below
   and opens it like the Services menu (hover with a 180 ms close delay, keyboard focus, Escape, click outside). The dock at the bottom switches the
   variant and keeps the panel open ("Show open") for screenshots. URL hash: #v=c&open remembers both.
   DATA: the topic / sub-topic structure and the counts are the real ones (AI 4, Models 5, Tech 3, Business 3, total 15).
   SAMPLE TEXT: every story headline and date below is invented sample text for this prototype, not real news.
   Empty rule: a topic without stories is not shown (the filter in topics()). ES5, no libraries. */
(function () {
  'use strict';
  var h = document.querySelector('.dsh-header'), trig = document.querySelector('[data-nwm-trig]');
  if (!h || !trig) return;

  var TOPICS = [
    { k: 'ai', n: 'AI', icon: 'ai', subs: [{ k: 'ai-security', n: 'AI Security', c: 4 }] },
    { k: 'models', n: 'Models', icon: 'models', subs: [{ k: 'claude', n: 'Claude', c: 5 }] },
    { k: 'tech', n: 'Tech', icon: 'tech', subs: [{ k: 'cybersecurity', n: 'Cybersecurity', c: 3 }] },
    { k: 'business', n: 'Business', icon: 'business', subs: [{ k: 'api-pricing', n: 'API Pricing', c: 2 }, { k: 'ai-regulation', n: 'AI Regulation', c: 1 }] }
  ];
  /* SAMPLE headlines (t = topic key, s = sub-topic name, d = date, m = read minutes) */
  var STORIES = [
    { t: 'models', s: 'Claude', d: '2026-12-14', m: 3, h: 'A new Claude model is built for agents that run for hours', x: 'Sample summary: what changes for teams that already run long tasks, and what to test first.' },
    { t: 'ai', s: 'AI Security', d: '2026-12-13', m: 4, h: 'Prompt-injection attack hides in a shared calendar invite' },
    { t: 'tech', s: 'Cybersecurity', d: '2026-12-13', m: 3, h: 'A supplier flaw puts remote IT tools back in the spotlight' },
    { t: 'models', s: 'Claude', d: '2026-12-12', m: 3, h: 'Longer context windows, shorter bills: what changed' },
    { t: 'business', s: 'API Pricing', d: '2026-12-12', m: 2, h: 'A frontier model drops its API price by a third' },
    { t: 'ai', s: 'AI Security', d: '2026-12-11', m: 4, h: 'A small lab publishes a free test for agent guardrails' },
    { t: 'models', s: 'Claude', d: '2026-12-10', m: 2, h: 'Claude adds a lighter tier for high-volume tasks' },
    { t: 'tech', s: 'Cybersecurity', d: '2026-12-10', m: 3, h: 'The fixes worth installing first this month' },
    { t: 'ai', s: 'AI Security', d: '2026-12-09', m: 3, h: 'Security teams ask for logs of every tool an agent calls' },
    { t: 'business', s: 'API Pricing', d: '2026-12-08', m: 3, h: 'Per-token pricing meets flat plans: a cost check' },
    { t: 'models', s: 'Claude', d: '2026-12-07', m: 4, h: 'Developers compare tool-use reliability across models' },
    { t: 'tech', s: 'Cybersecurity', d: '2026-12-06', m: 3, h: 'Small teams get a simpler path to zero-trust access' },
    { t: 'ai', s: 'AI Security', d: '2026-12-05', m: 5, h: 'Why model-written code needs its own review checklist' },
    { t: 'business', s: 'AI Regulation', d: '2026-12-04', m: 3, h: 'A national regulator publishes its first AI guidance' },
    { t: 'models', s: 'Claude', d: '2026-12-03', m: 2, h: 'Release notes: smaller fixes that matter for coding' }
  ];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ico(id) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#nwm-i-' + id + '"/></svg>'; }
  function url(t, s) { return '#' + t + (s ? '/' + s : ''); }
  function fdate(d) { var p = d.split('-'); return MON[+p[1] - 1] + ' ' + (+p[2]); }
  function time(d) { return '<time class="nwm-date" datetime="' + d + '">' + fdate(d) + '</time>'; }
  function stories(n) { return n + (n === 1 ? ' story' : ' stories'); }
  function topicOf(k) { return TOPICS.filter(function (t) { return t.k === k; })[0]; }
  function of(t) { return STORIES.filter(function (s) { return s.t === t; }); }

  /* empty rule: a topic with no stories is not shown */
  var T = TOPICS.filter(function (t) { return of(t.k).length > 0; });
  T.forEach(function (t) { t.count = of(t.k).length; });
  var total = STORIES.length;
  var latest = STORIES.slice().sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });

  /* shared pieces */
  function intro() {
    return '<div class="dsh-mega__intro"><span class="dsh-mega__k">AI NEWS</span><p>Artificial Intelligence and tech news, short and original.</p><a class="dsh-mega__all" href="#all">All news (' + total + ')<i aria-hidden="true">&rarr;</i></a></div>';
  }
  function all(t) { return '<a class="nwm-more" href="' + url(t.k) + '">All ' + esc(t.n) + ' news<i aria-hidden="true">&rarr;</i></a>'; }
  function subs(t, cls) {
    return t.subs.map(function (s) {
      return '<a class="nwm-sub ' + (cls || '') + '" href="' + url(t.k, s.k) + '"><span>' + esc(s.n) + '</span><span class="nwm-n">' + s.c + '</span></a>';
    }).join('');
  }
  function topicHead(t) {
    return '<a class="nwm-tp" href="' + url(t.k) + '"><span class="nwm-ic" aria-hidden="true">' + ico(t.icon) + '</span><span><span class="nwm-tp__n">' + esc(t.n) + '</span><small>' + stories(t.count) + '</small></span></a>';
  }
  function art(t, cls) {
    return '<span class="nwm-art nwm-art--' + t.k + ' ' + (cls || '') + '" aria-hidden="true"><span class="nwm-art__ring"></span><svg viewBox="0 0 24 24"><use href="#nwm-i-' + t.icon + '"/></svg></span>';
  }
  function cat(s) { return '<span class="nwm-cat">' + esc(topicOf(s.t).n) + ' / ' + esc(s.s) + '</span>'; }

  /* A: blue Services-style left box (topics with sub-topic pills) + featured story and 2 small stories */
  function A() {
    var list = T.map(function (t) {
      return '<div class="nwm-a__tp">' + topicHead(t) + all(t) + '<div class="nwm-a__subs">' + subs(t, 'nwm-sub--pill') + '</div></div>';
    }).join('');
    var f = latest[0], tf = topicOf(f.t);
    var small = latest.slice(1, 3).map(function (s) {
      var ts = topicOf(s.t);
      return '<a class="nwm-a__sm" href="' + url(s.t) + '">' + art(ts, 'nwm-art--sm') + '<span class="nwm-a__smx">' + cat(s) + '<span class="nwm-a__smt">' + esc(s.h) + '</span><span class="nwm-meta">' + time(s.d) + '<span>' + s.m + ' min read</span></span></span></a>';
    }).join('');
    return '<div class="dsh-mega__in nwm-a"><div class="dsh-mega__intro nwm-a__side"><span class="dsh-mega__k">AI NEWS</span><p class="nwm-a__p">Artificial Intelligence and tech news, short and original.</p>' + list + '<a class="dsh-mega__all" href="#all">All news (' + total + ')<i aria-hidden="true">&rarr;</i></a></div>' +
      '<div class="nwm-a__main"><a class="nwm-a__feat" href="' + url(f.t) + '">' + art(tf, 'nwm-art--lg') + '<span class="nwm-a__fx"><span class="nwm-flag">Featured story</span>' + cat(f) + '<span class="nwm-a__ft">' + esc(f.h) + '</span><span class="nwm-a__fp">' + esc(f.x) + '</span><span class="nwm-meta">' + time(f.d) + '<span>' + f.m + ' min read</span></span></span></a><div class="nwm-a__smls"><p class="nwm-lbl"><i class="nwm-live" aria-hidden="true"></i>Also new</p>' + small + '</div></div></div>';
  }

  function subLine(t) {
    return t.subs.map(function (s) { return '<a class="nwm-sl" href="' + url(t.k, s.k) + '">' + esc(s.n) + ' <span class="nwm-n">' + s.c + '</span></a>'; }).join('');
  }
  function row(t) {
    return '<div class="nwm-rw"><span class="nwm-ic nwm-ic--s" aria-hidden="true">' + ico(t.icon) + '</span><a class="nwm-rw__n" href="' + url(t.k) + '">' + esc(t.n) + '<small>' + stories(t.count) + '</small></a><span class="nwm-rw__s">' + subLine(t) + '</span>' + all(t).replace('class="nwm-more"', 'class="nwm-more nwm-more--row"') + '</div>';
  }
  /* B: calm Services-style layout, no chips. The "Latest" column loops through the 3 newest stories one by one (crossfade, ~4 s each);
     the two small rows below always show the other two stories. Pauses on hover / focus, runs only while the panel is open (see bindLoop). */
  function B() {
    var top3 = latest.slice(0, 3);
    var slides = top3.map(function (f, i) {
      return '<a class="nwm-b__feat nwm-b__sl' + (i ? '' : ' is-on') + '" href="' + url(f.t) + '">' + art(topicOf(f.t), 'nwm-art--wide') + '<span class="nwm-x__ft">' + esc(f.h) + '</span><span class="nwm-meta">' + cat(f) + time(f.d) + '</span></a>';
    }).join('');
    var groups = top3.map(function (f, i) {
      var rows = [top3[(i + 1) % 3], top3[(i + 2) % 3]].map(function (o) {
        return '<a class="nwm-x__st" href="' + url(o.t) + '"><span class="nwm-x__t">' + esc(o.h) + '</span><span class="nwm-meta">' + cat(o) + time(o.d) + '</span></a>';
      }).join('');
      return '<div class="nwm-b__grp' + (i ? '' : ' is-on') + '">' + rows + '</div>';
    }).join('');
    var dots = top3.map(function (f, i) {
      return '<button class="nwm-b__dot' + (i ? '' : ' is-on') + '" type="button" data-nwm-dot="' + i + '" aria-label="Show story ' + (i + 1) + ' of 3"></button>';
    }).join('');
    return '<div class="dsh-mega__in nwm-x nwm-b">' + intro() + '<div class="nwm-x__col"><p class="nwm-x__h">Topics</p>' + T.map(row).join('') + '</div><div class="nwm-x__col nwm-b__r"><p class="nwm-x__h nwm-b__hd"><span>Latest</span><span class="nwm-b__dots">' + dots + '</span><i class="nwm-b__bar" aria-hidden="true"></i></p><div class="nwm-b__stack">' + slides + '</div><div class="nwm-b__stack">' + groups + '</div></div></div>';
  }
  var loopReset = null;
  function bindLoop() {
    loopReset = null;
    var bar = panel.querySelector('.nwm-b__bar');
    if (!bar) return;
    var sl = [].slice.call(panel.querySelectorAll('.nwm-b__sl')), gr = [].slice.call(panel.querySelectorAll('.nwm-b__grp')), dt = [].slice.call(panel.querySelectorAll('.nwm-b__dot')), i = 0;
    function restart() { bar.classList.remove('is-run'); void bar.offsetWidth; bar.classList.add('is-run'); }
    function go(n) {
      i = n;
      [sl, gr, dt].forEach(function (list) { list.forEach(function (el, k) { el.classList.toggle('is-on', k === n); }); });
      dt.forEach(function (el, k) { el.setAttribute('aria-current', k === n ? 'true' : 'false'); });
      restart();
    }
    bar.addEventListener('animationend', function () { go((i + 1) % sl.length); });
    dt.forEach(function (el, k) { el.addEventListener('click', function () { go(k); }); });
    loopReset = function () { go(0); };
    restart();
  }

  /* C: topics on one side, three latest headlines on the other */
  function C() {
    var last = latest.slice(0, 4).map(function (s) {
      return '<a class="nwm-x__st" href="' + url(s.t) + '"><span class="nwm-x__t">' + esc(s.h) + '</span><span class="nwm-meta">' + cat(s) + time(s.d) + '</span></a>';
    }).join('');
    return '<div class="dsh-mega__in nwm-x nwm-c">' + intro() + '<div class="nwm-x__col"><p class="nwm-x__h">Topics</p>' + T.map(row).join('') + '</div><div class="nwm-x__col nwm-c__r"><p class="nwm-x__h"><span class="nwm-live" aria-hidden="true"></span>Latest</p>' + last + '</div></div>';
  }



  /* MOBILE: the real site shows a hamburger drawer with accordion groups (.dsh-mgrp). Built here for B and C only (A has no phone version).
     The drawer is core.js's own (.dsh-header__mnav, toggled by .dsh-header__toggle); the AI News group is expanded by core.js's .dsh-mgrp__btn handler.
     Hash #v=b&m or #v=c&m opens the drawer with AI News expanded. */
  var mnav = document.createElement('div');
  mnav.className = 'dsh-header__mnav';
  mnav.id = 'dsh-mnav';
  h.appendChild(mnav);
  function mTopics() {
    return T.map(function (t) {
      return '<a class="dsh-mgrp__it" href="' + url(t.k) + '"><span class="dsh-mgrp__logo dsh-mgrp__logo--ic" aria-hidden="true">' + ico(t.icon) + '</span><span><span class="dsh-mt">' + esc(t.n) + '</span><small>' + stories(t.count) + '</small></span></a>';
    }).join('');
  }
  function mLatest() {
    if (cur === 'b') {
      return '<p class="nwm-m__h"><span class="nwm-live" aria-hidden="true"></span>Latest</p>' + latest.slice(0, 3).map(function (s) {
        return '<a class="nwm-m__card" href="' + url(s.t) + '">' + art(topicOf(s.t), 'nwm-art--thumb') + '<span class="nwm-m__tx"><span class="nwm-m__t">' + esc(s.h) + '</span><span class="nwm-meta">' + cat(s) + time(s.d) + '</span></span></a>';
      }).join('');
    }
    if (cur === 'c') {
      return '<p class="nwm-m__h"><span class="nwm-live" aria-hidden="true"></span>Latest</p>' + latest.slice(0, 4).map(function (s) {
        return '<a class="nwm-m__row" href="' + url(s.t) + '"><span class="nwm-m__t">' + esc(s.h) + '</span><span class="nwm-meta">' + cat(s) + time(s.d) + '</span></a>';
      }).join('');
    }
    return '';
  }
  function buildM() {
    var open = !!mnav.querySelector('.dsh-mgrp__btn[aria-expanded=true]');
    var links = ['Home', 'About', 'Services', 'Case Studies', 'Blog'].map(function (n) { return '<a href="#">' + n + '</a>'; }).join('');
    mnav.innerHTML = links +
      '<div class="dsh-mgrp"><button class="dsh-mgrp__btn" type="button" aria-expanded="' + open + '" aria-controls="nwm-mm">AI News<small>' + T.length + '</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
      '<div class="dsh-mgrp__panel dsh-mgrp__panel--svc nwm-m" id="nwm-mm"' + (open ? '' : ' hidden') + '>' + mTopics() + '<div class="nwm-m__lt">' + mLatest() + '</div><a class="dsh-mgrp__all" href="#all">All news (' + total + ') <i aria-hidden="true">&rarr;</i></a></div></div>' +
      '<a href="#">Contact</a><a class="dsh-btn dsh-btn--primary" href="#">Talk to an expert</a>';
    var b = mnav.querySelector('.dsh-mgrp__btn'), pn = document.getElementById('nwm-mm');
    b.addEventListener('click', function () { var on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); pn.hidden = !on; });
  }
  function openM() {
    var tg = h.querySelector('.dsh-header__toggle');
    if (!h.classList.contains('is-open')) tg.click();
    var b = mnav.querySelector('.dsh-mgrp__btn');
    if (b.getAttribute('aria-expanded') !== 'true') b.click();
    var a = mnav.querySelector('.dsh-mgrp'); if (a) { mnav.scrollTop += a.getBoundingClientRect().top - mnav.getBoundingClientRect().top - 6; }
  }
  mnav.addEventListener('click', function (e) { var a = e.target.closest ? e.target.closest('a') : null; if (a) e.preventDefault(); });

  var BUILD = { a: A, b: B, c: C };

  /* panel + open / close (same logic as the theme's News menu) */
  trig.insertAdjacentHTML('beforeend', '<svg class="nwm-trig__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
  trig.classList.add('nwm-trig');
  trig.setAttribute('aria-haspopup', 'true');
  trig.setAttribute('aria-expanded', 'false');
  trig.setAttribute('aria-controls', 'nwm');
  var panel = document.createElement('div');
  panel.className = 'dsh-mega nwm';
  panel.id = 'nwm';
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'AI News');
  h.appendChild(panel);

  var cur = 'a', pinned = false, timer = 0, quiet = false;
  var vBtns = [].slice.call(document.querySelectorAll('[data-nwm-v]'));
  var pinBtn = document.querySelector('[data-nwm-pin]');

  function set(on) {
    clearTimeout(timer);
    if (on && !h.classList.contains('is-nwmm') && loopReset) loopReset();
    h.classList.toggle('is-nwmm', on);
    trig.setAttribute('aria-expanded', on);
    if (on) panel.removeAttribute('inert'); else panel.setAttribute('inert', '');
  }
  function later() { if (pinned) return; clearTimeout(timer); timer = setTimeout(function () { set(false); }, 180); }
  function hash() { try { history.replaceState(null, '', '#v=' + cur + (pinned ? '&open' : '') + (/[&#]m(&|$)/.test(location.hash) ? '&m' : '')); } catch (e) {} }
  function show(v) {
    cur = v;
    panel.innerHTML = BUILD[v]();
    panel.setAttribute('data-v', v);
    loopReset = null;
    if (v === 'b') bindLoop();
    buildM();
    vBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-nwm-v') === v); });
    hash();
  }
  function pin(on) {
    pinned = on;
    pinBtn.setAttribute('aria-pressed', on);
    set(on);
    hash();
  }

  vBtns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-nwm-v')); }); });
  pinBtn.addEventListener('click', function () { pin(!pinned); });
  panel.setAttribute('inert', '');
  [trig, panel].forEach(function (el) {
    el.addEventListener('mouseenter', function () { set(true); });
    el.addEventListener('mouseleave', later);
  });
  trig.addEventListener('click', function (e) { e.preventDefault(); set(true); });
  trig.addEventListener('focus', function () { if (quiet) { quiet = false; return; } set(true); });
  function focusables(el) { return [].slice.call(el.querySelectorAll('a[href],button:not([disabled])')); }
  trig.addEventListener('keydown', function (e) {
    var f = panel.querySelector('a[tabindex="0"],a');
    if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey && h.classList.contains('is-nwmm'))) { if (!f) return; e.preventDefault(); set(true); f.focus(); }
  });
  panel.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var list = focusables(panel).filter(function (x) { return x.tabIndex >= 0; }), i = list.indexOf(document.activeElement);
    if (e.shiftKey && i === 0) { e.preventDefault(); quiet = true; trig.focus(); }
    else if (!e.shiftKey && i === list.length - 1 && !pinned) { set(false); }
  });
  h.addEventListener('focusout', function (e) {
    var r = e.relatedTarget;
    if (h.classList.contains('is-nwmm') && (!r || !(panel.contains(r) || r === trig))) later();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !h.classList.contains('is-nwmm')) return;
    var back = panel.contains(document.activeElement);
    pinned = false; pinBtn.setAttribute('aria-pressed', 'false');
    set(false);
    if (back) { quiet = true; trig.focus(); }
  });
  document.addEventListener('click', function (e) { if (!pinned && !h.contains(e.target)) set(false); });
  document.addEventListener('click', function (e) { var a = e.target.closest ? e.target.closest('.nwm a') : null; if (a) e.preventDefault(); });

  function fromHash() {
    var m = /v=([a-c])/.exec(location.hash), on = /open/.test(location.hash);
    if (m && m[1] !== cur) show(m[1]);
    if (on && !pinned) pin(true);
    if (/[&#]m(&|$)/.test(location.hash)) openM();
  }
  window.addEventListener('hashchange', fromHash);
  var h0 = location.hash;
  show('a');
  history.replaceState(null, '', h0 || '#v=a');
  fromHash();
})();
