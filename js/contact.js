/* Contact form: preselects the plan from ?plan= (letters only, matched
   against known <option data-plan>s) and submits to the Google Apps Script
   web app via fetch (no-cors). */
(function () {
  var form = document.getElementById('contactForm');
  var btn = document.getElementById('submitBtn');
  var status = document.getElementById('formStatus');
  var success = document.getElementById('successMsg');
  var select = document.getElementById('f-service');
  var btnHTML = btn.innerHTML;

  // Preselect the plan passed from pricing buttons (?plan=growth, ?plan=lifetime)
  var plan = (new URLSearchParams(window.location.search).get('plan') || '').replace(/[^a-z]/gi, '').toLowerCase();
  if (plan === 'global' || plan === 'india') plan = 'lifetime'; // older launch-licence links
  if (plan) {
    var opt = select.querySelector('option[data-plan="' + plan + '"]');
    if (opt) opt.selected = true;
  }
  var msg = document.getElementById('f-msg');
  // Industry from the use-case switcher (?industry=real-estate): letters and dashes only, matched to a known option
  var industryOpt = null;
  var industry = (new URLSearchParams(window.location.search).get('industry') || '').replace(/[^a-z-]/gi, '').toLowerCase();
  var industrySelect = document.getElementById('f-industry');
  if (industry && industrySelect) {
    industryOpt = industrySelect.querySelector('option[data-industry="' + industry + '"]');
    if (industryOpt) industryOpt.selected = true;
  }
  // Free setup call (from the savings calculator): carry the scenario over.
  // Only whole numbers within the calculator's ranges are used.
  if (plan === 'setup' && msg && !msg.value) {
    var q = new URLSearchParams(window.location.search);
    var n = function (k, lo, hi) { var s = q.get(k) || ''; if (!/^\d{1,6}$/.test(s)) return null; var v = parseInt(s, 10); return v >= lo && v <= hi ? v : null; };
    var mk = n('mk', 0, 100000), ut = n('ut', 0, 100000), ag = n('ag', 1, 25);
    var fmt = function (v) { return v.toLocaleString('en-IN'); };
    msg.value = 'Hi, I’d like to book the free 15-minute setup call for Vanto Connect.\n\nCompany:\n' + (industryOpt && industry !== 'other' ? 'Industry: ' + industryOpt.value + '\n' : '') + 'Zoho CRM edition:\nPreferred day and time:\n' +
      (mk !== null && ut !== null && ag !== null
        ? '\nFrom the savings calculator: ' + fmt(mk) + ' marketing and ' + fmt(ut) + ' utility messages a month, ' + ag + (ag === 1 ? ' agent' : ' agents') + (q.get('r') === 'IN' ? ' (India).' : ' (Global).') + '\n'
        : '');
  }
  // Founding Lifetime is a custom deal: start the message for the visitor
  if (plan === 'lifetime' && msg && !msg.value) {
    msg.value = 'Hi, I’d like to request Founding Lifetime Access for our Zoho CRM workspace.\n\nCompany:\nZoho CRM edition:\nNumber of Zoho CRM users:\n';
  }

  // Submissions go to the Google Apps Script web app. It does not return CORS headers, so the
  // request is sent "no-cors": the response is opaque, and a resolved fetch means it was delivered.
  var APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby93G7udy4EDmtRfGKuNWSk-CBEnEqQb5YOSJbX9GLayPNKchkK9daFGUgiku96357B/exec";
  var MAILTO = 'info@orvantolabs.in';

  function showError(text) {
    status.textContent = '';
    status.appendChild(document.createTextNode(text + ' You can also email us at '));
    var a = document.createElement('a');
    a.className = 'text-link';
    a.href = 'mailto:' + MAILTO + '?subject=' + encodeURIComponent('Vanto Connect enquiry') + '&body=' + encodeURIComponent((msg && msg.value) || '');
    a.textContent = MAILTO;
    status.appendChild(a);
    status.appendChild(document.createTextNode('.'));
    status.className = 'form-status err';
  }
  function val(name) { var el = form.elements[name]; return el ? String(el.value || '').trim() : ''; }
  // "Company:" line from the pre-filled message, if the visitor filled it in
  function companyFromMessage(text) { var m = /^Company:[ \t]*(.+)$/m.exec(text || ''); return m ? m[1].trim() : ''; }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    status.className = 'form-status';
    status.textContent = '';
    if (!form.checkValidity()) {
      var firstInvalid = form.querySelector(':invalid');
      status.textContent = 'Please fill in your name, a valid email address and your message.';
      status.className = 'form-status err';
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    function done() { form.style.display = 'none'; success.style.display = 'block'; success.focus(); }
    if (val('_gotcha')) { done(); return; } // bot honeypot: pretend success, send nothing

    var number = val('whatsapp');
    var payload = {
      name: val('name'),
      email: val('email'),
      phone: number ? (val('country_code') + ' ' + number).trim() : '',
      company: companyFromMessage(val('message')),
      industry: val('industry'),
      plan: val('service'),
      message: val('message'),
      page: window.location.pathname + window.location.search,
      submittedAt: new Date().toISOString()
    };
    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      done();
    } catch (err) {
      showError('We couldn’t send your message — please check your connection and try again.');
      btn.disabled = false; btn.innerHTML = btnHTML;
    }
  });
})();
