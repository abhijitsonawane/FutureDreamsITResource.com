/* ==========================================================================
   Future Dreams IT Resource — portfolio
   Data · asymmetric grid · category filters · featured stage ·
   project detail view (deep-linkable) · full-screen lightbox
   All descriptions are written only from what the real screenshots show.
   ========================================================================== */
(function () {
  'use strict';

  var FD = (window.FD = window.FD || {});
  var $ = FD.$ || function (s, r) { return (r || document).querySelector(s); };
  var $$ = FD.$$ || function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IMG = 'assets/projects/';

  /* ------------------------------------------------------------------
     PROJECT DATA — edit here to add or change portfolio entries.
     images[].file  → files in /assets/projects as <file>-sm|md|lg.webp
     liveUrl        → optional; when set, a "Visit website" button appears
     ------------------------------------------------------------------ */
  var PROJECTS = [
    {
      slug: 'sarvodaya-hms', title: 'Sarvodaya HMS', category: 'Hospital Management System',
      cats: ['software'], accent: '#E0B73B', pos: 'left top', service: 'Hospital Management Software',
      summary: 'An Ayurvedic hospital management system with a single dashboard for the whole clinic.',
      description: 'An Ayurvedic Hospital Management System made for Sarvodaya Cardiocare Ayurveda Hospital. One dashboard brings the clinic’s day together — patients, appointments, OPD consultations, prescriptions, billing, laboratory and inventory — with role-based users and a full audit trail.',
      highlights: [
        'Dashboard summarising patients, registrations, appointments, consultations and dues',
        'Clinical modules: Patients, Appointments, OPD / Consultation and Prescription',
        'Operations modules: Billing & Payments, Laboratory and Inventory',
        'Administration: Users & Roles, Clinic Settings and Audit Logs',
        'Recent-activity feed and quick links for everyday tasks'
      ],
      tags: ['Core PHP', 'MySQL'],
      images: [{ file: 'sarvodaya-hms', h: 953, alt: 'Sarvodaya HMS dashboard showing patient, appointment and billing modules with a recent activity log', caption: 'Clinic dashboard' }]
    },
    {
      slug: 'sant-sakharam-donation', title: 'Shri Sant Sakharam Maharaj Sansthan', category: 'Donation Management Software',
      cats: ['software'], accent: '#E8591A', pos: 'left top', service: 'Custom Software Development',
      summary: 'A Marathi-first donation, patron and receipt management dashboard.',
      description: 'A Marathi-first donation and patron management system for Shri Sant Sakharam Maharaj Sansthan, Amalner. The dashboard tracks daily donations, receipts, patrons and Chaturmas giving, with quick actions to record a new donation or add a patron.',
      highlights: [
        'Marathi interface with a language toggle and a dark-mode switch',
        'Modules for patrons (यजमान), donations (देणगी), Chaturmas, receipts (पावती), index, reports and accounts',
        'Summary cards for today’s donations, receipts, total patrons and Chaturmas totals',
        'Quick actions to add a donation or patron, open receipts and the index'
      ],
      tags: [],
      images: [{ file: 'sant-sakharam-donation', h: 953, alt: 'Donation management dashboard for Shri Sant Sakharam Maharaj Sansthan with a Marathi interface and orange theme', caption: 'Donation dashboard' }]
    },
    {
      slug: 'royal-urdu-fee-collection', title: 'Royal Urdu Foundation', category: 'School Fee Collection System',
      cats: ['software', 'education'], accent: '#D9A92A', pos: 'left top', service: 'School Management Software',
      summary: 'A fee collection and receipt system with built-in backup and restore.',
      description: 'A fee collection system for Royal Urdu Foundation’s institutions in Amalner. Staff can switch institution and academic year, collect fees, see what is paid and pending at a glance, and protect their records with built-in backup and restore.',
      highlights: [
        'Dashboard of students, total fees, collection and pending fees',
        'Today, this week, this month and this year collection summaries',
        'Institution-wise summary and a recent-payments table with receipts',
        'Modules: Students, Fee Setup, Payments & Receipts, Reports, Verify Receipt and Audit Log',
        'Backup & Restore with an on-screen backup reminder and online status indicator'
      ],
      tags: ['Offline-capable web app'],
      images: [{ file: 'royal-urdu-fee', h: 929, alt: 'Royal Urdu Foundation fee collection dashboard with collection totals, institution summary and recent payments', caption: 'Fee collection dashboard' }]
    },
    {
      slug: 'navalbhau-college-of-education', title: 'Navalbhau Pratishthan’s College of Education', category: 'Educational Institution Website',
      cats: ['websites', 'education'], accent: '#C9A24B', pos: 'center top', service: 'Website Development',
      summary: 'A dignified, information-rich website for a college of education in Amalner.',
      description: 'A dignified, information-rich website for Navalbhau Pratishthan’s College of Education, Amalner. The home page opens with an announcement ticker and a full-width image slider, and the site is organised into About, Leadership, Academics, Faculty, NAAC, Infrastructure, Gallery, Downloads and Contact.',
      highlights: [
        'Announcement ticker and full-width campus image slider on the home page',
        'Clear primary navigation across nine sections',
        'Leadership page presenting the chairman’s and principal’s messages',
        'Serif-led typography in the institution’s navy-and-gold palette'
      ],
      tags: [],
      images: [
        { file: 'navalbhau-college-home', h: 953, alt: 'Navalbhau Pratishthan’s College of Education home page with announcement ticker, navigation and campus image slider', caption: 'Home page' },
        { file: 'navalbhau-college-leadership', h: 953, alt: 'Leadership section of the college website showing the chairman’s and principal’s messages', caption: 'Leadership section' }
      ]
    },
    {
      slug: 'durga-foundation', title: 'Durga Foundation', category: 'NGO Website',
      cats: ['websites'], accent: '#F26B1D', pos: 'center top', service: 'Website Development',
      summary: 'A purposeful NGO website presenting programmes, team and impact.',
      description: 'A purposeful website for Durga Foundation that communicates its mission and programmes. Sections cover About, Chairman, Our Team, Compliance, Projects, Gallery and Impact, with project cards presenting location, duration and beneficiaries, and a prominent Donate Now action.',
      highlights: [
        'Clean navigation: About, Chairman, Our Team, Compliance, Projects, Gallery and Impact',
        'Project cards with category tag, location, duration, beneficiaries and outcome',
        'Photography-led presentation of the foundation’s programmes',
        'A persistent Donate Now call to action'
      ],
      tags: [],
      images: [{ file: 'durga-foundation', h: 953, alt: 'Durga Foundation website showing project cards for education, inclusivity and women’s livelihood programmes', caption: 'Projects section' }]
    },
    {
      slug: 'madhus-beauty-parlour-salon', title: 'Madhus Beauty Parlour & Salon', category: 'Business Website',
      cats: ['websites'], accent: '#E0267B', pos: 'left center', service: 'Website Development',
      summary: 'A vibrant, booking-focused website for a beauty parlour and salon.',
      description: 'A vibrant, conversion-focused website for Madhus Beauty Parlour & Salon, Amalner. It presents the salon’s story and services — bridal makeup, skincare and hair styling — alongside packages, offers, a gallery and videos, with a promotional ticker, a Book Now action and a floating WhatsApp button.',
      highlights: [
        'Promotional ticker and colourful navigation: Home, Services, Offers, Packages, Gallery, Videos and Contact',
        'Editorial About section with a full-height portrait and serif display headings',
        'Book Now and View Packages calls to action',
        'Floating WhatsApp and enquiry buttons'
      ],
      tags: [],
      images: [{ file: 'madhus-beauty-parlour', h: 953, alt: 'Madhus Beauty Parlour and Salon website about section with bridal portrait and booking buttons', caption: 'About section' }]
    },
    {
      slug: 'sayardevi-bohra-central-school', title: 'Sayardevi Bohra Central School', category: 'School Website',
      cats: ['websites', 'education'], accent: '#D9B44A', pos: 'center top', service: 'Website Development',
      summary: 'A modern school website with a cinematic campus hero and admissions focus.',
      description: 'A modern school website for Sayardevi Bohra Central School, Mangrul, Amalner. A cinematic campus hero leads into admissions, programmes and campus life, supported by a news ticker, quick access to important dates and board results, and clear Apply and Campus Tour actions.',
      highlights: [
        'Top bar with important dates, board results and contact details',
        'Mega-style navigation: Our School, Admissions, Academics, Campus, Activities, Gallery and Contact',
        'Full-width aerial campus hero with Enquire, Explore Programs and Book Campus Tour buttons',
        'Scrolling news ticker for announcements and events'
      ],
      tags: [],
      images: [{ file: 'sayardevi-bohra-school', h: 953, alt: 'Sayardevi Bohra Central School website hero with aerial campus photo, navigation and admissions buttons', caption: 'Home page hero' }]
    },
    {
      slug: 'shree-studio', title: 'Shree Studio', category: 'Photography Website',
      cats: ['websites'], accent: '#C8A98A', pos: 'center top', service: 'Website Development',
      summary: 'A minimal, gallery-first website for a photography studio.',
      description: 'An editorial, gallery-first website for Shree Studio. Large portrait photography is presented in a clean, minimal layout — Wedding, Pre-Wedding and Maternity collections — with a simple menu and a floating chat button for enquiries.',
      highlights: [
        'Tall, three-column collection gallery: Wedding, Pre-Wedding and Maternity',
        'Light, editorial layout with refined serif typography',
        'Minimal menu and a floating chat button for quick enquiries'
      ],
      tags: [],
      images: [{ file: 'shree-studio', h: 953, alt: 'Shree Studio photography website showing Wedding, Pre-Wedding and Maternity collections', caption: 'Collections gallery' }]
    },
    {
      slug: 'uttarakhand-education-society', title: 'Uttarakhand Education Society', category: 'Education Website',
      cats: ['websites', 'education'], accent: '#E3BE5E', pos: 'center top', service: 'Website Development',
      summary: 'A warm, trustworthy website for an education society and its schools.',
      description: 'A warm, trustworthy website for Uttarakhand Education Society. A full-screen image slider with clear admission calls to action opens the site, followed by About, Our Schools, Gallery, Events and Contact pages, with floating WhatsApp and call buttons.',
      highlights: [
        'Full-screen hero slider with Apply for Admission and Discover More buttons',
        'Navigation for About, Our Schools, Gallery, Events and Contact',
        'Admission Enquiry button in the header',
        'Floating WhatsApp, call and chat shortcuts'
      ],
      tags: [],
      images: [{ file: 'uttarakhand-education-society', h: 953, alt: 'Uttarakhand Education Society website hero slider with admission buttons and floating contact shortcuts', caption: 'Home page hero' }]
    },
    {
      slug: 'labourswala', title: 'Labourswala', category: 'Digital Workforce Platform',
      cats: ['platforms'], accent: '#FF7A1A', pos: 'left center', service: 'Custom Software Development',
      summary: 'A bold, dark-themed platform website for hiring and workforce services.',
      description: 'A bold, dark-themed platform website for Labourswala, a workforce platform connecting workers, contractors and businesses. Navigation covers About, How It Works, Industries, Labour Laws, Projects, Investors and Contact, with Hire Labour Now and WhatsApp calls to action.',
      highlights: [
        'Dark, high-contrast hero with serif headline and layered project cards',
        'Navigation: About, How It Works, Industries, Labour Laws, Projects, Investors and Contact',
        'Hire Labour Now and For Investors buttons, plus WhatsApp access',
        'Announcement bar and floating WhatsApp button'
      ],
      tags: [],
      images: [{ file: 'labourswala', h: 953, alt: 'Labourswala workforce platform website with dark hero, navigation and Hire Labour Now button', caption: 'Home page hero' }]
    },
    {
      slug: 'copy2bot', title: 'Copy2Bot', category: 'Trading Platform Website',
      cats: ['websites', 'platforms'], accent: '#FF6B2B', pos: 'left top', service: 'Website Development',
      summary: 'A high-contrast trading platform website with a live-style market ticker.',
      description: 'A high-contrast, dark website for the Copy2Bot trading platform. It presents copy trading, an AI trading robot, global markets, brokers and an affiliate programme, with a scrolling market ticker and strong Get Started and Join Now actions.',
      highlights: [
        'Navigation: Home, Copy Trading, Global Market, AI Robot, Brokers, Affiliate and Help / Support',
        'Scrolling market ticker across currencies, commodities and indices',
        'Bold orange calls to action on a dark interface',
        'Floating WhatsApp and assistant shortcuts'
      ],
      tags: [],
      images: [{ file: 'copy2bot', h: 953, alt: 'Copy2Bot trading platform website with market ticker, call-to-action banner and AI robot visual', caption: 'Home page' }]
    }
  ];
  FD.projects = PROJECTS;

  var PATTERN = [7, 5, 5, 7, 4, 4, 4];
  var OFFSET = [1, 2, 5];                         // cards nudged down for the staggered look          // asymmetric 12-column rhythm
  function srcset(f) { return IMG + f + '-sm.webp 720w, ' + IMG + f + '-md.webp 1280w, ' + IMG + f + '-lg.webp 1905w'; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function indexOf(slug) { for (var i = 0; i < PROJECTS.length; i++) if (PROJECTS[i].slug === slug) return i; return -1; }

  /* ---------- Grid ---------- */
  var grid = $('#projectGrid');
  grid.innerHTML = PROJECTS.map(function (p, i) {
    var im = p.images[0];
    return '<article class="p-card" data-slug="' + p.slug + '" data-cats="' + p.cats.join(' ') + '" style="--accent:' + p.accent + ';--pos:' + p.pos + '" data-reveal-card>' +
      '<a class="p-card__link" href="#project/' + p.slug + '" data-tilt data-tilt-max="6" data-cursor="View" aria-label="' + esc(p.title) + ' — ' + esc(p.category) + '. Open project details">' +
        '<div class="p-card__media">' +
          '<img src="' + IMG + im.file + '-md.webp" srcset="' + srcset(im.file) + '" sizes="(min-width:1100px) 58vw, 100vw" width="1905" height="' + im.h + '" alt="' + esc(im.alt) + '" loading="lazy" decoding="async">' +
          '<span class="p-card__glow"></span>' +
          '<span class="p-card__num">' + pad(i + 1) + '</span>' +
          '<span class="p-card__reveal"><p>' + esc(p.summary) + '</p><span class="p-card__cta"><svg><use href="#i-arrow-ur"/></svg></span></span>' +
        '</div>' +
        '<div class="p-card__caption"><h3>' + esc(p.title) + '</h3><span class="p-card__cat">' + esc(p.category) + '</span></div>' +
      '</a></article>';
  }).join('');
  var cards = $$('.p-card', grid);
  $('#countAll').textContent = PROJECTS.length;

  var filterBtns = $$('#filters .chip');
  var status = $('#filterStatus');
  function applyFilter(f, animate) {
    var vis = [];
    cards.forEach(function (c) {
      var show = f === 'all' || c.dataset.cats.split(' ').indexOf(f) > -1;
      c.classList.toggle('is-hidden', !show);
      if (show) vis.push(c);
    });
    vis.forEach(function (c, i) {
      c.classList.remove('s7', 's5', 's4', 'off');
      c.classList.add('s' + PATTERN[i % PATTERN.length]);
      if (OFFSET.indexOf(i % PATTERN.length) > -1) c.classList.add('off');
    });
    filterBtns.forEach(function (b) {
      var on = b.dataset.filter === f;
      b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on));
    });
    status.textContent = 'Showing ' + vis.length + (vis.length === 1 ? ' project' : ' projects') + (f === 'all' ? '' : ' in ' + $('#filters .is-active').textContent.trim());
    if (animate && FD.hasGSAP && !FD.reduced) {
      gsap.fromTo(vis, { opacity: 0, y: 36, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out', stagger: 0.07, overwrite: true, clearProps: 'transform' });
    }
    if (FD.hasGSAP) setTimeout(function () { ScrollTrigger.refresh(); }, 60);
  }
  filterBtns.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.dataset.filter, true); }); });
  applyFilter('all', false);

  /* ---------- Featured stage ---------- */
  var featured = $('#featured'), stage = $('#stage'), scene = $('#stageScene'), device = $('#stageDevice');
  var sImg = $('#stageImg'), sTab = $('#stageTab'), sCat = $('#stageCat'), sTitle = $('#stageTitle'), sDesc = $('#stageDesc');
  var rail = $('#rail'), fIndex = 0, autoTimer = null, paused = false, inView = false;
  var DUR = 7000;

  rail.innerHTML = PROJECTS.map(function (p, i) {
    return '<button class="rail__item" role="tab" aria-selected="false" aria-controls="stagePanel" data-i="' + i + '" style="--accent:' + p.accent + '" tabindex="-1">' +
      '<img src="' + IMG + p.images[0].file + '-sm.webp" width="720" height="360" alt="" loading="lazy" decoding="async"><span>' + esc(p.title) + '</span></button>';
  }).join('');
  var railItems = $$('.rail__item', rail);
  rail.style.setProperty('--dur', DUR + 'ms');

  function fillFeatured(i) {
    var p = PROJECTS[i], im = p.images[0];
    sImg.src = IMG + im.file + '-md.webp'; sImg.srcset = srcset(im.file);
    sImg.sizes = '(min-width:1100px) 56vw, 100vw'; sImg.alt = im.alt; sImg.height = im.h;
    sTab.textContent = p.title; sCat.textContent = p.category; sTitle.textContent = p.title; sDesc.textContent = p.summary;
    featured.style.setProperty('--accent', p.accent);
    device.setAttribute('aria-label', 'Open ' + p.title + ' project details');
    railItems.forEach(function (r, k) {
      var on = k === i;
      r.setAttribute('aria-selected', String(on)); r.tabIndex = on ? 0 : -1;
      r.classList.remove('is-playing');
      if (on) { void r.offsetWidth; if (autoTimer) r.classList.add('is-playing'); }
    });
  }
  function setFeatured(i, user) {
    i = (i + PROJECTS.length) % PROJECTS.length;
    if (i === fIndex && sImg.getAttribute('src')) return;
    fIndex = i;
    var swap = [scene, $('#stagePanel')];
    if (FD.hasGSAP && !FD.reduced) {
      gsap.to(swap, { opacity: 0, y: 12, duration: 0.25, ease: 'power2.in', onComplete: function () {
        fillFeatured(i);
        gsap.to(swap, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', clearProps: 'opacity,transform' });
      } });
    } else fillFeatured(i);
    // keep selected thumbnail in view without scrolling the page
    var r = railItems[i];
    if (r && user) rail.scrollTo({ left: r.offsetLeft - rail.clientWidth / 2 + r.clientWidth / 2, behavior: FD.reduced ? 'auto' : 'smooth' });
  }
  function startAuto() {
    stopAuto();
    if (FD.reduced || paused || !inView) return;
    autoTimer = setTimeout(function () { setFeatured(fIndex + 1, true); startAuto(); }, DUR);
    var r = railItems[fIndex]; if (r) { r.classList.remove('is-playing'); void r.offsetWidth; r.classList.add('is-playing'); }
  }
  function stopAuto() { clearTimeout(autoTimer); autoTimer = null; railItems.forEach(function (r) { r.classList.remove('is-playing'); }); }

  rail.addEventListener('click', function (e) {
    var b = e.target.closest('.rail__item'); if (!b) return;
    setFeatured(+b.dataset.i, true); paused = true; stopAuto();
  });
  rail.addEventListener('keydown', function (e) {
    var k = e.key, d = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault(); var n = (fIndex + d + PROJECTS.length) % PROJECTS.length;
    setFeatured(n, true); setTimeout(function () { railItems[n].focus(); }, 40); paused = true; stopAuto();
  });
  stage.addEventListener('pointerenter', function () { paused = true; stopAuto(); });
  stage.addEventListener('pointerleave', function () { paused = false; startAuto(); });
  stage.addEventListener('focusin', function () { paused = true; stopAuto(); });
  stage.addEventListener('focusout', function () { paused = false; startAuto(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; inView ? startAuto() : stopAuto(); }, { threshold: 0.35 }).observe(stage);
  }

  // 3D tilt + moving light on the stage
  (function stage3d() {
    var rx = 0, ry = 0, tx = 0, ty = 0, raf = 0, hover = false;
    function step() {
      rx += (tx - rx) * 0.1; ry += (ty - ry) * 0.1;
      device.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) scale(' + (hover ? 1.03 : 1) + ')';
      if (Math.abs(tx - rx) > 0.02 || Math.abs(ty - ry) > 0.02 || hover) raf = requestAnimationFrame(step); else raf = 0;
    }
    scene.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || FD.reduced) return;
      var r = scene.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      ry = ry; tx = -ny * 11; ty = nx * 15; hover = true;
      device.style.setProperty('--shine', (nx * 120 + 10).toFixed(0) + '%');
      if (!raf) raf = requestAnimationFrame(step);
    });
    scene.addEventListener('pointerleave', function () { tx = ty = 0; hover = false; device.style.setProperty('--shine', '-40%'); if (!raf) raf = requestAnimationFrame(step); });
    featured.addEventListener('pointermove', function (e) {
      if (FD.reduced) return;
      var r = featured.getBoundingClientRect();
      featured.style.setProperty('--lx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      featured.style.setProperty('--ly', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  })();

  device.addEventListener('click', function () { openProject(fIndex, device); });
  $('#stageOpen').addEventListener('click', function (e) { openProject(fIndex, e.currentTarget); });
  $('#stageEnquire').addEventListener('click', function () { enquire(PROJECTS[fIndex]); });
  fillFeatured(0);

  /* ---------- Project detail view ---------- */
  var modal = $('#modal'), sheet = $('#modalSheet'), mImg = $('#modalImg'), mShot = $('#modalShot'), mThumbs = $('#modalThumbs');
  var mCat = $('#modalCat'), mTitle = $('#modalTitle'), mDesc = $('#modalDesc'), mList = $('#modalList'), mTags = $('#modalTags'), mCount = $('#modalCount');
  var mIndex = -1, mImgIndex = 0, modalOpen = false, lastFocus = null, closeTimer = null;

  function enquire(p) {
    FD.openEnquiry(p.service, 'Hello, I am interested in a project similar to ' + p.title + ' (' + p.category + ').');
  }

  function showImage(k) {
    var p = PROJECTS[mIndex], im = p.images[k]; mImgIndex = k;
    mImg.style.opacity = 0;
    setTimeout(function () {
      mImg.src = IMG + im.file + '-lg.webp'; mImg.srcset = srcset(im.file);
      mImg.sizes = '(min-width:1100px) 62vw, 94vw'; mImg.alt = im.alt; mImg.height = im.h;
      mImg.style.opacity = 1;
    }, FD.reduced ? 0 : 140);
    $$('button', mThumbs).forEach(function (b, n) { b.setAttribute('aria-current', String(n === k)); });
  }

  function fillModal(i) {
    var p = PROJECTS[i]; mIndex = i;
    sheet.style.setProperty('--accent', p.accent);
    mCat.textContent = p.category; mTitle.textContent = p.title; mDesc.textContent = p.description;
    mList.innerHTML = p.highlights.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('');
    mTags.innerHTML = p.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
    if (p.liveUrl) mTags.innerHTML += '<a class="btn btn--glass btn--sm" href="' + esc(p.liveUrl) + '" target="_blank" rel="noopener noreferrer"><span>Visit website</span><svg><use href="#i-arrow-ur"/></svg></a>';
    mCount.textContent = pad(i + 1) + ' / ' + pad(PROJECTS.length);
    mThumbs.innerHTML = p.images.length > 1 ? p.images.map(function (im, k) {
      return '<button type="button" aria-label="Show screenshot: ' + esc(im.caption) + '" data-k="' + k + '"><img src="' + IMG + im.file + '-sm.webp" width="720" height="360" alt=""></button>';
    }).join('') : '';
    sheet.scrollTop = 0;
    showImage(0);
  }

  function trapKeys(e, container) {
    if (e.key !== 'Tab') return;
    var f = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', container).filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function showModal(i) {
    clearTimeout(closeTimer);
    fillModal(i);
    if (modalOpen) return;
    modalOpen = true;
    modal.hidden = false; modal.setAttribute('aria-hidden', 'false');
    FD.lockScroll(true);
    requestAnimationFrame(function () { requestAnimationFrame(function () { modal.classList.add('is-open'); }); });
    setTimeout(function () { var c = $('.modal__close', modal); c && c.focus({ preventScroll: true }); }, 120);
  }
  function hideModal() {
    if (!modalOpen) return;
    modalOpen = false;
    modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true');
    closeTimer = setTimeout(function () { modal.hidden = true; }, FD.reduced ? 0 : 520);
    FD.lockScroll(false);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  function openProject(i, trigger) {
    lastFocus = trigger || document.activeElement;
    var url = '#project/' + PROJECTS[i].slug;
    if (!modalOpen) history.pushState({ fdModal: 1 }, '', url); else history.replaceState({ fdModal: 1 }, '', url);
    showModal(i);
  }
  function closeProject() {
    if (history.state && history.state.fdModal) history.back();
    else { history.replaceState(null, '', location.pathname + location.search + '#work'); hideModal(); }
    // history.back() fires popstate → route() → hideModal(); hide immediately for responsiveness
    hideModal();
  }
  function step(d) {
    var n = (mIndex + d + PROJECTS.length) % PROJECTS.length;
    history.replaceState({ fdModal: 1 }, '', '#project/' + PROJECTS[n].slug);
    if (FD.hasGSAP && !FD.reduced) {
      gsap.fromTo($('.modal__body', sheet), { opacity: 0, x: d * 24 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out', clearProps: 'all' });
    }
    fillModal(n);
  }

  function route() {
    var m = location.hash.match(/^#project\/([\w-]+)/);
    var i = m ? indexOf(m[1]) : -1;
    if (i > -1) showModal(i); else hideModal();
  }
  window.addEventListener('popstate', route);

  grid.addEventListener('click', function (e) {
    var a = e.target.closest('.p-card__link'); if (!a) return;
    e.preventDefault();
    openProject(indexOf(a.closest('.p-card').dataset.slug), a);
  });
  modal.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeProject(); });
  $('#modalPrev').addEventListener('click', function () { step(-1); });
  $('#modalNext').addEventListener('click', function () { step(1); });
  $('#modalEnquire').addEventListener('click', function () {
    var p = PROJECTS[mIndex]; closeProject(); setTimeout(function () { enquire(p); }, 60);
  });
  mThumbs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showImage(+b.dataset.k); });
  mShot.addEventListener('click', function () { openLightbox(mIndex, mImgIndex); });

  /* ---------- Lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbStage = $('#lbStage'), lbTitle = $('#lbTitle'), lbCap = $('#lbCap');
  var lbPrev = $('#lbPrev'), lbNext = $('#lbNext'), lbZoom = $('#lbZoom');
  var lbOpen = false, lbP = null, lbK = 0;

  function lbShow(k) {
    var im = lbP.images[k]; lbK = k;
    lb.classList.remove('is-zoomed'); lbZoom.textContent = '+'; lbZoom.setAttribute('aria-label', 'Zoom to actual size');
    lbImg.style.opacity = 0;
    lbImg.onload = function () { lbImg.style.opacity = 1; };
    lbImg.src = IMG + im.file + '-lg.webp'; lbImg.alt = im.alt;
    lbTitle.textContent = lbP.title + ' — ' + lbP.category;
    lbCap.textContent = im.caption + (lbP.images.length > 1 ? '  ·  ' + (k + 1) + ' / ' + lbP.images.length : '');
    var multi = lbP.images.length > 1; lbPrev.hidden = lbNext.hidden = !multi;
  }
  function openLightbox(i, k) {
    lbP = PROJECTS[i]; lbOpen = true;
    lb.hidden = false; lb.setAttribute('aria-hidden', 'false');
    lbShow(k || 0);
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    setTimeout(function () { $('#lbClose').focus({ preventScroll: true }); }, 60);
  }
  function closeLightbox() {
    if (!lbOpen) return; lbOpen = false;
    lb.classList.remove('is-open', 'is-zoomed'); lb.setAttribute('aria-hidden', 'true');
    setTimeout(function () { lb.hidden = true; }, FD.reduced ? 0 : 400);
    mShot.focus({ preventScroll: true });
  }
  function toggleZoom() {
    var z = !lb.classList.contains('is-zoomed');
    lb.classList.toggle('is-zoomed', z);
    lbZoom.textContent = z ? '−' : '+'; lbZoom.setAttribute('aria-label', z ? 'Fit to screen' : 'Zoom to actual size');
    if (z) {
      lb.style.setProperty('--nat-w', (lbImg.naturalWidth || 1905) + 'px');
      requestAnimationFrame(function () { lbStage.scrollLeft = (lbStage.scrollWidth - lbStage.clientWidth) / 2; lbStage.scrollTop = 0; });
    }
  }
  $('#lbClose').addEventListener('click', closeLightbox);
  lbZoom.addEventListener('click', toggleZoom);
  lbImg.addEventListener('click', toggleZoom);
  lbPrev.addEventListener('click', function () { lbShow((lbK - 1 + lbP.images.length) % lbP.images.length); });
  lbNext.addEventListener('click', function () { lbShow((lbK + 1) % lbP.images.length); });
  lbStage.addEventListener('click', function (e) { if (e.target === lbStage && !lb.classList.contains('is-zoomed')) closeLightbox(); });

  document.addEventListener('keydown', function (e) {
    if (lbOpen) {
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft' && lbP.images.length > 1) lbPrev.click();
      else if (e.key === 'ArrowRight' && lbP.images.length > 1) lbNext.click();
      else if (e.key === '+' || e.key === '=' || e.key === '-') toggleZoom();
      else trapKeys(e, lb);
      return;
    }
    if (modalOpen) {
      if (e.key === 'Escape') { e.preventDefault(); closeProject(); }
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else trapKeys(e, sheet);
    }
  });

  // Deep link: open a project directly from the URL (#project/<slug>)
  if (/^#project\//.test(location.hash)) {
    var di = indexOf(location.hash.replace('#project/', ''));
    if (di > -1) { history.replaceState({ fdModal: 0 }, '', location.hash); window.addEventListener('load', function () { setTimeout(function () { showModal(di); }, 900); }); }
  }

  /* ---------- 3D showcase ring (real screenshots) ---------- */
  (function initShowcase() {
    var host = document.getElementById('showcase'), ring = document.getElementById('scRing'), label = document.getElementById('scLabel');
    if (!host || !ring) return;
    var n = PROJECTS.length, items = [], i;
    PROJECTS.forEach(function (p, k) {
      var el = document.createElement('div'); el.className = 'sc'; el.setAttribute('data-i', k);
      el.innerHTML = '<div class="sc__bar"><i></i><i></i><i></i><em></em></div><img alt="" draggable="false" loading="lazy" decoding="async">';
      el.querySelector('em').textContent = p.title;
      var img = el.querySelector('img'); img.src = 'assets/projects/' + p.images[0].file + '-md.webp'; img.alt = p.images[0].alt;
      ring.appendChild(el); items.push(el);
    });
    var step = 360 / n, rot = 0, vel = 0, target = null, drag = false, sx = 0, sr = 0, moved = 0, visible = true, hover = false, W = 360, R = 600, front = -1;
    var reduced = FD.reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      host.classList.add('is-static');
      items.forEach(function (el, k) { el.tabIndex = 0; el.addEventListener('click', function () { openProject(k, el); }); el.addEventListener('keydown', function (e) { if (e.key === 'Enter') openProject(k, el); }); });
      if (label) label.textContent = '';
      return;
    }
    function layout() {
      var sw = host.clientWidth; W = Math.max(230, Math.min(400, sw * 0.3));
      R = (W / 2) / Math.tan(Math.PI / n) * 1.12;
      host.style.setProperty('--w', W + 'px'); host.style.setProperty('--h', (W * 953 / 1905 + 30) + 'px');
    }
    layout(); window.addEventListener('resize', layout);
    function norm(a) { a = ((a % 360) + 540) % 360 - 180; return a; }
    function render() {
      var best = 0, bd = 999;
      ring.style.transform = 'translateZ(' + (-R) + 'px) rotateX(-6deg) rotateY(' + rot + 'deg)';
      items.forEach(function (el, k) {
        var a = k * step; el.style.transform = 'rotateY(' + a + 'deg) translateZ(' + R + 'px)';
        var d = Math.abs(norm(a + rot)); // 0 = front
        el.style.opacity = (0.28 + 0.72 * Math.pow(Math.max(0, Math.cos(d * Math.PI / 180)), 1.6)).toFixed(3);
        el.style.zIndex = Math.round(1000 - d);
        if (d < bd) { bd = d; best = k; }
      });
      if (best !== front) {
        front = best;
        if (label) { label.textContent = ''; label.appendChild(document.createTextNode(PROJECTS[best].title)); var sm = document.createElement('small'); sm.textContent = PROJECTS[best].category; label.appendChild(sm); }
        items.forEach(function (el, k) { el.setAttribute('aria-current', k === best ? 'true' : 'false'); });
      }
    }
    function goTo(k) { var cur = -rot / step, d = ((k - cur) % n + n + n / 2) % n - n / 2; target = rot - d * step; }
    host.addEventListener('pointerdown', function (e) { drag = true; moved = 0; sx = e.clientX; sr = rot; vel = 0; target = null; host.classList.add('is-drag'); });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); var nr = sr + dx * 0.32; vel = nr - rot; rot = nr; });
    window.addEventListener('pointerup', function () { if (!drag) return; drag = false; host.classList.remove('is-drag'); });
    host.addEventListener('click', function (e) {
      if (moved > 6) return;
      var el = e.target.closest('.sc'); if (!el) return;
      var k = +el.getAttribute('data-i');
      if (k === front) openProject(k, host); else goTo(k);
    });
    host.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo((front + 1) % n); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo((front - 1 + n) % n); }
      else if (e.key === 'Enter' && e.target === host) openProject(front, host);
    });
    host.addEventListener('pointerenter', function () { hover = true; }); host.addEventListener('pointerleave', function () { hover = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(host);
    var last = performance.now();
    (function loop(now) {
      requestAnimationFrame(loop);
      if (!visible || document.hidden) { last = now; return; }
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!drag) {
        if (target !== null) { rot += (target - rot) * (1 - Math.exp(-dt * 7)); if (Math.abs(target - rot) < 0.05) { rot = target; target = null; } }
        else { rot += vel; vel *= Math.pow(0.04, dt); if (Math.abs(vel) < 0.02) { vel = 0; if (!hover) rot -= dt * 5; } }
      }
      render();
    })(last);
  })();
})();
