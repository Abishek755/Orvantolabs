/* =====================================================================
   Vanto Connect — Zero-Markup WhatsApp Savings Calculator
   ---------------------------------------------------------------------
   Compares a typical markup-based WhatsApp BSP with Vanto Connect
   (Bring Your Own Meta Cloud API, 0% markup) — monthly plan and the
   Founding Lifetime licence — for a monthly message volume and team size.

   Mounts on every [data-calc] element. Plan prices and limits come from
   the live vanto-admin payload (window.OrvantoGeo.payload, loaded by
   js/geo.js); the PLANS below are the fallback. Rates and assumptions
   live in RATES — the one place to edit them.

   The math is also exported for Node (module.exports) so it can be tested.
   ===================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OrvantoCalc = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Meta's per-message rates and the typical-BSP assumptions. */
  var RATES = {
    INR: {
      // Meta's direct rates for India, per delivered template message.
      meta: { marketing: 0.8631, utility: 0.1150 },
      // Typical markup BSP: platform fee (3 agents included) + extra agents + ~20% over Meta (per-message totals).
      bsp: { fee: 2499, agentsIncluded: 3, agentFee: 500, marketing: 1.05, utility: 0.145 },
      lifetime: 14999
    },
    USD: {
      // Meta's rates vary by country and are identical in every option,
      // so Global totals leave them out and compare platform fee + markup.
      meta: null,
      bsp: { fee: 49, agentsIncluded: 3, agentFee: 12, marketingMarkup: 0.018, utilityMarkup: 0 },
      lifetime: 650
    }
  };

  /* Fallback plans (live payload wins). seats / broadcasts: null = unlimited. */
  var PLANS = [
    { code: 'starter', name: 'Starter', price: { INR: 499, USD: 25 }, seats: 2, broadcasts: 250 },
    { code: 'growth', name: 'Growth', price: { INR: 1499, USD: 49 }, seats: 10, broadcasts: 5000 },
    { code: 'pro', name: 'Pro', price: { INR: 2499, USD: 69 }, seats: null, broadcasts: null }
  ];
  var LIFETIME_USERS = 10;
  var LIMITS = { marketing: [0, 100000], utility: [0, 100000], agents: [1, 25] };

  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function clamp(v, lo, hi) { v = Math.round(Number(v)); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo; }
  function limitOf(v) { return v === null || v === undefined ? null : (num(v) !== null ? v : null); }

  /** Plans with live prices/limits merged over the fallback. */
  function plansFrom(payload) {
    var tiers = payload && Array.isArray(payload.tiers) ? payload.tiers : [];
    return PLANS.map(function (p) {
      var t = tiers.filter(function (x) { return x && x.code === p.code; })[0];
      if (!t) return p;
      var lim = t.limits || {};
      var prices = t.prices || {};
      return {
        code: p.code,
        name: typeof t.name === 'string' && t.name ? t.name : p.name,
        price: {
          INR: num(prices.INR) > 0 ? prices.INR : p.price.INR,
          USD: num(prices.USD) > 0 ? prices.USD : p.price.USD
        },
        seats: 'max_seats' in lim ? limitOf(lim.max_seats) : p.seats,
        broadcasts: 'monthly_broadcast_recipients' in lim ? limitOf(lim.monthly_broadcast_recipients) : p.broadcasts
      };
    });
  }

  /** Cheapest plan whose seats and monthly broadcast contacts fit. */
  function pickPlan(plans, agents, marketing, cur) {
    var sorted = plans.slice().sort(function (a, b) { return a.price[cur] - b.price[cur]; });
    for (var i = 0; i < sorted.length; i++) {
      var p = sorted[i];
      if ((p.seats === null || agents <= p.seats) && (p.broadcasts === null || marketing <= p.broadcasts)) return p;
    }
    return sorted[sorted.length - 1];
  }

  /** Why a bigger plan than the cheapest was needed (or '' for the cheapest). */
  function planReason(plans, plan, agents, marketing, cur) {
    var cheaper = plans.filter(function (p) { return p.price[cur] < plan.price[cur]; })
      .sort(function (a, b) { return b.price[cur] - a.price[cur]; })[0];
    if (!cheaper) return '';
    if (cheaper.seats !== null && agents > cheaper.seats) return 'seats';
    if (cheaper.broadcasts !== null && marketing > cheaper.broadcasts) return 'broadcasts';
    return '';
  }

  /**
   * Monthly and yearly costs for each option.
   * input: { currency: 'INR'|'USD', marketing, utility, agents }
   */
  function compute(input, plans) {
    var cur = input.currency === 'INR' ? 'INR' : 'USD';
    var R = RATES[cur];
    plans = plans || PLANS;
    var m = clamp(input.marketing, LIMITS.marketing[0], LIMITS.marketing[1]);
    var u = clamp(input.utility, LIMITS.utility[0], LIMITS.utility[1]);
    var a = clamp(input.agents, LIMITS.agents[0], LIMITS.agents[1]);

    var metaM = R.meta ? R.meta.marketing : 0;
    var metaU = R.meta ? R.meta.utility : 0;
    var markM = R.meta ? R.bsp.marketing - metaM : R.bsp.marketingMarkup;
    var markU = R.meta ? R.bsp.utility - metaU : R.bsp.utilityMarkup;

    var meta = m * metaM + u * metaU;           // paid to Meta in every option
    var markup = m * markM + u * markU;         // what a markup BSP adds on top
    var plan = pickPlan(plans, a, m, cur);
    var extraAgents = Math.max(0, a - R.bsp.agentsIncluded);
    var agentCost = extraAgents * R.bsp.agentFee; // a markup BSP's per-seat charge beyond its included agents

    var bspMonthly = R.bsp.fee + agentCost + meta + markup;
    var vantoMonthly = plan.price[cur] + meta;
    var monthlySave = bspMonthly - vantoMonthly;
    var ltAdvantage = bspMonthly - meta;        // BSP fee + extra-agent fees + markup avoided each month
    return {
      currency: cur,
      inputs: { marketing: m, utility: u, agents: a },
      metaIncluded: !!R.meta,
      rates: { metaM: metaM, metaU: metaU, bspM: metaM + markM, bspU: metaU + markU, markM: markM, markU: markU, bspFee: R.bsp.fee, agentFee: R.bsp.agentFee, agentsIncluded: R.bsp.agentsIncluded },
      meta: meta,
      bsp: { fee: R.bsp.fee, markup: markup, agents: { included: R.bsp.agentsIncluded, extra: extraAgents, fee: R.bsp.agentFee, cost: agentCost }, monthly: bspMonthly, yearly: bspMonthly * 12 },
      monthly: {
        plan: plan, reason: planReason(plans, plan, a, m, cur),
        fee: plan.price[cur], monthly: vantoMonthly, yearly: vantoMonthly * 12,
        yearlySave: monthlySave * 12
      },
      lifetime: {
        price: R.lifetime,
        monthly: meta,
        advantage: ltAdvantage,
        paybackMonths: ltAdvantage > 0 ? R.lifetime / ltAdvantage : Infinity,
        year1Save: ltAdvantage * 12 - R.lifetime,
        yearlySave: ltAdvantage * 12,
        overUsers: a > LIFETIME_USERS,
        users: LIFETIME_USERS
      }
    };
  }

  function money(v, cur, dp) {
    dp = dp || 0;
    var s = Math.abs(v).toLocaleString(cur === 'INR' ? 'en-IN' : 'en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
    return (v < 0 ? '−' : '') + (cur === 'INR' ? '₹' : '$') + s;
  }
  function count(v, cur) { return Math.round(v).toLocaleString(cur === 'USD' ? 'en-US' : 'en-IN'); }
  function months(x) {
    if (!isFinite(x)) return 'n/a';
    if (x < 1) return 'under 1 month';
    var r = Math.round(x * 10) / 10;
    return (r % 1 === 0 ? r.toFixed(0) : r.toFixed(1)) + (r === 1 ? ' month' : ' months');
  }

  var api = { RATES: RATES, PLANS: PLANS, LIMITS: LIMITS, plansFrom: plansFrom, pickPlan: pickPlan, compute: compute, money: money, months: months };
  if (typeof document === 'undefined') return api;

  /* =========================== Browser UI =========================== */
  var ARROW = '<svg class="arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var uid = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function slider(id, key, label, hint, lo, hi, step, val) {
    return '<div class="calc-slider">' +
      '<div class="calc-slider-top"><label for="' + id + '-' + key + '">' + label + '</label>' +
        '<input class="calc-num" type="number" inputmode="numeric" min="' + lo + '" max="' + hi + '" step="1" value="' + val + '" data-num="' + key + '" aria-label="' + label + ' (exact number)"></div>' +
      '<input class="calc-range" id="' + id + '-' + key + '" type="range" min="' + lo + '" max="' + hi + '" step="' + step + '" value="' + val + '" data-range="' + key + '" aria-describedby="' + id + '-' + key + '-hint">' +
      '<div class="calc-scale" aria-hidden="true"><span data-scale="' + lo + '"></span><span data-scale="' + hi + '"></span></div>' +
      '<p class="calc-hint" id="' + id + '-' + key + '-hint">' + hint + '</p>' +
    '</div>';
  }

  function template(id) {
    return '' +
      '<div class="calc-panel card">' +
        '<div class="calc-panel-head">' +
          '<div><h3 class="calc-h">Your monthly WhatsApp volume</h3><p class="calc-sub">Drag the sliders or type exact numbers.</p></div>' +
          '<div class="cur-toggle calc-region" role="group" aria-label="Region">' +
            '<button type="button" data-region="INR" aria-pressed="false">India (₹ INR)</button>' +
            '<button type="button" data-region="USD" aria-pressed="true">Global ($ USD)</button>' +
          '</div>' +
        '</div>' +
        '<div class="calc-sliders">' +
          slider(id, 'marketing', 'Marketing messages / month', 'Offers, broadcasts and re-engagement templates.', 0, 100000, 500, 10000) +
          slider(id, 'utility', 'Utility messages / month', 'Order updates, reminders, quotes and invoices. Service replies — and utility templates sent inside an open 24-hour customer-service window — are free from Meta, so count only paid utility templates.', 0, 100000, 500, 5000) +
          slider(id, 'agents', 'Team agents', 'People replying from the shared inbox inside Zoho CRM.', 1, 25, 1, 5) +
        '</div>' +
      '</div>' +
      '<div class="calc-cards">' +
        '<article class="calc-card">' +
          '<div class="calc-card-head"><span class="calc-kicker">Typical markup BSP</span><span class="calc-eg">e.g. Wati · Interakt · AiSensy</span></div>' +
          '<div class="calc-total"><span data-o="bsp-month"></span><span class="per">/mo</span></div>' +
          '<p class="calc-year"><span data-o="bsp-year"></span> a year</p>' +
          '<dl class="calc-lines" data-o="bsp-lines"></dl>' +
        '</article>' +
        '<article class="calc-card">' +
          '<div class="calc-card-head"><span class="calc-kicker">Vanto Connect · Monthly</span><span class="chip chip-emerald" data-o="plan-chip"></span></div>' +
          '<div class="calc-total"><span data-o="vc-month"></span><span class="per">/mo</span></div>' +
          '<p class="calc-year"><span data-o="vc-year"></span> a year</p>' +
          '<dl class="calc-lines" data-o="vc-lines"></dl>' +
          '<p class="calc-save" data-o="vc-save"></p>' +
          '<p class="calc-why" data-o="vc-why"></p>' +
        '</article>' +
        '<article class="calc-card is-best">' +
          '<div class="calc-card-head"><span class="calc-kicker">Vanto Connect · Founding Lifetime</span><span class="chip chip-dark">One-time</span></div>' +
          '<div class="calc-total"><span data-o="lt-price"></span><span class="per">once</span></div>' +
          '<p class="calc-year" data-o="lt-then"></p>' +
          '<div class="calc-stats">' +
            '<div class="calc-stat"><span class="k">Annual savings</span><span class="v" data-o="lt-year"></span><span class="s" data-o="lt-year-s"></span></div>' +
            '<div class="calc-stat"><span class="k">Payback period</span><span class="v" data-o="lt-payback"></span><span class="s">vs the markup BSP</span></div>' +
          '</div>' +
          '<p class="calc-why" data-o="lt-note"></p>' +
        '</article>' +
      '</div>' +
      '<div class="calc-foot">' +
        '<a class="btn btn-emerald" data-o="cta" href="contact.html?plan=setup">Book Free 15-Min Setup Call ' + ARROW + '</a>' +
        '<p class="calc-fine" data-o="fine"></p>' +
      '</div>' +
      '<p class="sr-only" aria-live="polite" data-o="live"></p>';
  }

  function line(label, value) { return '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>'; }

  function mount(el) {
    var id = 'calc' + (++uid);
    el.innerHTML = template(id);
    el.classList.add('calc');
    var html = document.documentElement;
    var region = null;          // chosen by the visitor
    var plans = PLANS;
    var liveTimer = 0;
    function out(k) { return el.querySelector('[data-o="' + k + '"]'); }
    function setText(k, v) { out(k).textContent = v; }
    var ranges = {}, nums = {};
    var state = { marketing: 10000, utility: 5000, agents: 5 }; // exact values (typed numbers aren't snapped to the slider step)
    ['marketing', 'utility', 'agents'].forEach(function (k) {
      ranges[k] = el.querySelector('[data-range="' + k + '"]');
      nums[k] = el.querySelector('[data-num="' + k + '"]');
      state[k] = Number(ranges[k].value);
    });

    function inIndia() { return html.getAttribute('data-geo') === 'IN'; }
    function currency() { return inIndia() ? (region || 'INR') : 'USD'; } // ₹ only inside India
    function fill(r) {
      var p = (r.value - r.min) / (r.max - r.min) * 100;
      r.style.setProperty('--p', p + '%');
    }

    function render() {
      var cur = currency();
      Array.prototype.forEach.call(el.querySelectorAll('[data-region]'), function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-region') === cur));
      });
      var r = compute({ currency: cur, marketing: state.marketing, utility: state.utility, agents: state.agents }, plans);
      var M = function (v, dp) { return money(v, cur, dp); };
      var i = r.inputs, rt = r.rates;
      var N = function (v) { return count(v, cur); };
      Array.prototype.forEach.call(el.querySelectorAll('[data-scale]'), function (sp) { sp.textContent = N(+sp.getAttribute('data-scale')); });

      // Typical markup BSP
      setText('bsp-month', M(r.bsp.monthly));
      setText('bsp-year', M(r.bsp.yearly));
      var ag = r.bsp.agents;
      out('bsp-lines').innerHTML =
        line('Platform fee', M(r.bsp.fee)) +
        (ag.extra > 0
          ? line(ag.extra + ' extra agent' + (ag.extra === 1 ? '' : 's') + ' × ' + M(ag.fee), M(ag.cost))
          : line('0 extra agents (' + ag.included + ' included)', M(0))) +
        (r.metaIncluded
          ? line(N(i.marketing) + ' marketing × ' + M(rt.bspM, 2), M(i.marketing * rt.bspM)) +
            line(N(i.utility) + ' utility × ' + M(rt.bspU, 3), M(i.utility * rt.bspU))
          : line(N(i.marketing) + ' marketing × ' + M(rt.markM, 3) + ' markup', M(i.marketing * rt.markM)) +
            line('Meta message charges', 'at cost*'));

      // Vanto Connect monthly
      var plan = r.monthly.plan;
      setText('plan-chip', plan.name + ' plan');
      setText('vc-month', M(r.monthly.monthly));
      setText('vc-year', M(r.monthly.yearly));
      out('vc-lines').innerHTML =
        line(esc(plan.name) + ' plan', M(r.monthly.fee)) +
        line('Agent seats included (' + (plan.seats === null ? 'Unlimited seats' : plan.seats + ' seats') + ')', M(0)) +
        (r.metaIncluded
          ? line(N(i.marketing) + ' marketing × ' + M(rt.metaM, 4), M(i.marketing * rt.metaM)) +
            line(N(i.utility) + ' utility × ' + M(rt.metaU, 4), M(i.utility * rt.metaU))
          : line('Per-message markup', M(0)) +
            line('Meta message charges', 'at cost*'));
      var save = r.monthly.yearlySave;
      var saveEl = out('vc-save');
      saveEl.className = 'calc-save' + (save < 0 ? ' is-neg' : '');
      saveEl.textContent = save >= 0 ? 'Saves ' + M(save) + ' a year vs the markup BSP' : 'Costs ' + M(-save) + ' more a year than the markup BSP';
      var why = r.monthly.reason === 'seats' ? i.agents + ' agents need ' + plan.name + (plan.seats === null ? ' (unlimited seats).' : ' (up to ' + plan.seats + ' seats).')
        : r.monthly.reason === 'broadcasts' ? N(i.marketing) + ' marketing messages need ' + plan.name + (plan.broadcasts === null ? ' (unlimited broadcasts).' : ' (' + N(plan.broadcasts) + ' broadcast contacts / month).')
        : '0% markup — Meta bills you directly.';
      setText('vc-why', why);

      // Founding Lifetime
      var lt = r.lifetime;
      setText('lt-price', M(lt.price));
      setText('lt-then', r.metaIncluded ? 'then only Meta’s charges: ' + M(lt.monthly) + '/mo at cost' : 'then only Meta’s charges, at cost*');
      var y1 = lt.year1Save;
      setText('lt-year', M(lt.yearlySave));
      setText('lt-year-s', 'every year · ' + (y1 >= 0 ? M(y1) + ' net in year one' : 'year one nets ' + M(y1)));
      setText('lt-payback', months(lt.paybackMonths));
      setText('lt-note', lt.overUsers
        ? 'Launch licences cover up to ' + lt.users + ' Zoho CRM users — for ' + i.agents + ' agents we’ll quote a custom deal.'
        : 'Starting price · custom deal · up to ' + lt.users + ' Zoho CRM users · first 50 workspaces.');

      // Fine print
      setText('fine', r.metaIncluded
        ? 'Estimates, excluding taxes. Meta direct rates (India): ' + M(rt.metaM, 4) + ' per marketing and ' + M(rt.metaU, 4) + ' per utility message; Meta revises its rate card from time to time. The markup BSP is an illustrative typical setup — ' + M(rt.bspFee) + '/mo platform fee with ' + rt.agentsIncluded + ' agents included, ' + M(rt.agentFee) + ' per extra agent a month, and about 20% over Meta’s rate (' + M(rt.bspM, 2) + ' marketing, ' + M(rt.bspU, 3) + ' utility). Every provider prices differently, so check yours.'
        : '*Meta’s per-message rates vary by country and are identical in every option, so they’re left out of these totals. Estimates, excluding taxes. The markup BSP is an illustrative typical setup — ' + M(rt.bspFee) + '/mo platform fee with ' + rt.agentsIncluded + ' agents included, ' + M(rt.agentFee) + ' per extra agent a month, and about ' + M(rt.markM, 3) + ' markup per marketing message; utility markups aren’t counted, so real savings may be higher. Every provider prices differently, so check yours.');

      // Page elements outside the widget follow the calculator: region-matched copy, presets, setup-call links.
      Array.prototype.forEach.call(document.querySelectorAll('[data-calc-region]'), function (n) { n.setAttribute('data-currency', cur); });
      Array.prototype.forEach.call(document.querySelectorAll('[data-calc-preset]'), function (b) {
        var on = +b.getAttribute('data-mk') === i.marketing && +b.getAttribute('data-ut') === i.utility && +b.getAttribute('data-ag') === i.agents;
        b.setAttribute('aria-pressed', String(on));
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-calc-cta]'), function (a) {
        a.setAttribute('href', '/contact?plan=setup&r=' + (cur === 'INR' ? 'IN' : 'GL') + '&mk=' + i.marketing + '&ut=' + i.utility + '&ag=' + i.agents);
      });

      // CTA carries the scenario into the contact form
      out('cta').setAttribute('href', 'contact.html?plan=setup&r=' + (cur === 'INR' ? 'IN' : 'GL') + '&mk=' + i.marketing + '&ut=' + i.utility + '&ag=' + i.agents);

      clearTimeout(liveTimer);
      liveTimer = setTimeout(function () {
        setText('live', 'Markup BSP ' + M(r.bsp.monthly) + ' a month. Vanto Connect ' + plan.name + ' ' + M(r.monthly.monthly) + ' a month. Founding Lifetime pays back in ' + months(lt.paybackMonths) + '.');
      }, 700);
    }

    ['marketing', 'utility', 'agents'].forEach(function (k) {
      var r = ranges[k], n = nums[k], lim = LIMITS[k];
      r.addEventListener('input', function () { state[k] = Number(r.value); n.value = r.value; fill(r); render(); });
      n.addEventListener('input', function () {
        if (n.value === '') return;
        state[k] = clamp(n.value, lim[0], lim[1]); r.value = state[k]; fill(r); render();
      });
      n.addEventListener('change', function () { state[k] = clamp(n.value, lim[0], lim[1]); n.value = state[k]; r.value = state[k]; fill(r); render(); });
      fill(r);
    });
    // Quick-start presets (e.g. in the page hero) load a scenario into this calculator.
    Array.prototype.forEach.call(document.querySelectorAll('[data-calc-preset]'), function (b) {
      if (b.getAttribute('data-calc-bound')) return;
      b.setAttribute('data-calc-bound', '1');
      b.addEventListener('click', function () {
        var v = { marketing: b.getAttribute('data-mk'), utility: b.getAttribute('data-ut'), agents: b.getAttribute('data-ag') };
        ['marketing', 'utility', 'agents'].forEach(function (k) {
          var lim = LIMITS[k];
          state[k] = clamp(v[k], lim[0], lim[1]);
          ranges[k].value = state[k]; nums[k].value = state[k]; fill(ranges[k]);
        });
        render();
        var cards = el.querySelector('.calc-cards');
        if (cards && cards.getBoundingClientRect().top > window.innerHeight - 160) {
          var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });
    Array.prototype.forEach.call(el.querySelectorAll('[data-region]'), function (b) {
      b.addEventListener('click', function () { region = b.getAttribute('data-region'); render(); });
    });

    render();
    // Live plan prices/limits and the IP-based region arrive from js/geo.js.
    if (window.OrvantoGeo && window.OrvantoGeo.onChange) {
      window.OrvantoGeo.onChange(function (g) {
        if (g.payload) plans = plansFrom(g.payload);
        render();
      });
    }
  }

  function init() { Array.prototype.forEach.call(document.querySelectorAll('[data-calc]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  api.mount = mount;
  return api;
});
