/* =====================================================================
   Vanto Connect — Home page motion + live plan prices
   ---------------------------------------------------------------------
   One requestAnimationFrame loop drives every 3D stage on the page.
   Scroll and pointer only move each stage's *target*; every frame the
   *current* values ease toward it (current += (target - current) * 0.085,
   normalised to the real frame time so 120 Hz screens feel the same as
   60 Hz). The loop sleeps as soon as everything has settled.

   1. Hero (.hm-hero): --p (0 → 1 through its 175vh pinned track on desktop,
      or while it leaves view on smaller screens) and a cursor tilt --tx/--ty.
   2. Features (.hf, pinned on wide + tall screens): smoothed progress x
      (0 → 5) through the 320vh track gives each 3D assembly
        --a   opacity, cross-dissolving 50/50 across an overlap window
              around each step boundary (smoothstep)
        --m   3D motion progress over the same window, eased with
              cubic-bezier(0.22, 1, 0.36, 1)
        --dir/--rise  arriving (rises forward) vs leaving (glides back)
        --u   position inside its own step, for turn + layer parallax
      plus tab fills (--f), glow cross-fades and a damped cursor tilt.
      Step tabs animate the scroll position to that step's sweet spot.
   3. Plan pills: prices follow the live vanto-admin payload from
      js/geo.js (window.OrvantoGeo); the static HTML is the fallback.

   All motion is transforms/opacity driven by CSS custom properties; no
   inline scripts. With reduced motion nothing animates (CSS shows the
   settled pose / stacked layout).
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------- 3. Live plan prices ---------------- */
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

  if (!window.requestAnimationFrame || !window.matchMedia) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------- shared damping loop ---------------- */
  var LERP = 0.085;          // per 60 Hz frame
  var EPS = 0.0002;
  var stages = [];
  var raf = 0, last = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0;
    var dt = last ? Math.min(64, now - last) : 16.667;
    last = now;
    var k = 1 - Math.pow(1 - LERP, dt / 16.667);
    var moving = false;
    stages.forEach(function (s) {
      if (!s.on()) return;
      var m = false;
      for (var key in s.target) {
        var d = s.target[key] - s.cur[key];
        if (Math.abs(d) > EPS) { s.cur[key] += d * k; m = true; } else s.cur[key] = s.target[key];
      }
      s.render(s.cur);
      if (m) moving = true;
    });
    if (moving) raf = requestAnimationFrame(frame); else last = 0;
  }
  function measureAll() { stages.forEach(function (s) { if (s.on()) s.measure(); }); kick(); }

  // cubic-bezier(0.22, 1, 0.36, 1) as a JS easing (x → y), used for the step cross-dissolve
  function bezier(x1, y1, x2, y2) {
    function a(p1, p2) { return 1 - 3 * p2 + 3 * p1; }
    function b(p1, p2) { return 3 * p2 - 6 * p1; }
    function c(p1) { return 3 * p1; }
    function at(t, p1, p2) { return ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t; }
    function slope(t, p1, p2) { return 3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1); }
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var t = x;
      for (var i = 0; i < 6; i++) { var s = slope(t, x1, x2); if (Math.abs(s) < 1e-6) break; t -= (at(t, x1, x2) - x) / s; }
      return at(clamp(t, 0, 1), y1, y2);
    };
  }
  var ease = bezier(0.22, 1, 0.36, 1);

  /* ---------------- 1. Hero ---------------- */
  (function () {
    var hero = document.querySelector('[data-home-hero]');
    var wrap = document.querySelector('[data-home-stage]');
    if (!hero || !wrap) return;
    var pinned = window.matchMedia('(min-width: 901px) and (min-height: 620px)');
    var stage = {
      target: { p: 0, tx: 0, ty: 0 }, cur: { p: 0, tx: 0, ty: 0 },
      on: function () { return !reduce.matches; },
      measure: function () {
        var r = hero.getBoundingClientRect();
        var travel = pinned.matches ? r.height - window.innerHeight : r.height * 0.7;
        this.target.p = clamp(-r.top / Math.max(1, travel), 0, 1);
      },
      render: function (c) {
        hero.style.setProperty('--p', c.p.toFixed(4));
        hero.style.setProperty('--tx', c.tx.toFixed(4));
        hero.style.setProperty('--ty', c.ty.toFixed(4));
      }
    };
    stages.push(stage);
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      hero.addEventListener('pointermove', function (e) {
        if (!stage.on()) return;
        var b = wrap.getBoundingClientRect();
        stage.target.tx = clamp(((e.clientX - b.left) / b.width - 0.5) * 2, -1, 1);
        stage.target.ty = clamp(((e.clientY - b.top) / b.height - 0.5) * 2, -1, 1);
        kick();
      }, { passive: true });
      hero.addEventListener('pointerleave', function () { stage.target.tx = 0; stage.target.ty = 0; kick(); }, { passive: true });
    }
    hero.classList.add('is-live');
  })();

  /* ---------------- 2. Features showcase ---------------- */
  (function () {
    var sec = document.querySelector('[data-hf]');
    if (!sec) return;
    var N = 5;
    var HALF = 0.375; // overlap window = 15% of the whole track (0.75 of a step), centred on each boundary;
                      // each card is fully settled around its step's centre (where the tabs land)
    var tabs = Array.prototype.slice.call(sec.querySelectorAll('[data-hf-tab]'));
    var panels = Array.prototype.slice.call(sec.querySelectorAll('.hf-panel'));
    var asms = Array.prototype.slice.call(sec.querySelectorAll('.hf-asm'));
    var glows = Array.prototype.slice.call(sec.querySelectorAll('.hf-glows i'));
    var stage3d = sec.querySelector('.hf-stage3d');
    var pinned = window.matchMedia('(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)');
    var active = -1;

    function state(k, i) { return k < i ? 'past' : k === i ? 'active' : 'next'; }
    function setActive(i) {
      if (i === active) return;
      active = i;
      sec.setAttribute('data-active', String(i));
      panels.forEach(function (el, k) { el.setAttribute('data-state', state(k, i)); });
      asms.forEach(function (el, k) { el.setAttribute('data-state', state(k, i)); });
      tabs.forEach(function (t, k) { if (k === i) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current'); });
    }
    // For feature k at step position x (0 … N), across the overlap window around each boundary:
    //   a  opacity — symmetric smoothstep, so two cards cross-dissolve 50/50 at the boundary
    //   m  motion  — cubic-bezier(0.22, 1, 0.36, 1): the incoming card rises forward quickly,
    //               the outgoing card holds, then glides back in Z as it fades
    function smooth(t) { return t * t * (3 - 2 * t); }
    function blend(k, x) {
      var tin = k === 0 ? 1 : clamp((x - (k - HALF)) / (2 * HALF), 0, 1);
      var tout = k === N - 1 ? 0 : clamp((x - (k + 1 - HALF)) / (2 * HALF), 0, 1);
      return { a: smooth(tin) * (1 - smooth(tout)), m: ease(tin) * ease(1 - tout) };
    }
    function trackTravel() {
      var r = sec.getBoundingClientRect();
      return { top: window.pageYOffset + r.top, travel: Math.max(1, r.height - window.innerHeight), r: r };
    }

    var stage = {
      target: { x: 0, tx: 0, ty: 0 }, cur: { x: 0, tx: 0, ty: 0 },
      on: function () { return pinned.matches; },
      measure: function () {
        var g = trackTravel();
        this.target.x = clamp(-g.r.top / g.travel, 0, 1) * N;
      },
      render: function (c) {
        var x = clamp(c.x, 0, N - 0.0001);
        setActive(Math.min(N - 1, Math.floor(x)));
        sec.style.setProperty('--tx', c.tx.toFixed(4));
        sec.style.setProperty('--ty', c.ty.toFixed(4));
        asms.forEach(function (el, k) {
          var bl = blend(k, x), a = bl.a;
          var arriving = x < k + 0.5;
          el.style.setProperty('--a', a.toFixed(4));
          el.style.setProperty('--m', bl.m.toFixed(4));
          el.style.setProperty('--dir', arriving ? '-1' : '1');
          el.style.setProperty('--rise', arriving ? '28px' : '-16px');
          el.style.setProperty('--u', clamp(x - (k + 0.5), -1, 1).toFixed(4));
          el.classList.toggle('is-off', a < 0.002);
          if (glows[k]) glows[k].style.setProperty('--a', a.toFixed(4));
        });
        tabs.forEach(function (t, k) { t.style.setProperty('--f', clamp(x - k, 0, 1).toFixed(4)); });
      }
    };
    stages.push(stage);

    function clearInline() {
      ['--tx', '--ty'].forEach(function (v) { sec.style.removeProperty(v); });
      asms.forEach(function (el) { ['--a', '--m', '--dir', '--rise', '--u'].forEach(function (v) { el.style.removeProperty(v); }); el.classList.remove('is-off'); });
      glows.forEach(function (el) { el.style.removeProperty('--a'); });
      tabs.forEach(function (t) { t.style.removeProperty('--f'); });
    }

    // damped cursor tilt over the 3D stage
    if (stage3d && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      stage3d.addEventListener('pointermove', function (e) {
        if (!stage.on()) return;
        var b = stage3d.getBoundingClientRect();
        stage.target.tx = clamp(((e.clientX - b.left) / b.width - 0.5) * 2, -1, 1);
        stage.target.ty = clamp(((e.clientY - b.top) / b.height - 0.5) * 2, -1, 1);
        kick();
      }, { passive: true });
      stage3d.addEventListener('pointerleave', function () { stage.target.tx = 0; stage.target.ty = 0; kick(); }, { passive: true });
    }

    // Tab click: ease the page to the step's sweet spot (its centre); progress then follows through the damping loop.
    var glide = 0;
    function stopGlide() { if (glide) { cancelAnimationFrame(glide); glide = 0; } }
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, stopGlide, { passive: true }); });
    function glideTo(y) {
      stopGlide();
      var from = window.pageYOffset, dist = y - from;
      if (Math.abs(dist) < 2) return;
      var dur = clamp(Math.abs(dist) * 0.55, 420, 1100), t0 = 0;
      function step(now) {
        if (!t0) t0 = now;
        var t = clamp((now - t0) / dur, 0, 1);
        var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // ease-in-out cubic
        window.scrollTo({ top: Math.round(from + dist * e), behavior: 'instant' });
        glide = t < 1 ? requestAnimationFrame(step) : 0;
      }
      glide = requestAnimationFrame(step);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        if (pinned.matches) {
          var g = trackTravel();
          glideTo(Math.round(g.top + g.travel * ((i + 0.5) / N)));
        } else if (panels[i]) {
          panels[i].scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });

    if (pinned.addEventListener) pinned.addEventListener('change', function () {
      if (pinned.matches) { stage.measure(); stage.cur.x = stage.target.x; kick(); } else clearInline();
    });
    setActive(0);
    if (pinned.matches) { stage.measure(); stage.cur.x = stage.target.x; } // start settled at the current scroll position
  })();

  window.addEventListener('scroll', measureAll, { passive: true });
  window.addEventListener('resize', measureAll, { passive: true });
  if (reduce.addEventListener) reduce.addEventListener('change', measureAll);
  measureAll();
})();
