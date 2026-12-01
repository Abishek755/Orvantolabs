/* =====================================================================
   Vanto Connect — Use-case playbooks (/use-cases)
   ---------------------------------------------------------------------
   A 7-card business selector (6 industries + General) drives a
   four-band playbook below it:
     A. Snapshot: Zoho CRM modules + "Without vs With Vanto Connect"
     B. Three workflow rows, each with its own product mockup
     C. The Vanto Connect features this playbook uses
     D. A tailored setup-call banner (pre-selects the industry on /contact)

   Conversations and numbers are illustrative sample data: no real
   customers and no prices, so nothing currency-specific is shown.
   UMD: the same render functions build the static fallback HTML in
   use-cases.html (Node) and the live page (browser).
   ===================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OrvantoUseCases = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function svg(paths, cls) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }
  var ICONS = {
    'real-estate': svg('<path d="M3 21h18M5 21V8l7-4 7 4v13"/><path d="M9 21v-5h6v5M9 11h.01M12 11h.01M15 11h.01"/>'),
    healthcare: svg('<path d="M12 20s-7-4.3-8.6-8.8C2.2 7.8 4.4 5 7.4 5c1.9 0 3.3 1 4.6 2.7C13.3 6 14.7 5 16.6 5c3 0 5.2 2.8 4 6.2C19 15.7 12 20 12 20z"/><path d="M7.5 12h2.2l1.3-2.4 2 4.4 1.3-2h2.2"/>'),
    edtech: svg('<path d="M2.5 9L12 4.5 21.5 9 12 13.5 2.5 9z"/><path d="M6.5 11v4.6c3 2.4 8 2.4 11 0V11M21.5 9v5.5"/>'),
    automotive: svg('<path d="M3.5 16.5V13l2.2-5.2A2 2 0 0 1 7.5 6.5h9a2 2 0 0 1 1.8 1.3l2.2 5.2v3.5"/><path d="M3.5 13h17M2.5 16.5h19"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>'),
    wholesale: svg('<path d="M3 8.5L8 6l5 2.5v5L8 16l-5-2.5v-5z"/><path d="M3 8.5L8 11l5-2.5M8 11v5"/><path d="M13 13.5l4-2 4 2v4.5l-4 2-4-2v-4.5zM13 13.5l4 2 4-2M17 15.5V20"/>'),
    logistics: svg('<path d="M2.5 6.5h11v9.5h-11zM13.5 10h4.2l3.3 3.4V16h-7.5"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
    general: svg('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><path d="M17 13.5v7M13.5 17h7"/>')
  };
  var F_ICONS = {
    inbox: svg('<path d="M3.5 13.5l2.4-7.2A1.5 1.5 0 0 1 7.3 5.3h9.4a1.5 1.5 0 0 1 1.4 1l2.4 7.2V18a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 18v-4.5z"/><path d="M3.5 13.5h4.5l1.5 2h5l1.5-2h4.5"/>'),
    bot: svg('<rect x="4.5" y="8" width="15" height="11" rx="3"/><path d="M12 4.5V8M9 13h.01M15 13h.01M9.5 16h5"/>'),
    voice: svg('<path d="M5 4.5h3.2l1.6 4-2 1.2a10 10 0 0 0 4.5 4.5l1.2-2 4 1.6V17a2 2 0 0 1-2.2 2A15 15 0 0 1 3 6.7 2 2 0 0 1 5 4.5z"/>'),
    quotes: svg('<path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M14 3.5V8h4M9 12.5h6M9 16h4"/>')
  };
  var ARROW = '<svg class="arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var TICK = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CROSS = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  var TICKS = '<svg class="pb-ticks" viewBox="0 0 18 11" fill="none" aria-hidden="true"><path d="M1 6l3 3 6-7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 8.6L8 9l6-7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var WA = '<svg class="pb-wa" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6a6.3 6.3 0 0 0-5.4 9.6L1.7 14.4l3.3-.9A6.3 6.3 0 1 0 8 1.6z" fill="currentColor"/><path d="M5.9 5.2c.2-.3.4-.3.6-.3h.4c.1 0 .3 0 .4.3l.6 1.3c0 .1.1.3 0 .4l-.3.5c-.1.1-.1.3 0 .4.3.6.9 1.2 1.6 1.5.1.1.3.1.4 0l.4-.5c.1-.1.3-.2.4-.1l1.3.6c.2.1.2.2.2.4 0 .5-.3 1.1-.9 1.2-.6.2-1.6 0-2.9-.8-1-.7-1.7-1.6-2-2.4-.3-.8-.2-1.6.4-2.1z" fill="#fff"/></svg>';

  /* The two "without / with" points every playbook shares, after its own first point. */
  var BEFORE_COMMON = ['Every message resold through a BSP with a per-message markup', 'Quotes and invoices downloaded from Zoho CRM and emailed by hand'];
  var AFTER_COMMON = ['Your own Meta Cloud API account — Meta bills you directly, 0% markup', 'Zoho CRM Quotes & Invoices sent as WhatsApp PDFs in one click'];

  var INDUSTRIES = [
    {
      id: 'real-estate', name: 'Real Estate & Property', short: 'Real Estate', accent: 'emerald',
      teaser: 'Site visits, brochure bots & broker assignment',
      summary: 'Answer every portal and ad lead in seconds, qualify buyers automatically, and send unit quotes from the same chat.',
      modules: ['Leads', 'Deals', 'Quotes'],
      before: 'Portal and ad leads wait hours for a reply on agents’ personal phones',
      after: 'Every portal and Click-to-WhatsApp lead gets an instant reply on the Zoho CRM Lead',
      w1: { h: 'Reply to every property lead in seconds', p: 'A new portal or Click-to-WhatsApp ad lead gets an instant greeting with the project brochure. The bot asks about location and move-in date and writes each answer to the Lead’s Zoho CRM fields.',
        bot: 'Lakeview Bot', thread: [['in', 'Hi, is the 3BHK at Lakeview Residences still available?'], ['bot', 'Yes — two units left in Tower B. Which area are you looking in, and when would you like to move?'], ['in', 'Near the metro, ideally by March.']],
        fields: [['Lead Source', 'Click-to-WhatsApp ad'], ['Requirement', '3BHK · near metro · by March'], ['Chat assigned to', 'Rohan K. · Sales']] },
      w2: { h: 'Agents take over and call buyers from Zoho CRM', p: 'The bot hands the chat to the right agent in the shared inbox and steps back for 24 hours. The agent calls the buyer on WhatsApp from the record, and the call is logged on the Lead.',
        agent: ['RK', 'Rohan K.', 'Sales agent'], who: ['AS', 'Arjun S.', 'Buyer · Lakeview 3BHK'], msg: 'Can we visit the site on Saturday morning?', time: '04:12' },
      w3: { h: 'Send the unit quote — then announce the next launch', p: 'Send the Zoho CRM Quote for the unit as a WhatsApp PDF in one click, and tell opted-in buyers about new phases with approved templates at Meta’s direct rate.',
        doc: 'Quote_QT-2041.pdf', docSub: 'Lakeview 3BHK, Tower B · 2 pages', msg: 'Here’s the quote for the Tower B unit we discussed.', camp: 'Phase 2 launch', tpl: 'new_launch_phase2', aud: 'Opted-in buyers', sent: '2,860', del: '98.1%', read: '74%' },
      feats: ['Buyers routed to the right agent', 'Budget, location and move-in date captured', 'Agents call buyers from the Lead', 'Unit quotes as WhatsApp PDFs']
    },
    {
      id: 'healthcare', name: 'Clinics & Healthcare', short: 'Clinic', accent: 'sky',
      teaser: 'Appointment reminders, lab reports & follow-ups',
      summary: 'Let the bot book appointments on the Zoho CRM Contact, confirm from the shared inbox, and send invoices and reports as PDFs.',
      modules: ['Contacts', 'Invoices'],
      before: 'Front-desk staff juggle calls and WhatsApp on personal phones, and requests slip through',
      after: 'Appointment requests land in one shared inbox, booked on the Zoho CRM Contact',
      w1: { h: 'Book appointments while the front desk is busy', p: 'The bot offers available slots, captures the patient’s preferred doctor, date and time, and updates the Zoho CRM Contact — no re-typing.',
        bot: 'Clinic Bot', thread: [['in', 'Can I book a dermatology consultation this Saturday?'], ['bot', 'Dr. Mehta is available at 10:30 or 12:00 on Saturday. Which works for you?'], ['in', '10:30, please.']],
        fields: [['Lead Source', 'WhatsApp'], ['Requirement', 'Dermatology · Sat 10:30'], ['Chat assigned to', 'Meera · Front desk']] },
      w2: { h: 'Reception confirms and calls from one inbox', p: 'The front desk sees every patient chat in the shared inbox inside Zoho CRM, confirms the visit, and calls on WhatsApp when a patient needs to talk — logged on the Contact.',
        agent: ['ME', 'Meera', 'Front desk'], who: ['KP', 'Kavya P.', 'Patient · Dermatology'], msg: 'Is parking available at the clinic?', time: '01:36' },
      w3: { h: 'Invoices, reports and health-check reminders', p: 'Send the consultation invoice from Zoho CRM as a WhatsApp PDF, share reports attached to the record, and remind opted-in patients about health-check packages with approved templates.',
        doc: 'Invoice_INV-3307.pdf', docSub: 'Dermatology consultation · 1 page', msg: 'Thank you for visiting — your invoice is attached.', camp: 'Annual health check', tpl: 'health_check_reminder', aud: 'Opted-in patients', sent: '1,420', del: '98.6%', read: '81%' },
      feats: ['One front-desk inbox for every patient chat', 'Bot books doctor, date and time', 'Front desk calls patients on WhatsApp', 'Invoices and reports as PDFs']
    },
    {
      id: 'edtech', name: 'EdTech & Coaching', short: 'EdTech', accent: 'teal',
      teaser: 'Course counselling, demo bookings & fee quotes',
      summary: 'Qualify admission-season ad leads by course, batch and mode, route them to counsellors, and send fee quotes in one click.',
      modules: ['Leads', 'Quotes'],
      before: 'Admission-season ad enquiries pile up, and counsellors call leads who never shared a course',
      after: 'Ad leads are qualified by course, batch and mode before a counsellor picks them up',
      w1: { h: 'Qualify every ad enquiry before a counsellor calls', p: 'A Click-to-WhatsApp ad lead lands on the Zoho CRM Lead and gets an instant reply. The bot captures course, batch and online or classroom, then routes ready leads to a counsellor.',
        bot: 'Admissions Bot', thread: [['in', 'Do you have a weekend batch for the data science course?'], ['bot', 'Yes — Saturday and Sunday mornings. Would you prefer online or classroom?'], ['in', 'Online.']],
        fields: [['Lead Source', 'Click-to-WhatsApp ad'], ['Requirement', 'Data Science · weekend · online'], ['Chat assigned to', 'Ananya M. · Counsellor']] },
      w2: { h: 'Counsellors call students on WhatsApp', p: 'Counsellors pick up qualified leads in the shared inbox and call the student on WhatsApp straight from Zoho CRM. Each call is logged on the Lead.',
        agent: ['AM', 'Ananya M.', 'Counsellor'], who: ['RS', 'Rahul S.', 'Student · Data Science'], msg: 'Can I get a demo class before I enrol?', time: '06:05' },
      w3: { h: 'Fee quotes and new-batch announcements', p: 'Send the course fee Quote from Zoho CRM as a WhatsApp PDF in one click, and announce new batches to opted-in students with approved templates at Meta’s direct rate.',
        doc: 'Quote_QT-1188.pdf', docSub: 'Data Science, weekend batch · 2 pages', msg: 'Here’s the fee quote for the weekend batch.', camp: 'New batch starts', tpl: 'new_batch_announcement', aud: 'Opted-in students', sent: '4,120', del: '97.8%', read: '69%' },
      feats: ['Counsellor queues in one inbox', 'Course, batch and mode captured', 'Counsellors call students on WhatsApp', 'Fee quotes as WhatsApp PDFs']
    },
    {
      id: 'automotive', name: 'Automotive & Dealerships', short: 'Automotive', accent: 'indigo',
      teaser: 'Test-drive booking, service reminders & quotes',
      summary: 'Capture test-drive requests on the Lead, let consultants confirm by WhatsApp call, and send on-road price quotes in one click.',
      modules: ['Leads', 'Quotes'],
      before: 'Test-drive enquiries land on a dozen personal numbers, so managers can’t see follow-ups',
      after: 'Every enquiry is a Zoho CRM Lead your sales manager can see and assign',
      w1: { h: 'Turn every enquiry into a booked test drive', p: 'The enquiry creates a Zoho CRM Lead and the bot captures model, variant and a preferred test-drive slot — before a consultant even opens the chat.',
        bot: 'Showroom Bot', thread: [['in', 'Can I test drive the hybrid SUV tomorrow?'], ['bot', 'Sure — which variant, and would morning or evening suit you?'], ['in', 'Top variant, evening.']],
        fields: [['Lead Source', 'Website enquiry'], ['Requirement', 'Hybrid SUV (top) · tomorrow eve'], ['Chat assigned to', 'Vikram P. · Sales']] },
      w2: { h: 'Consultants confirm with a WhatsApp call', p: 'The sales consultant picks the chat up in the shared inbox and confirms the slot with a WhatsApp voice call from Zoho CRM, logged on the record.',
        agent: ['VP', 'Vikram P.', 'Sales consultant'], who: ['NK', 'Neha K.', 'Buyer · Hybrid SUV'], msg: 'Can my wife join the test drive too?', time: '02:47' },
      w3: { h: 'On-road quotes and service-due reminders', p: 'Send the on-road price Quote from Zoho CRM as a WhatsApp PDF in one click, and send service-due reminders to opted-in owners at Meta’s direct rate.',
        doc: 'Quote_QT-5520.pdf', docSub: 'On-road price, hybrid SUV · 2 pages', msg: 'Here’s the on-road quote for the top variant.', camp: 'Service-due reminder', tpl: 'service_due_reminder', aud: 'Opted-in owners', sent: '3,310', del: '98.9%', read: '77%' },
      feats: ['Managers see every enquiry', 'Model, variant and slot captured', 'Consultants confirm by WhatsApp call', 'On-road quotes as WhatsApp PDFs']
    },
    {
      id: 'wholesale', name: 'B2B Wholesale & Manufacturing', short: 'B2B Wholesale', accent: 'amber',
      teaser: 'Bulk catalog inquiries, repeat orders & invoices',
      summary: 'Capture dealer orders straight into Zoho CRM, send quotes and invoices back in the chat, and broadcast price lists at Meta’s rate.',
      modules: ['Accounts', 'Contacts', 'Quotes', 'Invoices'],
      before: 'Dealers send orders on WhatsApp, reps re-type them into Zoho CRM, and quotes go out a day late',
      after: 'The bot captures SKU, quantity and delivery details on the dealer’s Zoho CRM record',
      w1: { h: 'Capture repeat orders without re-typing', p: 'Dealers message their order and the bot captures SKU, quantity and delivery location, writing it to the dealer’s Zoho CRM record for the rep to review.',
        bot: 'Orders Bot', thread: [['in', 'Need 40 cartons of PV-220, same terms as last order.'], ['bot', 'Got it — 40 × PV-220. Deliver to your registered warehouse?'], ['in', 'Yes, same address.']],
        fields: [['Lead Source', 'WhatsApp · existing dealer'], ['Requirement', 'PV-220 × 40 cartons'], ['Chat assigned to', 'Sanjay R. · Key accounts']] },
      w2: { h: 'Reps confirm big orders on a call', p: 'Key-account reps review orders in the shared inbox and call the dealer on WhatsApp from Zoho CRM when terms need a conversation. Calls are logged on the record.',
        agent: ['SR', 'Sanjay R.', 'Key accounts'], who: ['MT', 'Mehta Traders', 'Dealer · West region'], msg: 'Can you hold the old price for this order?', time: '05:18' },
      w3: { h: 'Quotes, invoices and price lists in the chat', p: 'Send the Zoho CRM Quote and then the Invoice as WhatsApp PDFs in one click, and send new price lists to every opted-in dealer at Meta’s direct rate.',
        doc: 'Quote_QT-7731.pdf', docSub: '40 × PV-220 · 3 pages', msg: 'Quote for this order attached — same terms as last time.', camp: 'New price list', tpl: 'price_list_update', aud: 'Opted-in dealers', sent: '860', del: '99.2%', read: '88%' },
      feats: ['Dealer chats shared across reps', 'SKU, quantity and delivery captured', 'Reps call dealers on WhatsApp', 'Quotes and invoices as PDFs']
    },
    {
      id: 'logistics', name: 'Service & Logistics', short: 'Service & Logistics', accent: 'cyan',
      teaser: 'Dispatch alerts, technician routing & delivery updates',
      summary: 'Let the bot book pickups and visits, route exceptions to dispatch, and send the invoice the moment a job is done.',
      modules: ['Deals', 'Invoices'],
      before: 'Customers chase job status on WhatsApp and dispatchers answer the same question all day',
      after: 'The bot books pickups and visits; only exceptions reach dispatch in the shared inbox',
      w1: { h: 'Book pickups and service visits automatically', p: 'The bot books the pickup or service visit, capturing the address and time slot on the Zoho CRM record, so dispatch only handles the exceptions.',
        bot: 'Dispatch Bot', thread: [['in', 'I need a pickup for two parcels tomorrow.'], ['bot', 'Done — which slot works: 10–12 or 3–5?'], ['in', '3–5, please.']],
        fields: [['Lead Source', 'WhatsApp'], ['Requirement', 'Pickup · 2 parcels · tomorrow 3–5 PM'], ['Chat assigned to', 'Kiran T. · Dispatch']] },
      w2: { h: 'Dispatch handles exceptions in one thread', p: 'Exceptions route to dispatch in the shared inbox, and the team can call the customer on WhatsApp from the same thread — with the call logged on the record.',
        agent: ['KT', 'Kiran T.', 'Dispatch'], who: ['FS', 'Farah S.', 'Customer · Pickup #2207'], msg: 'The driver can’t find the gate — can someone call?', time: '01:58' },
      w3: { h: 'Invoice on completion, updates at Meta’s rate', p: 'When the job is done, send the Zoho CRM Invoice as a WhatsApp PDF in the same conversation, and share schedule notices with opted-in customers at Meta’s direct rate.',
        doc: 'Invoice_INV-4471.pdf', docSub: 'Pickup & delivery · 1 page', msg: 'Delivered — your invoice is attached. Thank you!', camp: 'Holiday schedule notice', tpl: 'holiday_schedule', aud: 'Opted-in customers', sent: '5,240', del: '98.4%', read: '72%' },
      feats: ['Exceptions routed to dispatch', 'Address and slot captured', 'Dispatch calls customers on WhatsApp', 'Invoices on job completion']
    },
    {
      id: 'general', name: 'General / Any Zoho CRM Team', short: 'General Business', accent: 'dark', featured: true, contactId: 'other',
      teaser: 'Lead capture, team inbox, voice calling & CRM quotes for any workflow',
      summary: 'The core Vanto Connect workflow for any Zoho CRM team: capture and qualify leads, work them together, call, and close with a 1-click quote.',
      modules: ['Leads', 'Contacts', 'Deals', 'Quotes', 'Invoices'],
      before: 'WhatsApp lives on personal phones, so nothing reaches Zoho CRM and handovers get lost',
      after: 'Every chat, call and bot answer sits on the Zoho CRM record your team already uses',
      w1: { h: 'Capture and qualify every new lead', p: 'New WhatsApp leads — from your website, ads or a shared link — get an instant bot reply. The bot captures what they need and writes it to the Zoho CRM Lead.',
        bot: 'Vanto Bot', thread: [['in', 'Hi, I’d like a demo of your product for my team.'], ['bot', 'Happy to help! How many people would use it, and when are you looking to start?'], ['in', 'About 15 people, this month.']],
        fields: [['Lead Source', 'Click-to-WhatsApp ad'], ['Requirement', 'Product demo · 15 users · this month'], ['Chat assigned to', 'Priya S. · Sales']] },
      w2: { h: 'Work every chat as a team, then call', p: 'Assign chats across sales and support in the shared inbox inside Zoho CRM. Bots step back for 24 hours when an agent replies, and agents call on WhatsApp from the record.',
        agent: ['PS', 'Priya S.', 'Sales'], who: ['DM', 'Dev M.', 'Lead · Product demo'], msg: 'Could we do a quick call to go over pricing?', time: '03:42' },
      w3: { h: 'Close with a 1-click quote, nurture with broadcasts', p: 'Send the Zoho CRM Quote or Invoice as a WhatsApp PDF in one click, and keep opted-in customers updated with approved templates at Meta’s direct rate.',
        doc: 'Quote_QT-2048.pdf', docSub: 'Annual plan · 15 users · 2 pages', msg: 'Here’s the quote for your 15-person team.', camp: 'Product update', tpl: 'product_update', aud: 'Opted-in customers', sent: '1,240', del: '98.4%', read: '78%' },
      feats: ['Chats assigned across your team', 'Answers written to Zoho CRM fields', 'Agents call from the record', 'Quotes and invoices as PDFs']
    }
  ];

  var FEATURES = [
    ['inbox', 'Shared Team Inbox', 'All plans · 2, 10 or unlimited seats'],
    ['bot', 'No-Code AI Bots', 'Growth and Pro · AI agent on Pro'],
    ['voice', 'WebRTC Voice Calling', 'Growth and Pro · 1,000 / 5,000 min'],
    ['quotes', '1-Click CRM Quotes & Invoices', 'All plans · 50 / 500 / unlimited PDFs']
  ];

  function byId(id) { return INDUSTRIES.filter(function (x) { return x.id === id; })[0] || null; }
  function amp(s) { return String(s).replace(/&(?!amp;|#)/g, '&amp;'); }

  /* ------------------------------ Selector ------------------------------ */
  function renderGrid(activeId) {
    return INDUSTRIES.map(function (x) {
      var on = x.id === activeId;
      return '<button type="button" class="ucg-card" data-accent="' + x.accent + '"' + (x.featured ? ' data-featured' : '') +
        ' data-uc="' + x.id + '" aria-pressed="' + on + '" aria-controls="playbook">' +
        '<span class="ucg-ic">' + ICONS[x.id] + '</span>' +
        '<span class="ucg-t">' + (x.featured ? '<span class="ucg-badge">For any team</span>' : '') + '<b>' + amp(x.name) + '</b><span>' + amp(x.teaser) + '</span></span>' +
        '<span class="ucg-go">See Workflows ' + ARROW + '</span>' +
      '</button>';
    }).join('');
  }

  /* ------------------------------ Mockups ------------------------------ */
  function sample() { return '<span class="pb-sample">Sample</span>'; }

  function mockLead(x) {
    var w = x.w1;
    return '<div class="pb-m pb-m-lead">' +
      '<div class="pb-phone">' +
        '<div class="pb-phone-head"><span class="pb-av pb-av-acc">' + w.bot.charAt(0) + 'B</span><span><b>' + w.bot + '</b><small>Bot · replies instantly</small></span>' + sample() + '</div>' +
        '<div class="pb-phone-body">' + w.thread.map(function (m) {
          return m[0] === 'in' ? '<span class="pb-mb pb-mb-in">' + m[1] + '</span>' : '<span class="pb-mb pb-mb-bot">' + m[1] + '</span>';
        }).join('') + '</div>' +
      '</div>' +
      '<div class="pb-fields">' +
        '<span class="pb-fields-head">' + WA + 'Zoho CRM field update</span>' +
        w.fields.map(function (f) { return '<span class="pb-field"><span>' + f[0] + '</span><b>' + amp(f[1]) + '</b>' + TICK + '</span>'; }).join('') +
      '</div>' +
    '</div>';
  }

  function mockCall(x) {
    var w = x.w2;
    return '<div class="pb-m pb-m-call">' +
      '<div class="pb-inbox">' +
        '<div class="pb-inbox-head"><span class="pb-av pb-av-sky">' + w.who[0] + '</span><span class="pb-inbox-who"><b>' + amp(w.who[1]) + '</b><small>' + amp(w.who[2]) + '</small></span>' + sample() + '</div>' +
        '<div class="pb-assign"><span class="pb-av pb-av-xs pb-av-acc">' + w.agent[0] + '</span>Assigned to: <b>' + w.agent[1] + '</b> · ' + w.agent[2] + '</div>' +
        '<span class="pb-mb pb-mb-in">' + w.msg + '</span>' +
      '</div>' +
      '<div class="pb-callcard">' +
        '<div class="pb-call-top"><span>' + WA + 'WhatsApp voice</span><span class="pb-call-live">Connected · ' + w.time + '</span></div>' +
        '<div class="pb-call-row"><span class="pb-av pb-av-acc">' + w.agent[0] + '</span><span class="pb-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="pb-av pb-av-sky">' + w.who[0] + '</span></div>' +
        '<div class="pb-call-ctl"><span>Mute</span><span>Speaker</span><span class="end">End</span></div>' +
      '</div>' +
      '<div class="pb-logged">' + TICK + '<span><b>Call logged on record</b><small>Zoho CRM · ' + amp(w.who[1]) + '</small></span><em>' + w.time.replace(/^0/, '').replace(':', 'm ') + 's</em></div>' +
    '</div>';
  }

  function mockDoc(x) {
    var w = x.w3;
    return '<div class="pb-m pb-m-doc">' +
      '<div class="pb-chat">' + sample() +
        '<span class="pb-mb pb-mb-out pb-mb-doc">' +
          '<span class="pb-pdf"><span class="pb-pdf-ic">PDF</span><span><b>' + w.doc + '</b><small>' + amp(w.docSub) + '</small></span></span>' +
          '<span class="pb-doc-msg">' + w.msg + '</span>' +
          '<small class="pb-read">Read 2:14 PM ' + TICKS + '</small>' +
        '</span>' +
      '</div>' +
      '<div class="pb-camp">' +
        '<div class="pb-camp-head"><span><b>' + w.camp + '</b><small>Template · ' + w.tpl + ' · ' + w.aud + '</small></span><span class="pb-zero">0% Markup</span></div>' +
        '<div class="pb-camp-stats"><span><b>' + w.sent + '</b><small>Sent</small></span><span><b>' + w.del + '</b><small>Delivered</small></span><span><b>' + w.read + '</b><small>Read</small></span></div>' +
      '</div>' +
    '</div>';
  }

  function row(n, tone, flip, title, copy, chips, mock, label) {
    return '<section class="pb-band pb-w pb-tone-' + tone + '" aria-labelledby="pb-w' + n + '">' +
      '<div class="container pb-row' + (flip ? ' pb-row-flip' : '') + '">' +
        '<div class="pb-visual" role="img" aria-label="' + label + '">' + mock + '</div>' +
        '<div class="pb-copy"><span class="pb-step">Workflow ' + n + '</span><h3 id="pb-w' + n + '">' + amp(title) + '</h3><p>' + amp(copy) + '</p>' +
          '<span class="pb-chips">' + chips.map(function (c) { return '<span>' + amp(c) + '</span>'; }).join('') + '</span></div>' +
      '</div>' +
    '</section>';
  }

  /* ------------------------------ Playbook ------------------------------ */
  function renderPlaybook(x) {
    var contact = '/contact?plan=setup&amp;industry=' + (x.contactId || x.id);
    return '' +
      // A · snapshot + before/after
      '<section class="pb-band pb-a" data-accent="' + x.accent + '" aria-labelledby="playbook-title">' +
        '<div class="container">' +
          '<div class="pb-a-head">' +
            '<span class="pb-a-ic">' + ICONS[x.id] + '</span>' +
            '<div class="pb-a-t"><h2 id="playbook-title" tabindex="-1">' + amp(x.name) + '</h2><p>' + amp(x.summary) + '</p></div>' +
            '<div class="pb-mods"><span class="pb-mods-k">Zoho CRM modules</span><span class="pb-mods-list">' + x.modules.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</span></div>' +
          '</div>' +
          '<div class="pb-ba">' +
            '<div class="pb-ba-card pb-before"><h3><span class="pb-ba-ic">' + CROSS + '</span>Without Vanto<small>Manual &amp; markup-heavy</small></h3><ul>' +
              [x.before].concat(BEFORE_COMMON).map(function (t) { return '<li>' + CROSS + '<span>' + amp(t) + '</span></li>'; }).join('') + '</ul></div>' +
            '<div class="pb-ba-card pb-after"><h3><span class="pb-ba-ic">' + TICK + '</span>With Vanto Connect<small>Native &amp; 0% markup</small></h3><ul>' +
              [x.after].concat(AFTER_COMMON).map(function (t) { return '<li>' + TICK + '<span>' + amp(t) + '</span></li>'; }).join('') + '</ul></div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      // B · three workflows
      row(1, 'emerald', false, x.w1.h, x.w1.p, ['No-Code AI Bots', 'Instant field sync'], mockLead(x), 'Sample WhatsApp bot conversation for ' + amp(x.name) + ' with answers written to Zoho CRM fields') +
      row(2, 'sky', true, x.w2.h, x.w2.p, ['Shared Team Inbox', 'WebRTC Voice Calling'], mockCall(x), 'Sample chat assigned to ' + x.w2.agent[1] + ' with an active WhatsApp call logged on the Zoho CRM record') +
      row(3, 'teal', false, x.w3.h, x.w3.p, ['1-Click CRM Quotes & Invoices', 'Zero-markup broadcasts'], mockDoc(x), 'Sample ' + x.w3.doc + ' sent on WhatsApp and read, plus a zero-markup template broadcast') +
      // C · features matrix
      '<section class="pb-band pb-c" aria-labelledby="pb-feat-title">' +
        '<div class="container">' +
          '<h2 id="pb-feat-title">Vanto Connect features behind these workflows</h2>' +
          '<div class="pb-feats">' + FEATURES.map(function (f, i) {
            return '<div class="pb-feat pb-feat-' + f[0] + '"><span class="pb-feat-ic">' + F_ICONS[f[0]] + '</span><b>' + amp(f[1]) + '</b><span>' + amp(x.feats[i]) + '</span><small>' + f[2] + '</small></div>';
          }).join('') + '</div>' +
          '<p class="pb-editions">Works with Zoho CRM Standard, Professional, Enterprise, Ultimate, Zoho CRM Plus and Zoho One. <span>(Zoho CRM Quotes &amp; Invoices requires Professional edition or above)</span></p>' +
        '</div>' +
      '</section>' +
      // D · tailored banner
      '<section class="pb-band pb-d" aria-labelledby="pb-cta-title">' +
        '<div class="container">' +
          '<div class="pb-cta">' +
            '<h2 id="pb-cta-title">Ready to launch this ' + amp(x.short) + ' setup inside your Zoho CRM?</h2>' +
            '<div class="pb-cta-actions">' +
              '<a class="btn btn-emerald" href="' + contact + '">Book Free 15-Min Setup Call ' + ARROW + '</a>' +
              '<a class="btn btn-ghost-dark" href="/calculator">Calculate Your Savings ' + ARROW + '</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  var api = { INDUSTRIES: INDUSTRIES, byId: byId, renderGrid: renderGrid, renderPlaybook: renderPlaybook };
  if (typeof document === 'undefined') return api;

  /* ------------------------------ Browser ------------------------------ */
  function mount(root) {
    var grid = root.querySelector('[data-ucg]');
    var book = root.querySelector('[data-playbook]');
    if (!grid || !book) return;
    var pressed = grid.querySelector('[aria-pressed="true"]');
    var current = pressed ? pressed.getAttribute('data-uc') : null; // the static HTML ships one playbook already rendered

    function select(id, opts) {
      var x = byId(id);
      if (!x) return;
      opts = opts || {};
      Array.prototype.forEach.call(grid.querySelectorAll('[data-uc]'), function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-uc') === id));
      });
      if (id !== current) {
        book.innerHTML = renderPlaybook(x);
        book.classList.remove('is-swapping'); void book.offsetWidth; book.classList.add('is-swapping');
        current = id;
      }
      if (opts.user) {
        if (history.replaceState) history.replaceState(null, '', '#' + id);
        // Bring the industry details (header, Without/With Vanto, workflows) into view; the sticky
        // navbar offset comes from the global scroll-padding-top on <html> in styles.css.
        var h = book.querySelector('#playbook-title');
        var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        book.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
        if (h) h.focus({ preventScroll: true });
      }
    }

    grid.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-uc]') : null;
      if (b) select(b.getAttribute('data-uc'), { user: true });
    });
    // Deep link: /use-cases#edtech opens that business and scrolls to its details (e.g. from the home page cards).
    var hash = (location.hash || '').slice(1).replace(/[^a-z-]/g, '');
    if (hash && byId(hash)) {
      select(hash);
      // Jump like a normal anchor link (a smooth scroll during page load can be interrupted),
      // now and again once everything has loaded in case fonts or images shift the layout.
      var go = function () { book.scrollIntoView({ block: 'start', behavior: 'instant' }); };
      requestAnimationFrame(go);
      if (document.readyState !== 'complete') window.addEventListener('load', function () { setTimeout(go, 0); }, { once: true });
    }
  }

  function init() { Array.prototype.forEach.call(document.querySelectorAll('[data-use-cases]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  return api;
});
