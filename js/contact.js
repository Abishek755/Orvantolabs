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
  // Founding Lifetime is a custom deal: start the message for the visitor
  var msg = document.getElementById('f-msg');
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
