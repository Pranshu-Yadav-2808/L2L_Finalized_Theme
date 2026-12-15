/* Student dashboard UI. BACKEND: replace the sample data below with the logged-in student's real enrollments, classes and lessons. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var C = {
    'skin-cosmetology': ['Skin Cosmetology Courses', 'images/l2l/course-skin.webp'],
    'advanced-skin-treatment': ['Advanced Skin Treatment Training', 'images/l2l/course-advanced.webp'],
    'professional-facial': ['Professional Facial Training', 'images/l2l/course-facial.webp'],
    'skin-analysis': ['Skin Analysis Training', 'images/l2l/service-skin.webp'],
    'skincare-science': ['Skincare Science', 'images/l2l/service-facial.webp'],
    'specialised-beauty': ['Specialised Beauty Treatments', 'images/l2l/service-spa.webp']
  };
  var q = new URLSearchParams(location.search).get('enrolled'), st = {};
  try { st = JSON.parse(sessionStorage.getItem('l2l_student') || '{}'); } catch (e) { }
  var name = st.name || 'Student';
  $('dName').textContent = name; $('dName2').textContent = name.split(' ')[0]; $('dAvatar').textContent = name.charAt(0).toUpperCase();

  // SAMPLE DATA – a course the student just enrolled in (?enrolled=slug) starts at 0%
  var enr = C[q] ? [{ s: q, p: 0 }] : [{ s: 'skin-cosmetology', p: 40 }, { s: 'professional-facial', p: 15 }];
  if (C[q]) { var w = $('dWelcome'); w.textContent = 'You are now enrolled in ' + C[q][0] + '. Your classes will appear below.'; w.hidden = false; }

  var live = [], rec = [];
  enr.forEach(function (e) {
    live.push({ c: C[e.s][0], t: 'Class 1 – Orientation', w: 'Mon, 15 Dec · 11:00 AM' }, { c: C[e.s][0], t: 'Class 2 – Theory Session', w: 'Wed, 17 Dec · 11:00 AM' });
    rec.push({ c: C[e.s][0], t: 'Lesson 1 – Orientation', d: '24 min' }, { c: C[e.s][0], t: 'Lesson 2 – Theory Basics', d: '38 min' });
  });
  var avg = enr.length ? Math.round(enr.reduce(function (a, e) { return a + e.p; }, 0) / enr.length) : 0;

  // ---- helpers
  var empty = function (msg) { return '<div class="dash-empty"><i class="bi bi-inbox"></i><p>' + msg + '</p><a class="btn btn-primary" href="courses.html">Browse Courses</a></div>'; };
  var badge = function (t, k) { return '<span class="dash-badge dash-badge-' + k + '">' + t + '</span>'; };
  var btn = function (l, k) { return '<a class="btn btn-' + (k || 'outline') + ' btn-sm" href="#" data-stub>' + l + '</a>'; };
  function row(icon, t, subs, act) {
    return '<div class="dash-row"><i class="bi ' + icon + '"></i><div><strong>' + t + '</strong>' + subs.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="dash-act">' + (act || '') + '</div></div>';
  }
  function list(id, arr, fn, msg) { $(id).innerHTML = arr.length ? arr.map(fn).join('') : empty(msg); }
  function card(e) {
    return '<div class="col-12 col-md-6 col-xl-4"><article class="dash-course"><img src="' + C[e.s][1] + '" alt="" width="900" height="507" loading="lazy"><div class="dash-course-body"><h3>' + C[e.s][0] + '</h3><div class="progress" role="progressbar" aria-valuenow="' + e.p + '" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="width:' + e.p + '%"></div></div><small>' + e.p + '% complete</small><button type="button" class="btn btn-primary btn-sm w-100" data-tab="live">View Classes</button></div></article></div>';
  }
  var liveRow = function (x) { return row('bi-camera-video-fill', x.t, [x.c, '<i class="bi bi-clock"></i> ' + x.w], btn('Join Class', 'primary')); };

  // ---- SAMPLE DATA (BACKEND: replace with real assignments, quizzes, materials and announcements)
  var asg = [], qz = [], mat = [];
  enr.forEach(function (e) {
    var n = C[e.s][0];
    asg.push({ t: 'Assignment 1 – Practical Worksheet', c: n, d: 'Due Fri, 19 Dec', s: 0 }, { t: 'Assignment 2 – Case Study', c: n, d: 'Due Fri, 26 Dec', s: 1 });
    qz.push({ t: 'Quiz 1 – Fundamentals', c: n, m: '10 questions', s: 0 }, { t: 'Quiz 2 – Theory Check', c: n, m: '15 questions', s: 1 });
    mat.push({ t: 'Course Handbook', c: n, m: 'PDF' }, { t: 'Practical Notes', c: n, m: 'PDF' });
  });
  var ann = [['Welcome to L2L Academy', 'Your student dashboard is ready. Explore your courses and class schedule.', '14 Dec'], ['Class schedule updated', 'Please check Live Classes for the latest timings.', '12 Dec'], ['Assignment reminder', 'Submit your assignments before the due date.', '10 Dec']];

  // ---- render
  $('dStats').innerHTML = [['bi-journal-bookmark', enr.length, 'Enrolled Courses'], ['bi-camera-video', live.length, 'Upcoming Classes'], ['bi-graph-up', avg + '%', 'Average Progress']].map(function (x) {
    return '<div class="col-12 col-sm-4"><div class="dash-stat"><i class="bi ' + x[0] + '"></i><div><strong>' + x[1] + '</strong><span>' + x[2] + '</span></div></div></div>';
  }).join('');
  var none = '<div class="col-12">' + empty('You have not enrolled in any course yet.') + '</div>';
  $('dCont').innerHTML = enr.length ? enr.slice(0, 3).map(card).join('') : none;
  $('dCourses').innerHTML = enr.length ? enr.map(card).join('') : none;
  $('dNext').innerHTML = live.length ? live.slice(0, 3).map(liveRow).join('') : empty('No upcoming classes yet.');
  list('dLive', live, liveRow, 'No upcoming classes yet.');
  list('dRec', rec
    , function (x) {
      return row('bi-play-circle-fill', x.t, [x.c + ' · ' + x.d], btn('Watch'));
    }, 'No recorded lessons yet.');
  list('dProg', enr, function (e) {
    var done = Math.round(e.p / 10);
    return '<div class="dash-row"><i class="bi bi-graph-up-arrow"></i><div><strong>' + C[e.s][0] + '</strong><div class="progress" role="progressbar" aria-valuenow="' + e.p + '" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="width:' + e.p + '%"></div></div><span>' + done + ' of 10 lessons completed · ' + e.p + '%</span></div><div class="dash-act"><button type="button" class="btn btn-primary btn-sm" data-tab="live">Continue</button></div></div>';
  }, 'You have not enrolled in any course yet.');
  list('dAsg', asg,
    function (x) {
      return row('bi-clipboard-check-fill', x.t, [x.c, '<i class="bi bi-calendar-event"></i> ' + x.d], x.s ? badge('Submitted', 'sage') + btn('View') : badge('Pending', 'gold') + btn('Upload', 'primary'));
    }, 'No assignments yet.');
  list('dQuiz', qz, function (x) {
    return row('bi-patch-question-fill', x.t, [x.c, x.m], x.s ? badge('Score 8/10', 'sage') + btn('Review') : badge('Not attempted', 'gold') + btn('Start Quiz', 'primary'));
  }, 'No quizzes yet.');
  list('dCert', enr, function (e) {
    return e.p >= 100 ? row('bi-award-fill', C[e.s][0], ['Course completed'], badge('Earned', 'sage') + btn('Download', 'primary'))
      : row('bi-lock-fill', C[e.s][0] + ' – Certificate', ['Unlocks when you complete the course · ' + e.p + '% done'], badge('Locked', 'gray'));
  }, 'Enroll in a course to earn a certificate.');
  list('dMat', mat, function (x) {
    return row('bi-file-earmark-pdf-fill', x.t, [x.c + ' · ' + x.m], btn('Download'));
  }, 'No study material yet.');
  list('dAnn', ann, function (x) {
    return row('bi-megaphone-fill', x[0], [x[1], '<i class="bi bi-calendar-event"></i> ' + x[2]]);
  }, 'No announcements.');

  // ---- navigation
  function tab(n) {
    if (!document.querySelector('[data-panel="' + n + '"]')) { n = 'dashboard'; }
    document.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== n; });
    document.querySelectorAll('.dash-nav [data-tab]').forEach(function (b) {
      b.classList.toggle('active',
        b.getAttribute('data-tab') === n);
    });
    if (history.replaceState) { history.replaceState(null, '', location.pathname + location.search + (n === 'dashboard' ? '' : '#' + n)); }
  }
  function closeNav() { $('dashNav').classList.remove('open'); $('navOverlay').classList.remove('show'); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab]');
    if (t) { tab(t.getAttribute('data-tab')); closeNav(); window.scrollTo(0, 0); }
    if (e.target.closest('[data-stub]')) { e.preventDefault(); } // BACKEND: set the real class / video / file / upload link here
  });
  $('navToggle').addEventListener('click', function () { $('dashNav').classList.add('open'); $('navOverlay').classList.add('show'); });
  $('navOverlay').addEventListener('click', closeNav);

  function pe(id, t) { var i = $(id), fb = i.closest('.mb-3').querySelector('.invalid-feedback'); i.classList.toggle('is-invalid', !!t); fb.textContent = t; fb.style.display = t ? 'block' : 'none'; }

  // Profile (menu + My Profile form) – BACKEND: load from / save to the logged-in student's record
  var photo = '';
  function refresh() {
    var n = st.name || 'Student', ch = n.charAt(0).toUpperCase();
    $('dName').textContent = n; $('dpName').textContent = n; $('dName2').textContent = n.split(' ')[0];
    $('dpEmail').textContent = st.email || 'Email not available';
    ['dAvatar', 'dAvatar2', 'pfAvatar'].forEach(function (id) {
      var el = $(id); el.style.backgroundImage = photo ? 'url("' + photo + '")' : ''; el.textContent = photo ? '' : ch;
    });
  }
  $('pf-name').value = st.name || ''; $('pf-email').value = st.email || ''; $('pf-mobile').value = st.mobile || ''; $('pf-address').value = st.address || '';
  refresh();
  function pfMsg(t, type) { var m = $('pfMsg'); m.className = 'alert alert-' + type; m.textContent = t; m.hidden = false; }
  $('pfPhoto').addEventListener('change', function () {
    var f = this.files[0]; if (!f) { return; }
    if (!/^image\/(png|jpe?g|webp)$/.test(f.type) || f.size > 2 * 1024 * 1024) { pfMsg('Please choose a JPG, PNG or WebP image up to 2 MB.', 'danger'); this.value = ''; return; }
    var r = new FileReader(); // BACKEND: upload the file and save its URL; this only previews it
    r.onload = function () { photo = r.result; refresh(); $('pfMsg').hidden = true; };
    r.readAsDataURL(f);
  });
  $('pfForm').addEventListener('input', function (e) { if (e.target.id) { pe(e.target.id, ''); } });
  $('pfForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = $('pf-name').value.trim(), m = $('pf-mobile').value.trim().replace(/[\s-]/g, '');
    var e1 = n.length >= 2 ? '' : 'Please enter your full name.', e2 = /^(?:\+?91|0)?[6-9]\d{9}$/.test(m) ? '' : 'Please enter a valid 10-digit mobile number.';
    pe('pf-name', e1); pe('pf-mobile', e2);
    if (e1 || e2) { return; }
    st.name = n; st.mobile = m; st.address = $('pf-address').value.trim();
    try { sessionStorage.setItem('l2l_student', JSON.stringify(st)); } catch (x) { }
    // BACKEND: send name, mobile, address (and photo) to the server and show its response here.
    refresh(); pfMsg('Your profile has been updated.', 'success');
  });

  // Change password
  var pf = $('pwForm'), pids = ['pw-current', 'pw-new', 'pw-confirm'];
  document.querySelectorAll('#pwModal [data-toggle-pass]').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = b.parentNode.querySelector('input'), v = i.type === 'password'; i.type = v ? 'text' : 'password';
      b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', v ? 'Hide password' : 'Show password'); b.firstElementChild.className = 'bi ' + (v ? 'bi-eye' : 'bi-eye-slash');
    });
  });
  pf.addEventListener('input', function (e) { if (e.target.id) { pe(e.target.id, ''); } });
  pf.addEventListener('submit', function (e) {
    e.preventDefault();
    var cur = $('pw-current').value, nw = $('pw-new').value, cf = $('pw-confirm').value, bad = false;
    var errs = [cur ? '' : 'Please enter your current password.',
    !(nw.length >= 8 && /[A-Za-z]/.test(nw) && /\d/.test(nw)) ? 'Use at least 8 characters with a letter and a number.' : (nw === cur ? 'New password must be different from the current one.' : ''),
    cf && cf === nw ? '' : 'Passwords do not match.'];
    errs.forEach(function (t, n) { pe(pids[n], t); if (t) { bad = true; } });
    if (bad) { return; }
    // BACKEND: send current + new password; show the server's message (e.g. wrong current password) here.
    var m = $('pwMsg'); m.textContent = 'Your password has been changed successfully.'; m.hidden = false; pf.reset();
  });
  $('pwModal').addEventListener('hidden.bs.modal', function () {
    pf.reset(); $('pwMsg').hidden = true;
    pids.forEach(function (id) { pe(id, ''); var i = $(id); i.type = 'password'; i.parentNode.querySelector('i').className = 'bi bi-eye-slash'; });
  });

  var h = location.hash.slice(1); if (h) { tab(h); }
})();
