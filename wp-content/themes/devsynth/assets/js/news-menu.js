/* Devsynth News header menu: open / close of the "News" mega menu panel (#nw-mm, printed by Devsynth_News_Menu).
   core.js only knows the Services (#dsh-mega) and Case Studies (#dsh-proj) panels, so this small separate script repeats its logic for the News item:
   hover with a 180 ms close delay, keyboard focus, Arrow Down / Tab move into the panel, Escape closes and returns focus to the News link
   (without reopening it), a click outside closes, a closed panel is inert, only one header menu is open at a time.
   The phone menu accordion (.dsh-mgrp__btn) is bound by core.js. Desktop only: the panel is display:none at 1024px and below. ES5. */
(function () {
  'use strict';
  var h = document.querySelector('.dsh-header'),
    trig = h && h.querySelector('.nw-mm-trig'),
    panel = document.getElementById('nw-mm');
  if (!h || !trig || !panel) return;

  var cls = 'is-nwmm', others = ['is-mega', 'is-ind', 'is-proj'], t = 0, quiet = false;

  function set(on) {
    clearTimeout(t);
    h.classList.toggle(cls, on);
    trig.setAttribute('aria-expanded', on ? 'true' : 'false');
    panel.inert = !on;
    if (on) {
      panel.removeAttribute('inert');
      // Services / Case Studies close at once (core.js finishes their close, inert included, when it sees the pointer / focus leave them)
      others.forEach(function (c) { h.classList.remove(c); });
      [].forEach.call(h.querySelectorAll('.dsh-nav-svc,.dsh-nav-proj,#dsh-mega,#dsh-proj'), function (el) {
        el.dispatchEvent(new Event('mouseleave'));
      });
    } else {
      panel.setAttribute('inert', '');
    }
  }
  function later() { clearTimeout(t); t = setTimeout(function () { set(false); }, 180); }
  function focusables(el) { return [].slice.call(el.querySelectorAll('a[href],button:not([disabled])')); }
  function nextAfter() {
    var all = focusables(h).filter(function (x) { return !x.closest('.dsh-mega,.dsh-proj,.dsh-header__mnav') && x.offsetParent !== null; });
    return all[all.indexOf(trig) + 1];
  }

  panel.inert = true;
  panel.setAttribute('inert', '');
  [trig, panel].forEach(function (el) {
    el.addEventListener('mouseenter', function () { set(true); });
    el.addEventListener('mouseleave', later);
  });
  trig.addEventListener('focus', function () { if (quiet) { quiet = false; return; } set(true); });
  trig.addEventListener('keydown', function (e) {
    var f = panel.querySelector('a');
    if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey && h.classList.contains(cls))) {
      if (!f) return;
      e.preventDefault();
      set(true);
      f.focus();
    }
  });
  panel.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var list = focusables(panel), i = list.indexOf(document.activeElement);
    if (e.shiftKey && i === 0) { e.preventDefault(); quiet = true; trig.focus(); }
    else if (!e.shiftKey && i === list.length - 1) {
      var n = nextAfter();
      if (n) { e.preventDefault(); n.focus(); }
      set(false);
    }
  });
  h.addEventListener('focusout', function (e) {
    var r = e.relatedTarget;
    if (h.classList.contains(cls) && (!r || !(panel.contains(r) || r === trig))) later();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !h.classList.contains(cls)) return;
    var back = panel.contains(document.activeElement);
    set(false);
    if (back) { quiet = true; trig.focus(); }
  });
  document.addEventListener('click', function (e) { if (!h.contains(e.target)) set(false); });

  // Services, Industries or Case Studies opened (core.js, by hover or focus) while News is open: News closes
  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (h.classList.contains(cls) && (h.classList.contains('is-mega') || h.classList.contains('is-ind') || h.classList.contains('is-proj'))) set(false);
    }).observe(h, { attributes: true, attributeFilter: ['class'] });
  }
})();
