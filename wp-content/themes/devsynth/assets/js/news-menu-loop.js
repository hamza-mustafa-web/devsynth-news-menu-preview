/* Devsynth News header menu, variant B: the "Latest" column loops through the 3 newest stories one by one (printed by Devsynth_News_Menu_Variants).
   The story, its rows and its dot get the class is-on; the thin line under "Latest" (.nwm-b__bar) is a 4.2 s CSS animation, its end moves to the next story.
   It runs only while the panel is open (header class is-nwmm, set by news-menu.js): every opening starts at the first story. Hover or focus inside the column
   pauses the line in CSS. prefers-reduced-motion: the CSS has no animation, so nothing moves by itself (the dots still work). ES5. */
(function () {
  'use strict';
  var h = document.querySelector('.dsh-header'),
    panel = document.getElementById('nw-mm'),
    bar = panel && panel.querySelector('.nwm-b__bar');
  if (!h || !bar) return;

  var sl = [].slice.call(panel.querySelectorAll('.nwm-b__sl')),
    gr = [].slice.call(panel.querySelectorAll('.nwm-b__grp')),
    dt = [].slice.call(panel.querySelectorAll('.nwm-b__dot')),
    i = 0, open = false;

  function restart() {
    bar.classList.remove('is-run');
    void bar.offsetWidth;
    bar.classList.add('is-run');
  }
  function go(n) {
    i = n;
    [sl, gr, dt].forEach(function (list) {
      list.forEach(function (el, k) { el.classList.toggle('is-on', k === n); });
    });
    dt.forEach(function (el, k) { el.setAttribute('aria-current', k === n ? 'true' : 'false'); });
    restart();
  }
  if (sl.length < 2) return;

  bar.addEventListener('animationend', function () { go((i + 1) % sl.length); });
  dt.forEach(function (el, k) { el.addEventListener('click', function () { go(k); }); });

  function sync() {
    var on = h.classList.contains('is-nwmm');
    if (on && !open) go(0);
    if (!on) bar.classList.remove('is-run');
    open = on;
  }
  if (window.MutationObserver) {
    new MutationObserver(sync).observe(h, { attributes: true, attributeFilter: ['class'] });
  }
  sync();
})();
