/* =====================================================================
   Vanto Connect — Home page motion + live plan prices
   ---------------------------------------------------------------------
   1. Sticky 3D hero: on desktop the hero is a 175vh scroll track with the
      welcome screen pinned; --p (0 → 1) is the progress through it and the
      CSS turns the workspace to face the viewer, scales it up and moves each
      floating layer along its own path. On desktop (fine pointer + hover)
      the stage also tilts toward the cursor (--tx / --ty, -1 … 1). Values are
      eased in one rAF loop that only runs while something is changing.
      Skipped entirely with reduced motion (CSS shows the settled pose).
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

  /* ---------------- 1. Sticky, scroll-choreographed 3D hero ---------------- */
  // Desktop (CSS: min-width 901px, min-height 620px): .hm-hero is a 175vh track with a pinned
  // welcome screen; --p is the progress through that track. Smaller screens scroll normally and
  // --p follows the hero leaving the viewport. All motion is CSS transforms driven by --p.
  var hero = document.querySelector('[data-home-hero]');
  var wrap = document.querySelector('[data-home-stage]');
  if (!hero || !wrap || !window.requestAnimationFrame || !window.matchMedia) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return; // CSS shows the settled, flat pose
  var pinned = window.matchMedia('(min-width: 901px) and (min-height: 620px)');
  var canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var target = { p: 0, tx: 0, ty: 0 };
  var cur = { p: 0, tx: 0, ty: 0 };
  var raf = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick() {
    raf = 0;
    var moving = false;
    for (var k in cur) {
      var d = target[k] - cur[k];
      if (Math.abs(d) > 0.0004) { cur[k] += d * 0.2; moving = true; } else cur[k] = target[k];
    }
    hero.style.setProperty('--p', cur.p.toFixed(4));
    hero.style.setProperty('--tx', cur.tx.toFixed(4));
    hero.style.setProperty('--ty', cur.ty.toFixed(4));
    if (moving) kick();
  }
  function measure() {
    var r = hero.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var travel = pinned.matches ? r.height - vh : r.height * 0.7; // pinned track length, or the hero leaving view
    target.p = clamp(-r.top / Math.max(1, travel), 0, 1);
    kick();
  }
  function onMove(e) {
    var b = wrap.getBoundingClientRect();
    target.tx = clamp(((e.clientX - b.left) / b.width - 0.5) * 2, -1, 1);
    target.ty = clamp(((e.clientY - b.top) / b.height - 0.5) * 2, -1, 1);
    kick();
  }
  function onLeave() { target.tx = 0; target.ty = 0; kick(); }
  function stop() {
    window.removeEventListener('scroll', measure); window.removeEventListener('resize', measure);
    hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave);
    ['--p', '--tx', '--ty'].forEach(function (v) { hero.style.removeProperty(v); });
  }

  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  if (pinned.addEventListener) pinned.addEventListener('change', measure);
  if (canTilt) {
    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave, { passive: true });
  }
  if (reduce.addEventListener) reduce.addEventListener('change', function (e) { if (e.matches) stop(); });
  hero.classList.add('is-live');
  measure();
})();
