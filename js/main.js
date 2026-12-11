/* =====================================================
 * L2L Salon, Spa & Institute (based on the Sereniva theme)
 * Main JavaScript
 * ===================================================== */
(function () {
  'use strict';

  /* ---------- Preloader ---------- */
  window.addEventListener('load', function () {
    var preloader = document.querySelector('.preloader');
    if (preloader) {
      setTimeout(function () { preloader.classList.add('is-loaded'); }, 300);
    }
  });

  /* ---------- Sticky header ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 60) header.classList.add('is-sticky');
      else header.classList.remove('is-sticky');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile menu ---------- */
  var menuToggle = document.querySelector('.menu-toggle');
  var mobileMenu = document.querySelector('.mobile-menu');
  var mobileOverlay = document.querySelector('.mobile-menu-overlay');
  var mobileClose = document.querySelector('.mobile-menu-close');

  function openMenu() {
    if (mobileMenu) mobileMenu.classList.add('is-open');
    if (mobileOverlay) mobileOverlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    if (mobileMenu) mobileMenu.classList.remove('is-open');
    if (mobileOverlay) mobileOverlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if (menuToggle) menuToggle.addEventListener('click', openMenu);
  if (mobileClose) mobileClose.addEventListener('click', closeMenu);
  if (mobileOverlay) mobileOverlay.addEventListener('click', closeMenu);

  // Mobile submenu accordion
  document.querySelectorAll('.mobile-nav .submenu-toggle').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      btn.parentElement.classList.toggle('is-expanded');
    });
  });

  /* ---------- Hero slider (Swiper) ---------- */
  if (typeof Swiper !== 'undefined') {
    var heroEl = document.querySelector('.hero-slider .swiper');
    if (heroEl) {
      var current = document.querySelector('.hero-pagination .current');
      var total = document.querySelector('.hero-pagination .total');
      var slides = heroEl.querySelectorAll('.swiper-slide').length;
      if (total) total.textContent = ('0' + slides).slice(-2);

      new Swiper(heroEl, {
        loop: true,
        speed: 1100,
        autoplay: { delay: 6000, disableOnInteraction: false },
        effect: 'fade',
        fadeEffect: { crossFade: true },
        navigation: {
          nextEl: '.hero-next',
          prevEl: '.hero-prev'
        },
        on: {
          slideChange: function (sw) {
            if (current) current.textContent = ('0' + (sw.realIndex + 1)).slice(-2);
          }
        }
      });
    }

    // Generic carousels
    document.querySelectorAll('.testimonial-slider').forEach(function (el) {
      new Swiper(el, {
        loop: true,
        speed: 700,
        autoplay: { delay: 7000 },
        slidesPerView: 1,
        pagination: { el: el.querySelector('.swiper-pagination'), clickable: true }
      });
    });

    document.querySelectorAll('.team-slider').forEach(function (el) {
      new Swiper(el, {
        loop: true,
        spaceBetween: 30,
        slidesPerView: 1,
        autoplay: { delay: 4000 },
        breakpoints: {
          576: { slidesPerView: 2 },
          992: { slidesPerView: 3 },
          1200: { slidesPerView: 4 }
        },
        navigation: {
          nextEl: el.parentElement.querySelector('.slider-next'),
          prevEl: el.parentElement.querySelector('.slider-prev')
        }
      });
    });

    document.querySelectorAll('.brand-slider').forEach(function (el) {
      new Swiper(el, {
        loop: true,
        slidesPerView: 2,
        spaceBetween: 30,
        autoplay: { delay: 3000 },
        breakpoints: {
          576: { slidesPerView: 3 },
          768: { slidesPerView: 4 },
          992: { slidesPerView: 6 }
        }
      });
    });
  }

  /* ---------- AOS init ---------- */
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80
    });
  }

  /* ---------- GLightbox ---------- */
  if (typeof GLightbox !== 'undefined') {
    GLightbox({ selector: '.glightbox', loop: true });
  }

  /* ---------- Counter on scroll ---------- */
  var counters = document.querySelectorAll('[data-counter]');
  if (counters.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var target = parseInt(el.getAttribute('data-counter'), 10) || 0;
          var dur = 1600;
          var start = performance.now();
          function tick(now) {
            var p = Math.min((now - start) / dur, 1);
            el.textContent = Math.floor(p * target).toLocaleString('en-IN');
            if (p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---------- Back to top ---------- */
  var backTop = document.querySelector('.back-to-top');
  if (backTop) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 500) backTop.classList.add('is-visible');
      else backTop.classList.remove('is-visible');
    }, { passive: true });
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- L2L shop: cart (kept in the browser) + WhatsApp order request ---------- */
  var WA_NUMBER = '919054010707', CART_KEY = 'l2lCart', memCart = [];
  function getCart() {
    try { var c = JSON.parse(localStorage.getItem(CART_KEY)); if (Array.isArray(c)) { memCart = c; } } catch (e) {}
    return memCart;
  }
  function setCart(c) { memCart = c; try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} updateBadge(); }
  function cartTotal() { return getCart().reduce(function (n, i) { return n + i.qty; }, 0); }
  function updateBadge() {
    var n = cartTotal();
    document.querySelectorAll('.cart-count').forEach(function (b) { b.textContent = n; b.style.display = n ? '' : 'none'; });
    document.querySelectorAll('.cart-count-inline').forEach(function (b) { b.textContent = n ? '(' + n + ')' : ''; });
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function clampQty(v) { v = parseInt(v, 10); return isNaN(v) || v < 1 ? 1 : Math.min(v, 99); }

  document.querySelectorAll('[data-add-to-cart]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var qEl = btn.dataset.qty ? document.querySelector(btn.dataset.qty) : null, qty = clampQty(qEl ? qEl.value : 1);
      var cart = getCart().slice(), found = cart.filter(function (i) { return i.slug === btn.dataset.slug; })[0];
      if (found) { found.qty = Math.min(found.qty + qty, 99); } else { cart.push({ slug: btn.dataset.slug, name: btn.dataset.name, img: btn.dataset.img, qty: qty }); }
      setCart(cart);
      var old = btn.innerHTML; btn.innerHTML = '<i class="bi bi-check2"></i> Added'; btn.disabled = true;
      setTimeout(function () { btn.innerHTML = old; btn.disabled = false; }, 1500);
    });
  });

  var cartBody = document.getElementById('cartBody');
  function renderCart() {
    var cart = getCart();
    document.getElementById('cartEmpty').hidden = cart.length > 0;
    document.getElementById('cartFull').hidden = cart.length === 0;
    document.getElementById('cartItems').textContent = cartTotal();
    cartBody.textContent = '';
    cart.forEach(function (item) {
      var tr = el('tr'), td1 = el('td'), wrap = el('div', 'd-flex gap-3 align-items-center'), img = el('img');
      img.src = item.img; img.alt = item.name; img.style.cssText = 'width:64px;height:100px;object-fit:cover;';
      var link = el('a', '', item.name); link.href = 'product-' + item.slug + '.html'; link.style.color = 'inherit';
      wrap.appendChild(img); wrap.appendChild(link); td1.appendChild(wrap);
      var td2 = el('td'), q = el('input', 'form-control'); q.type = 'number'; q.min = 1; q.max = 99; q.value = item.qty; q.style.width = '76px'; q.setAttribute('aria-label', 'Quantity for ' + item.name);
      q.addEventListener('change', function () {
        item.qty = clampQty(q.value); q.value = item.qty; setCart(getCart().map(function (i) { return i.slug === item.slug ? item : i; }));
        document.getElementById('cartItems').textContent = cartTotal();
      });
      td2.appendChild(q);
      var td3 = el('td'), rm = el('button', 'icon-btn'); rm.type = 'button'; rm.setAttribute('aria-label', 'Remove ' + item.name); rm.innerHTML = '<i class="bi bi-x-lg"></i>';
      rm.addEventListener('click', function () { setCart(getCart().filter(function (i) { return i.slug !== item.slug; })); renderCart(); });
      td3.appendChild(rm); tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); cartBody.appendChild(tr);
    });
  }
  if (cartBody) { renderCart(); }

  var coForm = document.getElementById('checkoutForm');
  if (coForm) {
    var cart0 = getCart();
    document.getElementById('checkoutEmpty').hidden = cart0.length > 0;
    coForm.hidden = cart0.length === 0;
    var list = document.getElementById('orderItems');
    cart0.forEach(function (i) { var r = el('div', 'd-flex justify-content-between py-2'); r.appendChild(el('span', '', i.name)); r.appendChild(el('strong', '', '× ' + i.qty)); list.appendChild(r); });
    var checks = {
      'co-name': function (v) { return v.trim().length >= 2; },
      'co-phone': function (v) { return /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '')); },
      'co-email': function (v) { return v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); },
      'co-address': function (v) { return v.trim().length >= 6; },
      'co-city': function (v) { return v.trim().length >= 2; },
      'co-pin': function (v) { return /^\d{6}$/.test(v.trim()); }
    };
    Object.keys(checks).forEach(function (id) {
      var f = document.getElementById(id);
      f.addEventListener('input', function () { if (f.classList.contains('is-invalid')) { f.classList.toggle('is-invalid', !checks[id](f.value)); } });
    });
    coForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      Object.keys(checks).forEach(function (id) {
        var f = document.getElementById(id), good = checks[id](f.value); f.classList.toggle('is-invalid', !good);
        if (!good) { ok = false; first = first || f; }
      });
      if (!ok) { first.focus(); return; }
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var lines = ['Hello L2L, I would like to place an order request.', '', 'Items:'];
      getCart().forEach(function (i, n) { lines.push((n + 1) + '. ' + i.name + ' × ' + i.qty); });
      lines.push('', 'Name: ' + v('co-name'), 'Phone: ' + v('co-phone'));
      if (v('co-email')) { lines.push('Email: ' + v('co-email')); }
      lines.push('Address: ' + v('co-address') + ', ' + v('co-city') + ' - ' + v('co-pin'));
      if (v('co-notes')) { lines.push('Notes: ' + v('co-notes')); }
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      document.getElementById('orderStatus').hidden = false;
    });
  }

  /* product page: clicking the large photo opens the enlarged gallery */
  var pdMain = document.querySelector('.pd-main');
  if (pdMain) { pdMain.addEventListener('click', function () { var t = document.querySelector('.pd-thumb'); if (t) { t.click(); } }); }

  /* ---------- Contact form: opens WhatsApp / email with the message ready (no data is stored or sent by this site) ---------- */
  var ctForm = document.getElementById('contactForm');
  if (ctForm) {
    var ctRules = {
      'ct-name': function (v) { return v.trim().length >= 2; },
      'ct-phone': function (v) { return /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '')); },
      'ct-email': function (v) { return v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); },
      'ct-message': function (v) { return v.trim().length >= 5; }
    };
    Object.keys(ctRules).forEach(function (id) {
      var f = document.getElementById(id);
      f.addEventListener('input', function () { if (f.classList.contains('is-invalid')) { f.classList.toggle('is-invalid', !ctRules[id](f.value)); } });
    });
    var sendContact = function (mode) {
      var ok = true, first = null;
      Object.keys(ctRules).forEach(function (id) {
        var f = document.getElementById(id), good = ctRules[id](f.value); f.classList.toggle('is-invalid', !good);
        if (!good) { ok = false; first = first || f; }
      });
      if (!ok) { first.focus(); return; }
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var topic = document.getElementById('ct-topic').value;
      var body = ['Hello L2L,', '', 'Enquiry about: ' + topic, '', v('ct-message'), '', 'Name: ' + v('ct-name'), 'Phone: ' + v('ct-phone')];
      if (v('ct-email')) { body.push('Email: ' + v('ct-email')); }
      if (mode === 'mail') {
        window.location.href = 'mailto:L2Linstitute6@gmail.com?subject=' + encodeURIComponent('Website enquiry – ' + topic) + '&body=' + encodeURIComponent(body.join('\n'));
      } else {
        window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(body.join('\n')), '_blank', 'noopener');
      }
      document.getElementById('contactStatus').hidden = false;
    };
    ctForm.addEventListener('submit', function (e) { e.preventDefault(); sendContact('wa'); });
    ctForm.querySelector('[data-send-mail]').addEventListener('click', function () { sendContact('mail'); });
  }

  /* ---------- Admin login: UI only. No authentication is faked. ---------- */
  var adminForm = document.getElementById('adminForm');
  if (adminForm) {
    adminForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var u = document.getElementById('ad-user'), pw = document.getElementById('ad-pass');
      u.classList.toggle('is-invalid', !u.value.trim()); pw.classList.toggle('is-invalid', !pw.value);
      document.getElementById('adminNotice').hidden = !(u.value.trim() && pw.value);
    });
  }

  updateBadge();

})();
