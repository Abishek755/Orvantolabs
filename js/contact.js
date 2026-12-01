/* Contact form: preselects the plan from ?plan= (letters only, matched
   against known <option data-plan>s) and submits to Formspree via fetch. */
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

  function showError(msg) {
    status.textContent = msg;
    status.className = 'form-status err';
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    status.className = 'form-status';
    if (!form.checkValidity()) {
      var firstInvalid = form.querySelector(':invalid');
      showError('Please fill in your name, a valid email address and your message.');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      var res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } });
      if (res.ok) {
        form.style.display = 'none';
        success.style.display = 'block';
        success.focus();
      } else {
        showError('Something went wrong sending your message. Please try again or email info@orvantolabs.in.');
        btn.disabled = false; btn.innerHTML = btnHTML;
      }
    } catch (err) {
      showError('Network error. Please try again or email info@orvantolabs.in.');
      btn.disabled = false; btn.innerHTML = btnHTML;
    }
  });
})();
