/* Devsynth: shared front-end script, loaded on every page.
   Mobile menu (with groups), Services and Case Studies menus, light / dark switch, reveal on scroll, count-up + scroll story, generic tabs.
   Section scripts live with their block (blocks/<name>/view.js) and load only where that section is used.
   Split from the approved site.js on 2026-10-06 (re-split from site.js v46 on 2026-10-12); code below is unchanged. */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // mobile menu
  var h = document.querySelector('.dsh-header'), t = h && h.querySelector('.dsh-header__toggle');
  // QA-13 (2026-10-14): the page behind the open menu does not scroll (html.dsh-mnav-open) and Escape closes the menu (focus back on the button)
  function mnav(o){ h.classList.toggle('is-open', o); t.setAttribute('aria-expanded', o); t.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); document.documentElement.classList.toggle('dsh-mnav-open', o); }
  if (t) {
    t.addEventListener('click', function(){ mnav(!h.classList.contains('is-open')); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && h.classList.contains('is-open')) { mnav(false); t.focus(); } });
    var wide = window.matchMedia('(min-width:1025px)'), onWide = function(){ if (wide.matches && h.classList.contains('is-open')) mnav(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);
  }
  // MOBILE UX AUDIT 2026-10-11: a tap on the dimmed page under the open menu (the header's own backdrop, site.css) closes it
  if (t) h.addEventListener('click', function(e){ if (e.target === h && h.classList.contains('is-open')) t.click(); });

  // header menus (Services mega menu #dsh-mega, Industries #dsh-indm (3.3.0), Case Studies #dsh-proj): open on hover (with a short close delay) or keyboard focus,
  // Arrow Down moves into the panel, Escape closes and puts focus back on the trigger (without reopening it), click outside closes.
  // Only one menu is open at a time.
  var menus = [];
  if (h) [['.dsh-nav-svc', 'dsh-mega', 'is-mega'], ['.dsh-nav-ind', 'dsh-indm', 'is-ind'], ['.dsh-nav-proj', 'dsh-proj', 'is-proj']].forEach(function(d){
    var trig = h.querySelector(d[0]), panel = document.getElementById(d[1]);
    if (trig && panel) menus.push({ trig: trig, panel: panel, cls: d[2], t: 0, quiet: false });
  });
  // UX-22 (2026-10-14): a closed panel is inert, so Tab never lands on its invisible links (it used to, while the panel faded out)
  function setMenu(m, on){
    clearTimeout(m.t);
    if (on) menus.forEach(function(o){ if (o !== m && h.classList.contains(o.cls)) setMenu(o, false); });
    h.classList.toggle(m.cls, on); m.trig.setAttribute('aria-expanded', on);
    m.panel.inert = !on; if (!on) m.panel.setAttribute('inert', ''); else m.panel.removeAttribute('inert');
  }
  menus.forEach(function(m){ m.panel.inert = true; m.panel.setAttribute('inert', ''); });
  // QA-14: Tab on an open trigger moves into its panel; Tab past the last link goes on to the next nav item; Shift+Tab on the first link goes back to the trigger
  function focusables(el){ return [].slice.call(el.querySelectorAll('a[href],button:not([disabled])')); }
  function nextAfter(trig){ var all = focusables(h).filter(function(x){ return !x.closest('.dsh-mega,.dsh-indm,.dsh-proj,.dsh-header__mnav') && x.offsetParent !== null; }); return all[all.indexOf(trig) + 1]; }
  function closeLater(m){ clearTimeout(m.t); m.t = setTimeout(function(){ setMenu(m, false); }, 180); }
  menus.forEach(function(m){
    [m.trig, m.panel].forEach(function(el){ el.addEventListener('mouseenter', function(){ setMenu(m, true); }); el.addEventListener('mouseleave', function(){ closeLater(m); }); });
    m.trig.addEventListener('focus', function(){ if (m.quiet) { m.quiet = false; return; } setMenu(m, true); });
    m.trig.addEventListener('keydown', function(e){
      var f = m.panel.querySelector('a');
      if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey && h.classList.contains(m.cls))) { if (!f) return; e.preventDefault(); setMenu(m, true); f.focus(); }
    });
    m.panel.addEventListener('keydown', function(e){
      if (e.key !== 'Tab') return;
      var list = focusables(m.panel), i = list.indexOf(document.activeElement);
      if (e.shiftKey && i === 0) { e.preventDefault(); m.quiet = true; m.trig.focus(); }
      else if (!e.shiftKey && i === list.length - 1) { var n = nextAfter(m.trig); if (n) { e.preventDefault(); n.focus(); } setMenu(m, false); }
    });
  });
  // Case Studies client icons load the first time the pointer or keyboard reaches the header (they are hidden until then)
  var proj = document.getElementById('dsh-proj');
  if (h && proj) { var warm = function(){ proj.classList.add('is-warm'); h.removeEventListener('pointerenter', warm); h.removeEventListener('focusin', warm); }; h.addEventListener('pointerenter', warm); h.addEventListener('focusin', warm); }
  if (menus.length) {
    h.addEventListener('focusout', function(e){ var r = e.relatedTarget; menus.forEach(function(m){ if (h.classList.contains(m.cls) && (!r || !(m.panel.contains(r) || r === m.trig))) closeLater(m); }); });
    document.addEventListener('keydown', function(e){
      if (e.key !== 'Escape') return;
      menus.forEach(function(m){
        if (!h.classList.contains(m.cls)) return;
        var back = m.panel.contains(document.activeElement);
        setMenu(m, false);
        if (back) { m.quiet = true; m.trig.focus(); }
      });
    });
    document.addEventListener('click', function(e){ if (!h.contains(e.target)) menus.forEach(function(m){ setMenu(m, false); }); });
  }

  // mobile menu groups ("Case Studies"): the button opens and closes its list
  [].forEach.call(document.querySelectorAll('.dsh-mgrp__btn'), function(b){
    var panel = document.getElementById(b.getAttribute('aria-controls'));
    if (panel) b.addEventListener('click', function(){ var on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); panel.hidden = !on; });
  });

  // QA-8 (2026-10-14): the phone sticky "Talk to an expert" bar (.dsh-lp-sticky: service pages, /saas/, lp pages) steps aside while the
  // footer, the booking section or the case carousel controls reach the bottom 150px of the screen, so it never covers them
  var stk = document.querySelector('.dsh-lp-sticky');
  if (stk && 'IntersectionObserver' in window) {
    var under = [];
    var sio = new IntersectionObserver(function(es){
      es.forEach(function(e){ var i = under.indexOf(e.target); if (e.isIntersecting && i < 0) under.push(e.target); if (!e.isIntersecting && i > -1) under.splice(i, 1); });
      stk.classList.toggle('is-end', under.length > 0);
    }, { rootMargin: '-' + Math.max(0, window.innerHeight - 150) + 'px 0px 0px 0px' });
    [].forEach.call(document.querySelectorAll('.dsh-footer, #book, .sv-cases__foot, .sv-cases__all'), function(el){ sio.observe(el); });
  }

  // light / dark switch ([data-theme-toggle]): sets data-theme on <html> and remembers the choice.
  // The saved choice is applied by the inline script in <head>, before the page paints.
  var root = document.documentElement;
  [].forEach.call(document.querySelectorAll('[data-theme-toggle]'), function(btn){
    function sync(){ btn.setAttribute('aria-checked', root.getAttribute('data-theme') === 'dark'); }
    sync();
    btn.addEventListener('click', function(){
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      function apply(){
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('ds-theme', next); } catch (e) {}
        sync();
      }
      // 2026-10-06: cross-fade the whole page as one image (View Transitions) instead of transitioning the colours of
      // every element (.ds-theme-anim), which made the switch stutter. No support / reduced motion: switch instantly.
      if (!reduce && document.startViewTransition) {
        // the design's own hover transitions would also fire on every colour change: pause them during the fade
        root.classList.add('ds-theme-switching');
        var vt = document.startViewTransition(apply);
        vt.finished.then(function(){ root.classList.remove('ds-theme-switching'); }, function(){ root.classList.remove('ds-theme-switching'); });
      } else apply();
    });
  });

  // Keep the theme in step with the saved choice: a page restored from the back/forward cache (pageshow, persisted) and a change made
  // in another tab (storage event). Same validation as the head script; no animation and nothing is written to localStorage here.
  function applySaved(value){
    if (value !== 'dark' && value !== 'light') return;
    if (root.getAttribute('data-theme') !== value) root.setAttribute('data-theme', value);
    [].forEach.call(document.querySelectorAll('[data-theme-toggle]'), function(btn){ btn.setAttribute('aria-checked', value === 'dark'); });
  }
  window.addEventListener('pageshow', function(e){
    if (!e.persisted) return;
    var saved = null;
    try { saved = localStorage.getItem('ds-theme'); } catch (err) {}
    applySaved(saved);
  });
  window.addEventListener('storage', function(e){
    if (e.key === 'ds-theme') applySaved(e.newValue);
  });

  // reveal on scroll: [data-reveal] gets .is-in once it enters the viewport
  var reveals = [].slice.call(document.querySelectorAll('[data-reveal]'));
  if (reveals.length) {
    if (!('IntersectionObserver' in window) || reduce) reveals.forEach(function(el){ el.classList.add('is-in'); });
    else {
      var ro = new IntersectionObserver(function(entries){ entries.forEach(function(en){ if (en.isIntersecting || en.boundingClientRect.top < 0) { en.target.classList.add('is-in'); ro.unobserve(en.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
      reveals.forEach(function(el){ ro.observe(el); });
      // backup: a cheap scroll check, in case the observer is throttled (background tabs, some in-app browsers)
      var pending = false;
      var check = function(){
        pending = false;
        var vh = window.innerHeight;
        reveals = reveals.filter(function(el){
          if (el.classList.contains('is-in')) return false;
          if (el.getBoundingClientRect().top < vh * 0.92) { el.classList.add('is-in'); return false; }
          return true;
        });
        if (!reveals.length) { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); }
      };
      var onScroll = function(){ if (!pending) { pending = true; setTimeout(check, 60); } };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      setTimeout(check, 300);
    }
  }

  // count-up for [data-count] numbers (runs once, when the element is first shown)
  function countUp(el){
    if (el.dataset.done || reduce) return; el.dataset.done = '1';
    var end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || '0', 10), pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    var start = null, dur = 1200;
    function frame(ts){ if (!start) start = ts; var p = Math.min((ts - start) / dur, 1); var v = end * (1 - Math.pow(1 - p, 3)); el.textContent = pre + v.toFixed(dec) + suf; if (p < 1) requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
  }

  // scroll story ([data-scrolly]): the step nearest the middle of the viewport is active; the pinned frame follows it
  [].forEach.call(document.querySelectorAll('[data-scrolly]'), function(root){
    var steps = [].slice.call(root.querySelectorAll('[data-step]')), frames = [].slice.call(root.querySelectorAll('[data-frame]'));
    var dots = [].slice.call(root.querySelectorAll('[data-goto]')), cur = root.querySelector('[data-current]'), fill = root.querySelector('.dsh-scrolly__fill');
    var active = -1, ticking = false;
    function setActive(i){
      if (i === active) return; active = i;
      steps.forEach(function(s, j){ s.classList.toggle('is-active', j === i); });
      frames.forEach(function(f, j){ f.classList.toggle('is-active', j === i); });
      dots.forEach(function(d, j){ d.classList.toggle('is-active', j === i); });
      if (cur) cur.textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
      var f = frames[i]; if (f) [].forEach.call(f.querySelectorAll('[data-count]'), countUp);
      var s = steps[i]; if (s) [].forEach.call(s.querySelectorAll('[data-count]'), countUp);
    }
    function update(){
      ticking = false;
      var mid = window.innerHeight / 2, best = 0, bestD = Infinity;
      steps.forEach(function(s, j){ var r = s.getBoundingClientRect(); var d = Math.abs(r.top + r.height / 2 - mid); if (d < bestD) { bestD = d; best = j; } });
      setActive(best);
      if (fill && steps.length > 1) {
        var first = steps[0].getBoundingClientRect(), last = steps[steps.length - 1].getBoundingClientRect();
        var a = first.top + first.height / 2, b = last.top + last.height / 2;
        var p = Math.min(Math.max((mid - a) / (b - a), 0), 1);
        fill.style.setProperty('--fill', (p * 100).toFixed(1) + '%');
      }
    }
    function onScroll(){ if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    dots.forEach(function(d){ d.addEventListener('click', function(){ var s = steps[parseInt(d.dataset.goto, 10)]; if (!s) return; var r = s.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top + r.height / 2 - window.innerHeight / 2, behavior: reduce ? 'auto' : 'smooth' }); }); });
    update();
  });

  // generic tabs (.dsh-tabs [role=tab]); not used on the home page right now
  var tabs = [].slice.call(document.querySelectorAll('.dsh-tabs [role=tab]'));
  function sel(b){ tabs.forEach(function(x){ var on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); }
  tabs.forEach(function(b, i){ b.addEventListener('click', function(){ sel(b); }); b.addEventListener('keydown', function(ev){ if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { var n = tabs[(i + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; sel(n); n.focus(); } }); });
})();
