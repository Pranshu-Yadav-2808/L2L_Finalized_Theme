/* L2L customer login / registration. All authentication is done by the PHP backend in /api. */
(function () {
  'use strict';
  var card = document.getElementById('authCard');
  if (!card) { return; }
  var views = card.querySelectorAll('[data-view]'), msg = document.getElementById('authMsg');
  var loginForm = document.getElementById('loginForm'), regForm = document.getElementById('registerForm');
  var csrf = '', params = new URLSearchParams(location.search), next = params.get('next') || '';
  if (!/^[a-z0-9-]+\.html$/i.test(next)) { next = 'index.html'; }

  function notice(text, type) {
    msg.hidden = !text; msg.className = 'alert alert-' + (type || 'danger');
    msg.textContent = text || '';
    if (text) { msg.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }
  function show(name, focus) {
    views.forEach(function (v) { v.hidden = v.getAttribute('data-view') !== name; });
    notice('');
    card.querySelectorAll('[data-rule]').forEach(function (i) { setErr(i, ''); });
    if (name !== 'account' && history.replaceState) { history.replaceState(null, '', location.pathname + location.search + (name === 'register' ? '#register' : '')); }
    var f = focus && card.querySelector('[data-view="' + name + '"] input'); if (f) { f.focus(); }
  }
  function setErr(input, text) {
    var fb = input.closest('.mb-3').querySelector('.invalid-feedback');
    input.classList.toggle('is-invalid', !!text); fb.textContent = text; fb.style.display = text ? 'block' : 'none';
  }
  function check(inp, form) {
    var v = inp.type === 'password' ? inp.value : inp.value.trim();
    switch (inp.getAttribute('data-rule')) {
      case 'name': return v.length >= 2 && v.length <= 80 ? '' : 'Please enter your full name.';
      case 'email': return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address.';
      case 'mobile': return /^(?:\+?91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Please enter a valid 10-digit mobile number.';
      case 'password': return v ? '' : 'Please enter your password.';
      case 'newpass': return v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v) ? '' : 'Use at least 8 characters with a letter and a number.';
      case 'confirm': return v && v === form.querySelector('[data-rule="newpass"]').value ? '' : 'Passwords do not match.';
    }
    return '';
  }
  function validate(form) {
    var first = null;
    form.querySelectorAll('[data-rule]').forEach(function (i) {
      var e = check(i, form); setErr(i, e);
      if (e && !first) { first = i; }
    });
    if (first) { first.focus(); }
    return !first;
  }
  function busy(form, on) {
    var b = form.querySelector('button[type="submit"]'), l = b.querySelector('.btn-label');
    if (!l.getAttribute('data-label')) { l.setAttribute('data-label', l.textContent); }
    b.disabled = on; l.textContent = on ? 'Please wait…' : l.getAttribute('data-label');
  }
  function api(url, data) {
    var o = { credentials: 'same-origin' };
    if (data) { o.method = 'POST'; o.headers = { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }; o.body = JSON.stringify(data); }
    return fetch(url, o).then(function (r) { return r.json().then(function (j) { j.status = r.status; if (j.csrf) { csrf = j.csrf; } return j; }); });
  }
  function fail(form, r) {
    busy(form, false);
    var map = { name: 'rg-name', email: form === loginForm ? 'lg-email' : 'rg-email', mobile: 'rg-mobile', password: 'rg-pass', confirm: 'rg-confirm' };
    Object.keys(r.errors || {}).forEach(function (k) { var el = document.getElementById(map[k]); if (el) { setErr(el, r.errors[k]); } });
    notice(r.message || 'Something went wrong. Please try again.');
  }
  function netFail(form) { return function () { busy(form, false); notice('We could not reach the server. Please check your connection and try again.'); }; }

  // Switch between forms
  card.querySelectorAll('[data-show]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); show(a.getAttribute('data-show'), true); });
  });
  // Show / hide password
  card.querySelectorAll('[data-toggle-pass]').forEach(function (btn) {
    btn.addEventListener('click',
      function () {
        var inp = btn.parentNode.querySelector('input'), vis = inp.type === 'password';
        inp.type = vis ? 'text' : 'password';
        btn.setAttribute('aria-pressed', vis); btn.setAttribute('aria-label', vis ? 'Hide password' : 'Show password');
        btn.firstElementChild.className = 'bi ' + (vis ? 'bi-eye' : 'bi-eye-slash');
      });
  });
  card.querySelectorAll('[data-rule]').forEach(function (i) {
    i.addEventListener('input',
      function () { if (i.classList.contains('is-invalid')) { setErr(i, ''); } });
  });

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(loginForm)) { return; }
    busy(loginForm, true); notice('');
    api('api/login.php', { email: document.getElementById('lg-email').value.trim(), password: document.getElementById('lg-pass').value, remember: document.getElementById('lg-remember').checked })
      .then(function (r) {
        if (!r.ok) {
          return fail(loginForm, r);
        }
        notice(r.message, 'success');
        setTimeout(function () { location.href = next; }, 1200);
      }).catch(netFail(loginForm));
  });

  regForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(regForm)) { return; }
    busy(regForm, true); notice('');
    var v = function (id) { return document.getElementById(id).value; };
    api('api/register.php', { name: v('rg-name').trim(), email: v('rg-email').trim(), mobile: v('rg-mobile').trim(), password: v('rg-pass'), confirm: v('rg-confirm') })
      .then(function (r) {
        if (!r.ok) { return fail(regForm, r); }
        var em = v('rg-email').trim(); regForm.reset(); busy(regForm, false);
        show('login', false); document.getElementById('lg-email').value = em; document.getElementById('lg-pass').focus();
        notice(r.message, 'success');
      }).catch(netFail(regForm));
  });

  document.getElementById('logoutBtn').addEventListener('click', function () {
    api('api/logout.php', {}).then(function () { return api('api/session.php'); })
      .then(function () { show('login'); notice('You have been signed out.', 'success'); })
      .catch(function () { notice('Could not sign out. Please try again.'); });
  });

  // Start on the requested form, then ask the backend whether the customer is already signed in
  show(location.hash === '#register' ? 'register' : 'login');
  api('api/session.php').then(function (r) {
    if (!r.ok) { throw new Error(); }
    if (r.customer) {
      document.getElementById('acctName').textContent = r.customer.name;
      document.getElementById('acctEmail').textContent = r.customer.email;
      show('account');
    }
  }).catch(function () { notice('The login service is not available right now. Please try again later or contact us on WhatsApp.'); });
})();
