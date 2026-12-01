/* =====================================================================
   Vanto Connect — "See Vanto Connect in your business" switcher
   ---------------------------------------------------------------------
   Six Zoho CRM buyer verticals. Clicking a tab swaps the panel in place:
   the bottleneck, three CRM workflow steps, the modules they use, and a
   sample Zoho CRM + WhatsApp thread with a CTA that pre-fills /contact.

   Conversations are illustrative sample data (no customer names, no
   prices — so nothing currency-specific shows outside India).
   The first industry is also rendered into index.html (static fallback):
   regenerate it with `node -e "..."` using render() if you edit it.
   ===================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OrvantoUseCases = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MODULES = [
    ['inbox', 'Shared Team Inbox'],
    ['bot', 'No-Code AI Bot'],
    ['quotes', '1-Click Zoho CRM Quotes & Invoices'],
    ['voice', 'WebRTC Voice Calling'],
    ['broadcasts', 'Zero-Markup Broadcasts']
  ];

  var INDUSTRIES = [
    {
      id: 'real-estate', name: 'Real Estate & Property', record: 'Leads', contact: 'Site-visit enquiry',
      problem: 'Portal and Click-to-WhatsApp ad leads wait hours for a reply — by the time an agent calls, the buyer has booked a site visit with another builder.',
      steps: [
        { m: ['bot'], t: '<b>Instant WhatsApp greeting</b> the moment a portal or ad lead is created in Zoho CRM, with the project brochure attached.' },
        { m: ['bot'], t: '<b>No-code bot qualifies</b> budget, preferred location and move-in date, and writes each answer to the Lead’s Zoho CRM fields.' },
        { m: ['inbox', 'voice', 'quotes'], t: '<b>Agent calls from the shared inbox</b> and sends a 1-click Zoho CRM Quote PDF for the unit — in the same chat.' }
      ],
      thread: [
        ['in', 'Hi, is the 3BHK at Lakeview Residences still available?'],
        ['bot', 'Yes — two units left in Tower B. Which area are you looking in, and when would you like to move?'],
        ['in', 'Near the metro, ideally by March.'],
        ['sys', 'Bot updated Zoho CRM · <b>Location</b> → Near metro · <b>Move-in</b> → March'],
        ['doc', 'Quote QT-2041 · Lakeview 3BHK, Tower B', 'Sent from Zoho CRM · PDF']
      ]
    },
    {
      id: 'healthcare', name: 'Clinics & Healthcare', record: 'Contacts', contact: 'Appointment request',
      problem: 'Front-desk staff juggle calls and WhatsApp on personal phones, so appointment requests slip through and nobody follows up on missed visits.',
      steps: [
        { m: ['bot'], t: '<b>Bot books the slot</b>: it captures the patient’s preferred doctor, date and time and updates the Zoho CRM Contact.' },
        { m: ['inbox', 'quotes'], t: '<b>Reception confirms in the shared inbox</b> and sends the consultation invoice from Zoho CRM as a PDF in the same chat.' },
        { m: ['broadcasts'], t: '<b>Health-check packages</b> go to opted-in patients as approved templates, billed by Meta at its direct rate — no markup.' }
      ],
      thread: [
        ['in', 'Can I book a dermatology consultation this Saturday?'],
        ['bot', 'Dr. Mehta is available at 10:30 or 12:00 on Saturday. Which works for you?'],
        ['in', '10:30, please.'],
        ['sys', 'Bot updated Zoho CRM · <b>Appointment</b> → Sat 10:30 · <b>Doctor</b> → Dr. Mehta'],
        ['doc', 'Invoice INV-3307 · Dermatology consultation', 'Sent from Zoho CRM · PDF']
      ]
    },
    {
      id: 'edtech', name: 'EdTech & Coaching', record: 'Leads', contact: 'Course enquiry',
      problem: 'Ad enquiries pile up in admission season, and counsellors burn calls on leads who never shared their course, batch or mode of study.',
      steps: [
        { m: ['bot'], t: '<b>Click-to-WhatsApp ad lead</b> lands in Zoho CRM and gets an instant reply with the course brochure.' },
        { m: ['bot', 'inbox'], t: '<b>Bot qualifies</b> course, batch timing and online or classroom, updates the Lead, and routes ready leads to a counsellor’s inbox.' },
        { m: ['voice', 'quotes'], t: '<b>Counsellor calls over WhatsApp</b>, then sends the fee Quote PDF from Zoho CRM in one click.' }
      ],
      thread: [
        ['in', 'Do you have a weekend batch for the data science course?'],
        ['bot', 'Yes — Saturday and Sunday mornings. Would you prefer online or classroom?'],
        ['in', 'Online.'],
        ['sys', 'Bot updated Zoho CRM · <b>Course</b> → Data Science · <b>Batch</b> → Weekend · <b>Mode</b> → Online'],
        ['doc', 'Quote QT-1188 · Data Science, weekend batch', 'Sent from Zoho CRM · PDF']
      ]
    },
    {
      id: 'automotive', name: 'Automotive & Dealerships', record: 'Leads', contact: 'Test-drive enquiry',
      problem: 'Test-drive and service enquiries land on a dozen personal WhatsApp numbers, so managers can’t see follow-ups and buyers walk to the next showroom.',
      steps: [
        { m: ['bot'], t: '<b>Enquiry creates a Zoho CRM Lead</b>; the bot captures model, variant and a preferred test-drive slot.' },
        { m: ['inbox', 'voice'], t: '<b>Sales consultant picks it up in the shared inbox</b> and confirms with a WhatsApp voice call, logged on the record.' },
        { m: ['quotes', 'broadcasts'], t: '<b>On-road price Quote PDF</b> goes out from Zoho CRM in one click; service-due reminders go out at Meta’s direct rate.' }
      ],
      thread: [
        ['in', 'Can I test drive the hybrid SUV tomorrow?'],
        ['bot', 'Sure — which variant, and would morning or evening suit you?'],
        ['in', 'Top variant, evening.'],
        ['sys', 'Bot updated Zoho CRM · <b>Model</b> → Hybrid SUV (top) · <b>Test drive</b> → Tomorrow, evening'],
        ['doc', 'Quote QT-5520 · On-road price, hybrid SUV', 'Sent from Zoho CRM · PDF']
      ]
    },
    {
      id: 'wholesale', name: 'B2B Wholesale & Manufacturing', record: 'Accounts', contact: 'Dealer order',
      problem: 'Dealers send orders and price requests on WhatsApp, reps re-type them into Zoho CRM, and quotes go out a day late.',
      steps: [
        { m: ['bot'], t: '<b>Bot captures the order</b> — SKU, quantity and delivery location — and writes it to the dealer’s Zoho CRM record.' },
        { m: ['inbox', 'quotes'], t: '<b>Rep reviews it in the shared inbox</b> and sends a 1-click Zoho CRM Quote PDF straight back in the chat.' },
        { m: ['quotes', 'broadcasts'], t: '<b>Invoice PDFs follow from Zoho CRM</b>, and new price lists reach every opted-in dealer at Meta’s direct rate.' }
      ],
      thread: [
        ['in', 'Need 40 cartons of PV-220, same terms as last order.'],
        ['bot', 'Got it — 40 × PV-220. Deliver to your registered warehouse?'],
        ['in', 'Yes, same address.'],
        ['sys', 'Bot updated Zoho CRM · <b>Product</b> → PV-220 · <b>Quantity</b> → 40 cartons'],
        ['doc', 'Quote QT-7731 · 40 × PV-220', 'Sent from Zoho CRM · PDF']
      ]
    },
    {
      id: 'logistics', name: 'Service & Logistics', record: 'Deals', contact: 'Pickup request',
      problem: 'Customers chase pickups and job status on WhatsApp, and dispatchers answer the same “where is my order?” question all day.',
      steps: [
        { m: ['bot'], t: '<b>Bot books pickups and service visits</b>, capturing the address and time slot on the Zoho CRM record.' },
        { m: ['inbox', 'voice'], t: '<b>Exceptions route to dispatch</b> in the shared inbox; the team can call the customer over WhatsApp from the same thread.' },
        { m: ['quotes'], t: '<b>Job done, invoice sent</b>: the Zoho CRM Invoice PDF goes out in the same conversation.' }
      ],
      thread: [
        ['in', 'I need a pickup for two parcels tomorrow.'],
        ['bot', 'Done — which slot works: 10–12 or 3–5?'],
        ['in', '3–5, please.'],
        ['sys', 'Bot updated Zoho CRM · <b>Pickup</b> → Tomorrow 3–5 PM · <b>Parcels</b> → 2'],
        ['doc', 'Invoice INV-4471 · Pickup & delivery', 'Sent from Zoho CRM · PDF']
      ]
    }
  ];

  var ARROW = '<svg class="arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function byId(id) { return INDUSTRIES.filter(function (x) { return x.id === id; })[0] || INDUSTRIES[0]; }

  /** Left column: bottleneck, workflow steps, module badges. */
  function renderCopy(x) {
    var used = {};
    x.steps.forEach(function (s) { s.m.forEach(function (m) { used[m] = true; }); });
    return '' +
      '<span class="uc-label">The bottleneck</span>' +
      '<p class="uc-problem">' + x.problem + '</p>' +
      '<span class="uc-label">How Vanto Connect fixes it</span>' +
      '<ol class="uc-steps">' + x.steps.map(function (s, i) {
        return '<li class="uc-step" data-mods="' + s.m.join(' ') + '"><span class="k">' + (i + 1) + '</span><p>' + s.t + '</p></li>';
      }).join('') + '</ol>' +
      '<span class="uc-label">Features used</span>' +
      '<div class="uc-mods">' + MODULES.map(function (m) {
        return used[m[0]]
          ? '<button type="button" class="uc-mod is-used" data-mod="' + m[0] + '" aria-pressed="false">' + m[1].replace('&', '&amp;') + '</button>'
          : '<button type="button" class="uc-mod" disabled>' + m[1].replace('&', '&amp;') + '</button>';
      }).join('') + '</div>' +
      '<p class="uc-hint">Select a feature to see where it’s used in this workflow.</p>';
  }

  /** Right column: sample Zoho CRM + WhatsApp thread and the CTA. */
  function renderSide(x) {
    return '' +
      '<div class="pv">' +
        '<div class="pv-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="crumbs">Zoho CRM / ' + x.record + ' / <b>' + x.contact + '</b></span><span class="tag">Sample</span></div>' +
        '<div class="uc-thread">' + x.thread.map(function (m) {
          if (m[0] === 'in') return '<p class="bubble in">' + m[1] + '</p>';
          if (m[0] === 'bot') return '<p class="bubble out"><span class="who">Vanto bot</span>' + m[1] + '</p>';
          if (m[0] === 'sys') return '<p class="sys-row"><i aria-hidden="true"></i><span>' + m[1] + '</span></p>';
          return '<div class="doc-card"><span class="ic" aria-hidden="true">PDF</span><span><b>' + m[1] + '</b><span>' + m[2] + '</span></span></div>';
        }).join('') + '</div>' +
      '</div>' +
      '<a class="btn btn-dark btn-block uc-cta" href="contact.html?plan=setup&amp;industry=' + x.id + '">See This Setup Live (Free 15-Min Call) ' + ARROW + '</a>' +
      '<p class="uc-note">We’ll walk through this exact workflow in your own Zoho CRM.</p>';
  }

  var api = { MODULES: MODULES, INDUSTRIES: INDUSTRIES, renderCopy: renderCopy, renderSide: renderSide, byId: byId };
  if (typeof document === 'undefined') return api;

  /* ------------------------------ Browser ------------------------------ */
  function mount(root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-uc-tab]'));
    var panel = root.querySelector('[data-uc-panel]');
    var copy = root.querySelector('[data-uc-copy]');
    var side = root.querySelector('[data-uc-side]');
    if (!tabs.length || !panel || !copy || !side) return;

    function wireMods() {
      var mods = Array.prototype.slice.call(copy.querySelectorAll('.uc-mod.is-used'));
      var steps = Array.prototype.slice.call(copy.querySelectorAll('.uc-step'));
      mods.forEach(function (b) {
        b.addEventListener('click', function () {
          var on = b.getAttribute('aria-pressed') !== 'true';
          mods.forEach(function (o) { o.setAttribute('aria-pressed', String(on && o === b)); });
          var key = b.getAttribute('data-mod');
          steps.forEach(function (s) {
            var has = (' ' + s.getAttribute('data-mods') + ' ').indexOf(' ' + key + ' ') > -1;
            s.classList.toggle('is-hl', on && has);
            s.classList.toggle('is-dim', on && !has);
          });
        });
      });
    }

    function select(tab, focus) {
      var x = byId(tab.getAttribute('data-uc-tab'));
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', tab.id);
      copy.innerHTML = renderCopy(x);
      side.innerHTML = renderSide(x);
      panel.classList.remove('is-swapping'); void panel.offsetWidth; panel.classList.add('is-swapping');
      wireMods();
      if (focus) tab.focus();
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (k === 'Home') n = tabs[0];
        else if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
      });
    });
    wireMods(); // static first panel
  }

  function init() { Array.prototype.forEach.call(document.querySelectorAll('[data-use-cases]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  return api;
});
