/* ============================================================
   AURELIA HAIR & BEAUTY STUDIO — interactions
   ============================================================ */
(function () {
  'use strict';

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var PHONE = '+919372957503';
  var PHONE_DISPLAY = '+91 93729 57503';

  /* ---------- Preloader ---------- */
  window.addEventListener('load', function () {
    var pre = $('#preloader');
    if (pre) {
      setTimeout(function () { pre.classList.add('is-done'); }, 350);
    }
  });
  // Safety net: never trap the page behind the preloader
  setTimeout(function () {
    var pre = $('#preloader');
    if (pre) pre.classList.add('is-done');
  }, 3000);

  /* ---------- Header + progress ---------- */
  var header = $('#siteHeader');
  var progress = $('#progressBar');
  var fab = $('.fab');

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-stuck', y > 40);
    if (fab) fab.classList.toggle('is-visible', y > 600);

    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  var navToggle = $('#navToggle');
  var nav = $('#primaryNav');

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('is-locked');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('is-locked', open);
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Counters ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1500;
    var start = null;

    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals) + suffix;
    }
    requestAnimationFrame(step);
  }

  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          animateCount(e.target);
          cio.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Service tabs ---------- */
  var tabs = $$('.tab');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var id = tab.getAttribute('data-tab');
      tabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      $$('.tab-panel').forEach(function (p) {
        var show = p.id === 'panel-' + id;
        p.classList.toggle('is-active', show);
        if (show) p.removeAttribute('hidden');
        else p.setAttribute('hidden', '');
      });
    });
  });

  /* ---------- Reviews carousel ---------- */
  var track = $('#reviewTrack');
  var dotsWrap = $('#reviewDots');
  var revPrev = $('#revPrev');
  var revNext = $('#revNext');
  var revIndex = 0;

  function perView() {
    if (window.innerWidth <= 680) return 1;
    if (window.innerWidth <= 1080) return 2;
    return 3;
  }

  function maxIndex() {
    if (!track) return 0;
    var cards = $$('.review-card', track);
    return Math.max(0, cards.length - perView());
  }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (var i = 0; i <= maxIndex(); i++) {
      var b = document.createElement('button');
      b.className = 'rdot' + (i === revIndex ? ' is-active' : '');
      b.setAttribute('aria-label', 'Go to review ' + (i + 1));
      b.setAttribute('data-i', i);
      b.addEventListener('click', function () {
        revIndex = parseInt(this.getAttribute('data-i'), 10);
        updateReviews();
      });
      dotsWrap.appendChild(b);
    }
  }

  function updateReviews() {
    if (!track) return;
    var cards = $$('.review-card', track);
    if (!cards.length) return;
    var cardW = cards[0].getBoundingClientRect().width;
    var gap = parseFloat(getComputedStyle(track).gap) || 20;
    revIndex = Math.max(0, Math.min(revIndex, maxIndex()));
    track.style.transform = 'translateX(' + (-(cardW + gap) * revIndex) + 'px)';
    $$('.rdot', dotsWrap).forEach(function (d, i) {
      d.classList.toggle('is-active', i === revIndex);
    });
  }

  if (track) {
    buildDots();
    updateReviews();

    if (revPrev) revPrev.addEventListener('click', function () {
      revIndex = revIndex <= 0 ? maxIndex() : revIndex - 1;
      updateReviews();
    });
    if (revNext) revNext.addEventListener('click', function () {
      revIndex = revIndex >= maxIndex() ? 0 : revIndex + 1;
      updateReviews();
    });

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        buildDots();
        updateReviews();
      }, 150);
    });

    // Touch swipe
    var sx = 0, sy = 0, swiping = false;
    track.addEventListener('touchstart', function (e) {
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiping = true;
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (!swiping) return;
      swiping = false;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) revIndex = revIndex >= maxIndex() ? 0 : revIndex + 1;
      else revIndex = revIndex <= 0 ? maxIndex() : revIndex - 1;
      updateReviews();
    }, { passive: true });
  }

  /* ---------- Opening hours ---------- */
  var HOURS = {
    0: { open: 10 * 60, close: 20 * 60, label: '10:00 AM – 8:00 PM' },
    1: { open: 9 * 60, close: 21 * 60 + 30, label: '9:00 AM – 9:30 PM' },
    2: { open: 9 * 60, close: 21 * 60 + 30, label: '9:00 AM – 9:30 PM' },
    3: { open: 9 * 60, close: 21 * 60 + 30, label: '9:00 AM – 9:30 PM' },
    4: { open: 9 * 60, close: 21 * 60 + 30, label: '9:00 AM – 9:30 PM' },
    5: { open: 9 * 60, close: 21 * 60 + 30, label: '9:00 AM – 9:30 PM' },
    6: { open: 9 * 60, close: 21 * 60 + 30, label: '9:00 AM – 9:30 PM' }
  };

  function fmt(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    var ap = h >= 12 ? 'PM' : 'AM';
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ':' + (m < 10 ? '0' + m : m) + ' ' + ap;
  }

  function updateHours() {
    // Use the visitor's local clock; the studio is in IST.
    var now = new Date();
    var day = now.getDay();
    var mins = now.getHours() * 60 + now.getMinutes();

    $$('.hours-row').forEach(function (row) {
      row.classList.toggle('is-today', parseInt(row.getAttribute('data-day'), 10) === day);
    });

    var status = $('#openStatus');
    if (!status) return;

    var today = HOURS[day];
    var isOpen = mins >= today.open && mins < today.close;

    if (isOpen) {
      status.textContent = 'Open now — until ' + fmt(today.close);
      status.classList.remove('is-closed');
    } else if (mins < today.open) {
      status.textContent = 'Closed — opens today at ' + fmt(today.open);
      status.classList.add('is-closed');
    } else {
      var next = HOURS[(day + 1) % 7];
      status.textContent = 'Closed — opens tomorrow at ' + fmt(next.open);
      status.classList.add('is-closed');
    }
  }
  updateHours();
  setInterval(updateHours, 60000);

  /* ---------- Modal helpers ---------- */
  var lastFocus = null;

  function openModal(el) {
    if (!el) return;
    lastFocus = document.activeElement;
    el.removeAttribute('hidden');
    document.body.classList.add('is-locked');
    var focusable = el.querySelector('input, select, textarea, button:not(.modal-close)');
    if (focusable) setTimeout(function () { focusable.focus(); }, 120);
  }

  function closeModal(el) {
    if (!el) return;
    el.setAttribute('hidden', '');
    if (!$$('.modal:not([hidden])').length) document.body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- Booking modal ---------- */
  var bookingModal = $('#bookingModal');
  var bookingForm = $('#bookingForm');
  var formWrap = $('#bookingFormWrap');
  var successWrap = $('#bookingSuccess');
  var summary = $('#bookingSummary');
  var waSend = $('#waSend');

  $$('[data-open-booking]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (formWrap) formWrap.removeAttribute('hidden');
      if (successWrap) successWrap.setAttribute('hidden', '');
      openModal(bookingModal);
    });
  });

  $$('[data-close-modal]').forEach(function (el) {
    el.addEventListener('click', function () { closeModal(bookingModal); });
  });

  // Date min = today
  var dateInput = $('#bkDate');
  if (dateInput) {
    var t = new Date();
    var iso = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    dateInput.min = iso;
  }

  function setError(id, msg) {
    var input = document.getElementById(id);
    if (!input) return;
    var field = input.closest('.field');
    var err = field ? field.querySelector('.err') : null;
    if (field) field.classList.toggle('has-error', !!msg);
    if (err) err.textContent = msg || '';
  }

  function validate() {
    var ok = true;
    var name = $('#bkName');
    var phone = $('#bkPhone');
    var service = $('#bkService');
    var date = $('#bkDate');
    var time = $('#bkTime');

    if (!name.value.trim() || name.value.trim().length < 2) {
      setError('bkName', 'Please enter your name.'); ok = false;
    } else setError('bkName', '');

    var digits = phone.value.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('bkPhone', 'Enter a valid 10-digit mobile number.'); ok = false;
    } else setError('bkPhone', '');

    if (!service.value) { setError('bkService', 'Please choose a service.'); ok = false; }
    else setError('bkService', '');

    if (!date.value) { setError('bkDate', 'Pick a date.'); ok = false; }
    else setError('bkDate', '');

    if (!time.value) { setError('bkTime', 'Pick a time.'); ok = false; }
    else setError('bkTime', '');

    return ok;
  }

  if (bookingForm) {
    // Clear error as the user types
    $$('input, select, textarea', bookingForm).forEach(function (el) {
      el.addEventListener('input', function () { setError(el.id, ''); });
      el.addEventListener('change', function () { setError(el.id, ''); });
    });

    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        var firstErr = bookingForm.querySelector('.has-error input, .has-error select');
        if (firstErr) firstErr.focus();
        return;
      }

      var data = {
        name: $('#bkName').value.trim(),
        phone: $('#bkPhone').value.trim(),
        service: $('#bkService').value,
        date: $('#bkDate').value,
        time: $('#bkTime').value,
        notes: $('#bkNotes').value.trim()
      };

      var prettyDate = data.date;
      try {
        prettyDate = new Date(data.date + 'T00:00:00').toLocaleDateString('en-IN', {
          weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
        });
      } catch (err) { /* keep raw */ }

      if (summary) {
        summary.innerHTML =
          '<div><span>Name</span><span>' + esc(data.name) + '</span></div>' +
          '<div><span>Phone</span><span>' + esc(data.phone) + '</span></div>' +
          '<div><span>Service</span><span>' + esc(data.service) + '</span></div>' +
          '<div><span>When</span><span>' + esc(prettyDate) + ' · ' + esc(data.time) + '</span></div>' +
          (data.notes ? '<div><span>Notes</span><span>' + esc(data.notes) + '</span></div>' : '');
      }

      var msg =
        'Hi Aurelia! I\'d like to book an appointment.\n\n' +
        'Name: ' + data.name + '\n' +
        'Phone: ' + data.phone + '\n' +
        'Service: ' + data.service + '\n' +
        'Date: ' + prettyDate + '\n' +
        'Time: ' + data.time +
        (data.notes ? '\nNotes: ' + data.notes : '');

      if (waSend) {
        waSend.href = 'https://wa.me/' + PHONE.replace('+', '') + '?text=' + encodeURIComponent(msg);
      }

      if (formWrap) formWrap.setAttribute('hidden', '');
      if (successWrap) successWrap.removeAttribute('hidden');
      var dlg = bookingModal ? bookingModal.querySelector('.modal-dialog') : null;
      if (dlg) dlg.scrollTop = 0;
    });
  }

  var editBtn = $('#editBooking');
  if (editBtn) {
    editBtn.addEventListener('click', function () {
      if (successWrap) successWrap.setAttribute('hidden', '');
      if (formWrap) formWrap.removeAttribute('hidden');
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Welcome offer ---------- */
  var offerModal = $('#offerModal');
  var OFFER_KEY = 'aurelia_offer_seen';

  function showOffer() {
    if (!offerModal) return;
    var seen = false;
    try { seen = sessionStorage.getItem(OFFER_KEY) === '1'; } catch (e) { seen = false; }
    if (seen) return;
    try { sessionStorage.setItem(OFFER_KEY, '1'); } catch (e) { /* ignore */ }
    openModal(offerModal);
  }

  // Show once, a little after the page settles
  setTimeout(showOffer, 6000);

  $$('[data-close-offer]').forEach(function (el) {
    el.addEventListener('click', function () { closeModal(offerModal); });
  });

  var copyBtn = $('#copyCode');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var code = $('#offerCode').textContent.trim();
      var done = function () {
        copyBtn.textContent = 'Copied';
        toast('Code ' + code + ' copied');
        setTimeout(function () { copyBtn.textContent = 'Copy'; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(function () { fallbackCopy(code, done); });
      } else {
        fallbackCopy(code, done);
      }
    });
  }

  function fallbackCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); cb(); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  /* ---------- Lightbox ---------- */
  var lightbox = $('#lightbox');
  var lbImg = $('#lbImg');
  var lbCap = $('#lbCap');
  var items = $$('.g-item');
  var lbIndex = 0;

  function showLb(i) {
    if (!items.length) return;
    lbIndex = (i + items.length) % items.length;
    var el = items[lbIndex];
    var src = el.getAttribute('data-lightbox');
    var cap = el.getAttribute('data-caption') || '';
    if (lbImg) { lbImg.src = src; lbImg.alt = cap; }
    if (lbCap) lbCap.textContent = cap;
  }

  items.forEach(function (el, i) {
    el.addEventListener('click', function () {
      showLb(i);
      if (lightbox) {
        lightbox.removeAttribute('hidden');
        document.body.classList.add('is-locked');
      }
    });
  });

  function closeLb() {
    if (!lightbox) return;
    lightbox.setAttribute('hidden', '');
    if (!$$('.modal:not([hidden])').length) document.body.classList.remove('is-locked');
  }

  var lbClose = $('#lbClose');
  var lbPrev = $('#lbPrev');
  var lbNext = $('#lbNext');
  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lbPrev) lbPrev.addEventListener('click', function () { showLb(lbIndex - 1); });
  if (lbNext) lbNext.addEventListener('click', function () { showLb(lbIndex + 1); });
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLb();
    });
  }

  /* ---------- Keyboard ---------- */
  document.addEventListener('keydown', function (e) {
    var lbOpen = lightbox && !lightbox.hasAttribute('hidden');
    if (e.key === 'Escape') {
      if (lbOpen) closeLb();
      if (bookingModal && !bookingModal.hasAttribute('hidden')) closeModal(bookingModal);
      if (offerModal && !offerModal.hasAttribute('hidden')) closeModal(offerModal);
      closeNav();
    }
    if (lbOpen) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); showLb(lbIndex - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); showLb(lbIndex + 1); }
    }
  });

  /* ---------- Toast ---------- */
  var toastEl = $('#toast');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2600);
  }

  /* ---------- Year ---------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Smooth anchor offset ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top: top, behavior: 'smooth' });
      closeNav();
    });
  });

})();
