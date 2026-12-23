/* ==========================================================================
   Future Dreams IT Resource — interactive AI & Automation playground
   Example workflows run step by step; a canvas "neural" backdrop reacts
   to the pointer. No external libraries; respects reduced motion.
   ========================================================================== */
(function () {
  'use strict';
  var FD = (window.FD = window.FD || {});
  var flow = document.getElementById('aiFlow'), detail = document.getElementById('aiDetail'),
      log = document.getElementById('aiLog'), run = document.getElementById('aiRun'),
      auto = document.getElementById('aiAuto'), stage = document.getElementById('aiStage'),
      tabs = [].slice.call(document.querySelectorAll('.ai__tab'));
  if (!flow || !detail || !log || !run) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var SCN = {
    fees: [
      { icon: 'clock', t: 'Fee due date', d: 'Every morning the system checks which fees are pending or about to fall due.', l: 'Checking pending fee list…' },
      { icon: 'spark', t: 'Rules + AI draft', d: 'Rules choose the right parent and amount; AI drafts a polite message in English, Marathi or Urdu.', l: 'Drafting reminder in the parent’s language…' },
      { icon: 'send', t: 'Send reminder', d: 'The reminder goes out on WhatsApp with the amount, due date and a payment note.', l: 'Reminder queued for WhatsApp.' },
      { icon: 'check', t: 'Receipt & ledger', d: 'When the fee is paid, a numbered receipt is generated and the ledger and dashboard update.', l: 'Receipt created. Ledger updated.' }
    ],
    clinic: [
      { icon: 'clock', t: 'Appointment booked', d: 'A patient is booked at the front desk or through the clinic’s booking form.', l: 'New appointment received…' },
      { icon: 'spark', t: 'Smart scheduling', d: 'Doctor availability is checked so two patients never get the same slot.', l: 'Checking doctor slots for clashes…' },
      { icon: 'send', t: 'Confirm patient', d: 'The patient receives a confirmation and a reminder before the visit.', l: 'Confirmation and reminder scheduled.' },
      { icon: 'check', t: 'Day sheet ready', d: 'The OPD list for the day is prepared for the clinic, with notes carried forward.', l: 'OPD day sheet prepared.' }
    ],
    donation: [
      { icon: 'clock', t: 'Donation received', d: 'A donation is entered by cash, UPI or cheque against a patron.', l: 'Donation entry received…' },
      { icon: 'spark', t: 'Auto-classify', d: 'The purpose, patron record and date are tagged automatically.', l: 'Tagging purpose and patron…' },
      { icon: 'send', t: 'Issue receipt', d: 'A numbered receipt is generated, ready to print or send.', l: 'Receipt number assigned.' },
      { icon: 'check', t: 'Reports updated', d: 'Patron history and the institution’s reports update straight away.', l: 'Reports refreshed.' }
    ]
  };
  var ICON = {
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z"/>',
    send: '<path d="M4 12l16-8-6 16-3-7z"/>',
    check: '<circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>'
  };

  var cur = 'fees', timers = [], running = false, sel = 0;
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function render() {
    var steps = SCN[cur];
    flow.innerHTML = steps.map(function (s, i) {
      return '<li class="ai__node" data-i="' + i + '"><button type="button" class="ai__nodebtn" aria-label="Step ' + (i + 1) + ': ' + esc(s.t) + '">' +
        '<span class="ai__ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICON[s.icon] + '</svg></span>' +
        '<span class="ai__n">0' + (i + 1) + '</span><strong>' + esc(s.t) + '</strong></button>' +
        (i < steps.length - 1 ? '<span class="ai__wire" aria-hidden="true"><i></i></span>' : '') + '</li>';
    }).join('');
    select(0, true);
    resetLog();
  }
  function select(i, silent) {
    sel = i; var s = SCN[cur][i];
    [].forEach.call(flow.children, function (li, k) { li.classList.toggle('is-selected', k === i); });
    detail.innerHTML = '<span class="ai__tag">Step 0' + (i + 1) + '</span><h3>' + esc(s.t) + '</h3><p>' + esc(s.d) + '</p>';
  }
  function resetLog() { log.innerHTML = '<p class="ai__log-idle">Press “Run workflow” to watch it work.</p>'; [].forEach.call(flow.children, function (li) { li.classList.remove('is-done', 'is-live'); }); }
  function addLog(text, ok) {
    var idle = log.querySelector('.ai__log-idle'); if (idle) idle.remove();
    var p = document.createElement('p'); p.className = ok ? 'is-ok' : ''; p.textContent = (ok ? '✓ ' : '› ') + text; log.appendChild(p); log.scrollTop = log.scrollHeight;
  }

  function start() {
    if (running) return; running = true; clearTimers(); resetLog(); run.disabled = true;
    run.querySelector('span').textContent = 'Running…';
    var steps = SCN[cur], gap = reduced ? 120 : 1150;
    steps.forEach(function (s, i) {
      timers.push(setTimeout(function () {
        if (i > 0) flow.children[i - 1].classList.replace('is-live', 'is-done');
        flow.children[i].classList.add('is-live'); select(i); addLog(s.l, false);
      }, i * gap));
      timers.push(setTimeout(function () { addLog(s.t + ' complete', true); }, i * gap + gap * 0.7));
    });
    timers.push(setTimeout(finish, steps.length * gap + 150));
  }
  function finish() {
    running = false; run.disabled = false; run.querySelector('span').textContent = 'Run again';
    [].forEach.call(flow.children, function (li) { li.classList.remove('is-live'); li.classList.add('is-done'); });
    addLog('Workflow finished — nobody had to do it by hand.', true);
    if (auto.checked && visible) timers.push(setTimeout(start, 2600));
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      if (t.dataset.scn === cur) return;
      clearTimers(); running = false; run.disabled = false; run.querySelector('span').textContent = 'Run workflow';
      cur = t.dataset.scn;
      tabs.forEach(function (x) { var on = x === t; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      stage.setAttribute('aria-labelledby', t.id); render();
    });
    t.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(t), n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
      if (n < 0) return; e.preventDefault(); var nt = tabs[(n + tabs.length) % tabs.length]; nt.focus(); nt.click();
    });
    if (!t.classList.contains('is-active')) t.tabIndex = -1;
  });
  flow.addEventListener('click', function (e) { var li = e.target.closest('.ai__node'); if (li && !running) select(+li.dataset.i); });
  run.addEventListener('click', start);
  auto.addEventListener('change', function () { if (auto.checked && !running && visible) start(); });
  render();

  /* ---------- Neural backdrop (canvas, pointer-reactive) ---------- */
  var cv = document.getElementById('aiNet'), visible = true;
  var host = document.getElementById('ai');
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) loop(); }, { rootMargin: '80px' }).observe(host);
  if (!cv || !cv.getContext) return;
  var g = cv.getContext('2d'), nodes = [], w = 0, h = 0, mx = -999, my = -999, raf = 0, dpr = 1;
  function size() {
    var r = host.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(70, w * h / 22000)); nodes = [];
    for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 });
    if (reduced) draw();
  }
  function draw() {
    g.clearRect(0, 0, w, h);
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      if (!reduced) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > w) a.vx *= -1; if (a.y < 0 || a.y > h) a.vy *= -1; }
      var dm = Math.hypot(a.x - mx, a.y - my);
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { g.strokeStyle = 'rgba(82,120,255,' + (0.22 * (1 - d / 130) + (dm < 160 ? 0.2 : 0)).toFixed(3) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      }
      g.fillStyle = dm < 160 ? 'rgba(255,154,61,.9)' : 'rgba(82,120,255,.55)'; g.beginPath(); g.arc(a.x, a.y, dm < 160 ? 3 : 2, 0, 6.3); g.fill();
    }
  }
  function loop() { cancelAnimationFrame(raf); if (reduced || !visible || document.hidden) return; draw(); raf = requestAnimationFrame(loop); }
  host.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
  host.addEventListener('pointerleave', function () { mx = my = -999; });
  document.addEventListener('visibilitychange', loop);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
  size(); loop();
})();
