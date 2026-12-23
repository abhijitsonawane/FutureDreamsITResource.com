/* ==========================================================================
   Future Dreams IT Resource — core behaviour
   Smooth scroll · header · navigation · cursor · enquiry form (WhatsApp)
   Exposes a small namespace: window.FD
   ========================================================================== */
(function () {
  'use strict';

  var FD = (window.FD = window.FD || {});
  var root = document.documentElement;

  FD.WA_NUMBER = '919689827518';            // +91 96898 27518
  FD.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  FD.fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  FD.$ = function (s, r) { return (r || document).querySelector(s); };
  FD.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  FD.clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  FD.hasGSAP = !!(window.gsap && window.ScrollTrigger);
  if (FD.hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scrolling (Lenis) ---------- */
  FD.lenis = null;
  if (!FD.reduced && window.Lenis) {
    try {
      FD.lenis = new Lenis({
        duration: 1.15,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true
      });
      if (FD.hasGSAP) {
        FD.lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function (t) { FD.lenis.raf(t * 1000); });
        gsap.ticker.lagSmoothing(0);
        var mq = document.querySelector('.marquee'), sk = 0;
        if (mq) FD.lenis.on('scroll', function (e) { var v = Math.max(-40, Math.min(40, e.velocity || 0)); sk += (v - sk) * 0.2; mq.style.transform = 'skewX(' + (-sk * 0.25).toFixed(2) + 'deg)'; });
      } else {
        (function raf(t) { FD.lenis.raf(t); requestAnimationFrame(raf); })(0);
      }
    } catch (e) { FD.lenis = null; }
  }

  FD.lockScroll = function (lock) {
    document.body.classList.toggle('is-locked', lock);
    if (FD.lenis) { lock ? FD.lenis.stop() : FD.lenis.start(); }
  };

  FD.scrollTo = function (target, opts) {
    opts = opts || {};
    var offset = typeof opts.offset === 'number' ? opts.offset : -((parseInt(getComputedStyle(root).getPropertyValue('--header-h'), 10) || 76) - 4);
    if (FD.lenis) {
      FD.lenis.scrollTo(target, { offset: offset, duration: opts.immediate ? 0 : 1.4, immediate: !!opts.immediate });
    } else {
      var y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.pageYOffset + offset;
      window.scrollTo({ top: y, behavior: opts.immediate || FD.reduced ? 'auto' : 'smooth' });
    }
  };

  /* ---------- Header: scrolled / hide-on-scroll ---------- */
  var header = FD.$('#header');
  var burger = FD.$('#burger');
  var menu = FD.$('#mobileMenu');
  var lastY = 0;
  var darkSecs = FD.$$('.section--dark, .marquee');
  function onScroll() {
    var y = window.pageYOffset;
    header.classList.toggle('is-scrolled', y > 24);
    var menuOpen = menu.classList.contains('is-open');
    if (y > 700 && y > lastY + 6 && !menuOpen && Date.now() > (FD.keepHeader || 0)) header.classList.add('is-hidden');
    else if (y < lastY - 6 || y < 700) header.classList.remove('is-hidden');
    lastY = y;
    var onDark = darkSecs.some(function (s) { var r = s.getBoundingClientRect(); return r.top <= 38 && r.bottom >= 38; });
    header.classList.toggle('on-dark', onDark);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var bar = FD.$('#progressBar');
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? FD.clamp(y / max, 0, 1) : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    FD.lockScroll(open);
    if (open) header.classList.remove('is-hidden');
    FD.$$('a', menu).forEach(function (a) { a.tabIndex = open ? 0 : -1; });
  }
  setMenu(false);
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100 && menu.classList.contains('is-open')) setMenu(false); });

  /* ---------- In-page anchors ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href.length < 2 || href.indexOf('#project/') === 0) return;
    var id = href.slice(1);
    var target = id === 'top' ? null : document.getElementById(id);
    if (id !== 'top' && !target) return;
    e.preventDefault();
    FD.keepHeader = Date.now() + 2600;
    header.classList.remove('is-hidden');
    if (menu.classList.contains('is-open')) setMenu(false);
    if (a.dataset.service) FD.prefill(a.dataset.service);
    // wait a tick so the scroll lock from the menu is released before scrolling
    setTimeout(function () { FD.scrollTo(id === 'top' ? 0 : target); }, menu.classList.contains('is-open') ? 60 : 0);
    if (history.replaceState) history.replaceState(null, '', href === '#top' ? location.pathname + location.search : href);
  });

  /* ---------- Active nav link ---------- */
  var navLinks = FD.$$('[data-nav]');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        // "featured" belongs to "work" in the nav
        var key = id === 'featured' ? 'work' : id === 'founder' ? 'about' : id === 'story' || id === 'ai' || id === 'problems' ? 'services' : id === 'reviews' ? 'why' : id === 'faq' ? 'process' : id === 'location' ? 'contact' : id;
        navLinks.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + key); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['about', 'founder', 'services', 'work', 'featured', 'stack', 'why', 'process', 'contact', 'story', 'ai', 'problems', 'reviews', 'faq', 'location'].forEach(function (id) {
      var el = document.getElementById(id); if (el) secIO.observe(el);
    });
    var heroIO = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) navLinks.forEach(function (l) { l.classList.remove('is-active'); });
    }, { rootMargin: '-40% 0px -40% 0px' });
    heroIO.observe(FD.$('#top'));
  }

  /* ---------- Custom cursor (desktop, fine pointers only) ----------
     The dot tracks the pointer with no delay; the ring eases after it with
     frame-rate-independent smoothing. Both move with GPU transforms only. */
  (function cursor() {
    var el = FD.$('#cursor');
    if (!el || !FD.fine || FD.reduced) { if (el) el.remove(); return; }
    var dot = FD.$('.cursor__dot', el), ring = FD.$('.cursor__ring', el), label = FD.$('#cursorLabel');
    var x = -100, y = -100, rx = -100, ry = -100, shown = false, last = performance.now();
    root.classList.add('has-cursor');
    function place() { dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; rx = x; ry = y; el.classList.add('is-on'); }
      place();                                   // dot: instant, no rAF wait
    }, { passive: true });
    document.addEventListener('mouseleave', function () { el.classList.remove('is-on'); shown = false; });
    document.addEventListener('mouseenter', function () { el.classList.add('is-on'); });
    document.addEventListener('pointerover', function (e) {
      var t = e.target, lab = t.closest && t.closest('[data-cursor]');
      var link = t.closest && t.closest('a,button,label,select,input,textarea,[data-tilt]');
      el.classList.toggle('is-label', !!lab);
      el.classList.toggle('is-link', !!link && !lab);
      label.textContent = lab ? lab.getAttribute('data-cursor') : '';
    }, { passive: true });
    document.addEventListener('pointerdown', function () { el.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { el.classList.remove('is-down'); });
    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var k = 1 - Math.exp(-dt * 16);            // same feel at 60 / 120 / 144 Hz
      rx += (x - rx) * k; ry += (y - ry) * k;
      ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0)';
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })();

  /* ---------- Enquiry form → WhatsApp ---------- */
  var form = FD.$('#enquiryForm');
  var fService = FD.$('#f-service'), fMsg = FD.$('#f-msg');

  FD.prefill = function (service, message) {
    if (service) {
      var match = Array.prototype.find.call(fService.options, function (o) { return o.text.replace(/\s+/g, ' ').trim() === service.replace(/\s+/g, ' ').trim(); });
      if (match) fService.value = match.value || match.text;
    }
    if (message && (!fMsg.value.trim() || fMsg.dataset.auto === '1')) { fMsg.value = message; fMsg.dataset.auto = '1'; }
  };
  fMsg.addEventListener('input', function () { fMsg.dataset.auto = '0'; });

  FD.openEnquiry = function (service, message) {
    FD.prefill(service, message);
    FD.scrollTo(document.getElementById('contact'), { offset: 0 });
  };

  function setErr(id, msg) {
    var small = FD.$('#err-' + id), input = FD.$('[name="' + id + '"]', form);
    small.textContent = msg || '';
    input.closest('.field').classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) input.setAttribute('aria-describedby', 'err-' + id); else input.removeAttribute('aria-describedby');
    return !msg;
  }

  var rules = {
    name: function (v) { return v.length < 2 ? 'Please enter your name.' : ''; },
    email: function (v) { return v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'Please enter a valid email address.' : ''; },
    phone: function (v) { var n = v.replace(/\D/g, '').length; return n < 7 || n > 15 || !/^[+\d\s()\-]+$/.test(v) ? 'Please enter a valid phone number.' : ''; },
    message: function (v) { return v.length < 10 ? 'Please tell us a little about your project (at least 10 characters).' : ''; }
  };
  function validate(only) {
    var d = new FormData(form);
    var names = only ? [only] : Object.keys(rules);
    return names.map(function (n) { return setErr(n, rules[n]((d.get(n) || '').trim())); }).every(Boolean);
  }

  FD.buildWhatsAppUrl = function (data) {
    var lines = [
      'Hello Future Dreams IT Resource,',
      '',
      'I would like to discuss a project.',
      '',
      '*Name:* ' + data.name,
      '*Phone:* ' + data.phone
    ];
    if (data.email) lines.push('*Email:* ' + data.email);
    lines.push('*Service:* ' + (data.service || 'Not specified'));
    lines.push('', '*Project details:*', data.message, '', '— Sent from the Future Dreams website enquiry form');
    return 'https://wa.me/' + FD.WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
  };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var note = FD.$('#formNote');
    note.classList.remove('is-ok');
    if (!validate()) {
      var bad = FD.$('.has-error input, .has-error textarea', form);
      if (bad) bad.focus();
      note.textContent = 'Please check the highlighted fields.';
      return;
    }
    var d = new FormData(form);
    var url = FD.buildWhatsAppUrl({
      name: d.get('name').trim(), email: (d.get('email') || '').trim(), phone: d.get('phone').trim(),
      service: d.get('service'), message: d.get('message').trim()
    });
    var a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    document.body.appendChild(a); a.click(); a.remove();
    note.classList.add('is-ok');
    note.innerHTML = 'Opening WhatsApp… If nothing happened, <a href="' + url + '" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">tap here to continue</a>.';
    FD.lastWhatsAppUrl = url;
  });
  form.addEventListener('input', function (e) {
    var n = e.target.name; if (n && rules[n] && e.target.closest('.has-error')) validate(n);
  });

  /* ---------- Footer year ---------- */
  var yr = FD.$('#year'); if (yr) yr.textContent = new Date().getFullYear();
})();
