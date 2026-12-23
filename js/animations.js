/* ==========================================================================
   Future Dreams IT Resource — animation layer (GSAP + ScrollTrigger)
   Preloader · hero intro · split text · scroll reveals · parallax · 3D tilt ·
   magnetic buttons · spotlight · technology ring · process timeline
   Everything degrades to a static, fully visible page without GSAP or when
   the visitor prefers reduced motion.
   ========================================================================== */
(function () {
  'use strict';

  var FD = (window.FD = window.FD || {});
  var $ = FD.$, $$ = FD.$$;
  var pre = $('#preloader');
  var introFired = false;
  function fireIntro() { if (introFired) return; introFired = true; window.dispatchEvent(new Event('fd:intro')); document.documentElement.classList.add('is-ready'); }

  /* ----- Static fallback: no GSAP or reduced motion ----- */
  var animate = FD.hasGSAP && !FD.reduced;

  /* ====================================================================
     Technology ring (works with or without GSAP; static when reduced)
     ==================================================================== */
  function initRing() {
    var stageEl = $('#ringStage'), ring = $('#ring');
    if (!stageEl || !ring) return;
    var items = $$('.tech', ring), n = items.length;
    if (FD.reduced) { stageEl.classList.add('is-static'); return; }
    var step = 360 / n, angle = 0, vel = 0, dragging = false, lastX = 0, R = 320, visible = false, raf = 0, last = 0;

    function size() {
      var w = stageEl.clientWidth;
      R = Math.max(190, Math.min(340, w * 0.4));
      items.forEach(function (el, i) { el.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + R + 'px)'; });
    }
    function paint() {
      ring.style.transform = 'rotateX(-9deg) rotateY(' + (-angle).toFixed(2) + 'deg)';
      for (var i = 0; i < n; i++) {
        var a = ((i * step - angle) * Math.PI) / 180;
        var z = Math.cos(a);
        items[i].style.opacity = Math.pow(FD.clamp((z + 0.25) / 1.25, 0, 1), 1.2).toFixed(3);
      }
    }
    function tick(now) {
      raf = 0; if (!visible) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      if (!dragging) { angle += dt * 9 + vel; vel *= 0.94; if (Math.abs(vel) < 0.002) vel = 0; }
      paint(); raf = requestAnimationFrame(tick);
    }
    function kick() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    stageEl.addEventListener('pointerdown', function (e) { dragging = true; lastX = e.clientX; vel = 0; stageEl.classList.add('is-drag'); stageEl.setPointerCapture && stageEl.setPointerCapture(e.pointerId); });
    stageEl.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX; lastX = e.clientX;
      angle -= dx * 0.32; vel = -dx * 0.05;
    });
    function end() { dragging = false; stageEl.classList.remove('is-drag'); }
    stageEl.addEventListener('pointerup', end); stageEl.addEventListener('pointercancel', end); stageEl.addEventListener('pointerleave', end);
    window.addEventListener('resize', function () { size(); paint(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }, { rootMargin: '100px' }).observe(stageEl);
    } else { visible = true; }
    size(); paint(); kick();
  }

  initRing();

  /* ====================================================================
     Preloader (always cleaned up, even if something below fails)
     ==================================================================== */
  function removePreloader() { if (pre && pre.parentNode) pre.parentNode.removeChild(pre); }
  if (!animate) {
    removePreloader();
    fireIntro();
    // Without GSAP we still initialise the lightweight interactions below
  }

  /* Anything below needs GSAP */
  if (!animate) {
    // Static interactions that don't need GSAP
    $$('[data-spot]').forEach(spot);
    return;
  }

  function spot(el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  try {
    /* ---------- Initial states (hidden under the preloader) ---------- */
    gsap.set('[data-hero-line] > span', { yPercent: 115 });
    gsap.set('[data-hero-item]', { opacity: 0, y: 30 });
    gsap.set('.glass', { opacity: 0, scale: 0.8 });
    gsap.set('.header', { opacity: 0 });
    gsap.set('.scroll-cue', { opacity: 0 });

    /* ---------- Preloader sequence ---------- */
    var bar = $('#preloaderBar'), count = $('#preloaderCount');
    var state = { v: 0 }, minDone = false, loaded = document.readyState === 'complete';
    function render() { var v = Math.round(state.v); count.textContent = v; bar.style.transform = 'scaleX(' + (state.v / 100) + ')'; }
    gsap.to(state, { v: 88, duration: 1.7, ease: 'power2.out', onUpdate: render });
    setTimeout(function () { minDone = true; tryFinish(); }, 1500);
    if (!loaded) window.addEventListener('load', function () { loaded = true; tryFinish(); });
    setTimeout(function () { loaded = true; tryFinish(); }, 6000);       // never wait forever
    var finishing = false;
    function tryFinish() {
      if (finishing || !minDone || !loaded) return;
      finishing = true;
      gsap.timeline({ onComplete: removePreloader })
        .to(state, { v: 100, duration: 0.35, ease: 'power1.out', onUpdate: render })
        .to('.preloader__inner', { y: -30, opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.1')
        .to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'power4.inOut' }, '-=0.2')
        .add(heroIntro, '-=0.55');
    }

    function heroIntro() {
      fireIntro();
      gsap.timeline({ defaults: { ease: 'power4.out' } })
        .to('[data-hero-line] > span', { yPercent: 0, duration: 1.4, stagger: 0.13 }, 0)
        .to('[data-hero-item]', { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, clearProps: 'transform' }, 0.25)
        .to('.glass', { opacity: 1, scale: 1, duration: 1.4, stagger: 0.18, ease: 'elastic.out(1,.7)' }, 0.7)
        .to('.header', { opacity: 1, duration: 0.9, clearProps: 'opacity' }, 0.3)
        .to('.scroll-cue', { opacity: 1, duration: 1 }, 1.2);
      ScrollTrigger.refresh();
    }

    /* ---------- Split text headings ---------- */
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            var wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = p; w.appendChild(wi); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    }
    $$('[data-split]').forEach(function (el) {
      el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
      walk(el);
      var words = $$('.wi', el);
      gsap.set(words, { yPercent: 118 });
      ScrollTrigger.create({
        trigger: el, start: 'top 88%', once: true,
        onEnter: function () { gsap.to(words, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.045 }); }
      });
    });

    /* ---------- Statement: words light up with scroll ---------- */
    $$('[data-words]').forEach(function (el) {
      var txt = el.textContent.trim().split(/\s+/); el.setAttribute('aria-label', txt.join(' '));
      el.innerHTML = txt.map(function (w) { return '<span class="sw" aria-hidden="true">' + w + '</span>'; }).join(' ');
      gsap.fromTo($$('.sw', el), { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 55%', scrub: 0.6 } });
    });

    /* ---------- Map card tilt is handled by [data-tilt] ---------- */

    /* ---------- Scroll reveals ---------- */
    var reveals = $$('[data-reveal]');
    reveals.forEach(function (el) {
      var d = el.dataset.reveal || 'up', from = { opacity: 0 };
      if (d === 'up' || d === '') from.y = 46;
      if (d === 'left') from.x = -60;
      if (d === 'right') from.x = 60;
      if (d === 'scale') from.scale = 0.92;
      gsap.set(el, from);
    });
    ScrollTrigger.batch(reveals, {
      start: 'top 91%', once: true, interval: 0.1, batchMax: 6,
      onEnter: function (batch) { gsap.to(batch, { opacity: 1, x: 0, y: 0, scale: 1, duration: 1.1, ease: 'power3.out', stagger: 0.09, overwrite: true, clearProps: 'transform' }); }
    });

    /* ---------- Portfolio card reveal (image wipe) ---------- */
    $$('.p-card').forEach(function (card) {
      var media = $('.p-card__media', card), img = $('img', media), cap = $('.p-card__caption', card), done = false;
      gsap.set(media, { clipPath: 'inset(0 0 100% 0 round 22px)' });
      gsap.set(img, { scale: 1.3 });
      gsap.set(cap, { opacity: 0, y: 22 });
      card._reveal = function (immediate) {
        if (done) return; done = true;
        if (immediate) { gsap.set(media, { clearProps: 'clipPath' }); gsap.set(img, { clearProps: 'transform' }); gsap.set(cap, { opacity: 1, y: 0, clearProps: 'transform' }); return; }
        gsap.to(media, { clipPath: 'inset(0 0 0% 0 round 22px)', duration: 1.3, ease: 'power4.inOut', clearProps: 'clipPath' });
        gsap.to(img, { scale: 1, duration: 1.8, ease: 'power3.out', clearProps: 'transform' });
        gsap.to(cap, { opacity: 1, y: 0, duration: 0.9, delay: 0.55, ease: 'power3.out', clearProps: 'transform' });
      };
      ScrollTrigger.create({ trigger: card, start: 'top 90%', once: true, onEnter: function () { card._reveal(); } });
    });
    // After a filter change, make sure any visible card is already revealed
    $$('#filters .chip').forEach(function (b) {
      b.addEventListener('click', function () { setTimeout(function () { $$('.p-card:not(.is-hidden)').forEach(function (c) { c._reveal && c._reveal(true); }); }, 0); });
    });

    /* ---------- Parallax & scroll transformations ---------- */
    gsap.to('.hero__content', { y: -90, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 35%', scrub: true } });
    gsap.to('.hero__float', { y: -160, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.blob--1', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.blob--2', { yPercent: -25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.work__aurora', { yPercent: 25, ease: 'none', scrollTrigger: { trigger: '.work', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.orbit', { rotation: 40, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.float-orb.o-a', { y: 40 }, { y: -80, ease: 'none', scrollTrigger: { trigger: '.stack', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.float-orb.o-c', { y: 60 }, { y: -120, ease: 'none', scrollTrigger: { trigger: '.stack', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* ---------- Hero: mouse parallax for glass elements ---------- */
    if (FD.fine) {
      var glass = $$('.glass').map(function (g) {
        return { d: parseFloat(g.dataset.depth) || 20, x: gsap.quickTo(g, 'x', { duration: 1.1, ease: 'power3' }), y: gsap.quickTo(g, 'y', { duration: 1.1, ease: 'power3' }) };
      });
      window.addEventListener('pointermove', function (e) {
        if (window.pageYOffset > window.innerHeight) return;
        var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
        glass.forEach(function (g) { g.x(-nx * g.d * 2); g.y(-ny * g.d * 2); });
      }, { passive: true });
    }

    /* ---------- 3D tilt ---------- */
    FD.initTilt = function (rootEl) {
      if (!FD.fine) return;
      $$('[data-tilt]', rootEl || document).forEach(function (el) {
        if (el._tilt) return; el._tilt = true;
        var max = parseFloat(el.dataset.tiltMax) || 9;
        gsap.set(el, { transformPerspective: 1000, transformOrigin: 'center center' });
        var rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
        var ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
        var z = gsap.quickTo(el, 'z', { duration: 0.6, ease: 'power3' });
        el.addEventListener('pointermove', function (e) {
          if (e.pointerType === 'touch') return;
          var r = el.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
          ry((nx - 0.5) * 2 * max); rx(-(ny - 0.5) * 2 * max); z(el.classList.contains('p-card__link') ? 34 : 18);
          el.style.setProperty('--mx', (nx * 100).toFixed(1) + '%'); el.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
        });
        el.addEventListener('pointerleave', function () { rx(0); ry(0); z(0); });
      });
    };
    FD.initTilt(document);

    /* ---------- Magnetic buttons ---------- */
    if (FD.fine) {
      $$('[data-magnetic]').forEach(function (el) {
        var x = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1,.45)' }), y = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1,.45)' });
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          x((e.clientX - (r.left + r.width / 2)) * 0.32); y((e.clientY - (r.top + r.height / 2)) * 0.42);
        });
        el.addEventListener('pointerleave', function () { x(0); y(0); });
      });
    }

    /* ---------- Spotlight cards ---------- */
    $$('[data-spot]').forEach(spot);

    /* ---------- Process timeline ---------- */
    (function () {
      var track = $('#track'); if (!track) return;
      var steps = $$('.step', track), dots = $$('.step__dot', track), fr = [];
      function measure() {
        var horizontal = window.innerWidth > 860, tr = track.getBoundingClientRect();
        fr = dots.map(function (d) {
          var r = d.getBoundingClientRect();
          return horizontal ? (r.left + r.width / 2 - tr.left) / tr.width : (r.top + r.height / 2 - tr.top) / tr.height;
        });
      }
      ScrollTrigger.create({
        trigger: track, start: 'top 72%', end: 'bottom 62%', scrub: true,
        onRefresh: measure,
        onUpdate: function (self) {
          track.style.setProperty('--p', self.progress.toFixed(4));
          steps.forEach(function (s, i) { s.classList.toggle('is-active', self.progress >= (fr[i] || 0) - 0.015); });
        }
      });
    })();

    /* ---------- Refresh once everything has settled ---------- */
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  } catch (err) {
    // If anything fails, show the page rather than leave it hidden
    if (window.console) console.error('[animations]', err);
    gsap.set('[data-hero-line] > span,[data-hero-item],.glass,.header,.scroll-cue,[data-reveal],.wi,.p-card__media,.p-card__media img,.p-card__caption', { clearProps: 'all' });
    removePreloader(); fireIntro();
  }
})();
