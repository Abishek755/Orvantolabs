/* =====================================================================
   Vanto Connect — Home page motion + live plan prices
   ---------------------------------------------------------------------
   1. Scroll-linked 3D hero: as the hero scrolls away, --p goes 0 → 1 and
      the CSS in styles.css levels the stage out and separates its layers.
      On desktop (fine pointer + hover) the stage also tilts toward the
      cursor (--tx / --ty, -1 … 1). Values are eased in one rAF loop that
      only runs while something is changing. Skipped entirely when the
      visitor prefers reduced motion (the stage stays in its static pose).
   2. Plan pills: prices follow the live vanto-admin payload from
      js/geo.js (window.OrvantoGeo); the static HTML is the fallback.
      ₹ / $ visibility is handled by the .inr-only / .usd-only geo rules.
   No inline styles or scripts: only CSS custom properties are set.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------- 2. Live plan prices ---------------- */
  function fmt(v, cur) {
    if (typeof v !== 'number' || !isFinite(v) || v <= 0) return null;
    if (cur === 'INR') return '₹' + Math.round(v).toLocaleString('en-IN');
    return '$' + (v % 1 === 0 ? v.toLocaleString('en-US') : v.toFixed(2));
  }
  function syncPrices(payload) {
    var tiers = payload && Array.isArray(payload.tiers) ? payload.tiers : [];
    tiers.forEach(function (t) {
      if (!t || !t.code || !t.prices) return;
      Array.prototype.forEach.call(document.querySelectorAll('[data-hp="' + String(t.code).replace(/[^a-z0-9_-]/gi, '') + '"]'), function (el) {
        var s = fmt(t.prices[el.getAttribute('data-hc')], el.getAttribute('data-hc'));
        if (s) el.textContent = s;
      });
    });
  }
  if (window.OrvantoGeo && window.OrvantoGeo.onChange) {
    window.OrvantoGeo.onChange(function (g) { if (g && g.payload) syncPrices(g.payload); });
  }

  /* ---------------- 1. Scroll-linked 3D hero ---------------- */
  var wrap = document.querySelector('[data-home-stage]');
  if (!wrap || !window.requestAnimationFrame) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce && reduce.matches) return;
  var hero = wrap.closest('section') || wrap;
  var canTilt = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var target = { p: 0, tx: 0, ty: 0 };
  var cur = { p: 0, tx: 0, ty: 0 };
  var raf = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick() {
    raf = 0;
    var moving = false;
    ['p', 'tx', 'ty'].forEach(function (k) {
      var d = target[k] - cur[k];
      if (Math.abs(d) > 0.0005) { cur[k] += d * 0.14; moving = true; } else cur[k] = target[k];
    });
    wrap.style.setProperty('--p', cur.p.toFixed(4));
    wrap.style.setProperty('--tx', cur.tx.toFixed(4));
    wrap.style.setProperty('--ty', cur.ty.toFixed(4));
    if (moving) kick();
  }
  function onScroll() {
    var r = hero.getBoundingClientRect();
    // 0 while the hero sits at the top, 1 once ~70% of it has scrolled past
    target.p = clamp(-r.top / Math.max(1, r.height * 0.7), 0, 1);
    kick();
  }
  function onMove(e) {
    var b = wrap.getBoundingClientRect();
    target.tx = clamp(((e.clientX - b.left) / b.width - 0.5) * 2, -1, 1);
    target.ty = clamp(((e.clientY - b.top) / b.height - 0.5) * 2, -1, 1);
    kick();
  }
  function onLeave() { target.tx = 0; target.ty = 0; kick(); }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  if (canTilt) {
    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave, { passive: true });
  }
  if (reduce && reduce.addEventListener) {
    reduce.addEventListener('change', function (e) {
      if (!e.matches) return;
      target = { p: 0, tx: 0, ty: 0 }; cur = { p: 0, tx: 0, ty: 0 };
      wrap.style.removeProperty('--p'); wrap.style.removeProperty('--tx'); wrap.style.removeProperty('--ty');
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll);
      hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave);
    });
  }
  wrap.classList.add('is-live');
  onScroll();
})();
