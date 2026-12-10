/* =====================================================
 * Sereniva — Spa & Wellness HTML Template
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
            el.textContent = Math.floor(p * target).toString();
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

  /* ---------- Contact form (front-end demo) ---------- */
  var contactForm = document.querySelector('#contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = contactForm.querySelector('.form-status');
      if (status) {
        status.textContent = 'Thank you! Your message has been sent successfully.';
        status.style.color = '#7A8A6E';
      }
      contactForm.reset();
    });
  }

  /* ---------- Booking form (front-end demo) ---------- */
  var bookingForm = document.querySelector('#bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = bookingForm.querySelector('.form-status');
      if (status) {
        status.textContent = 'Your appointment request has been received. We will contact you to confirm.';
        status.style.color = '#7A8A6E';
      }
      bookingForm.reset();
    });
  }

})();
