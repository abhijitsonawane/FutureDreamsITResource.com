/* ==========================================================================
   Future Dreams IT Resource — hero 3D scene (Three.js)
   A floating chrome sculpture, orbiting geometry, particles, soft shadow.
   Reacts to the mouse and to scroll. Falls back to a CSS orb without WebGL.
   ========================================================================== */
(function () {
  'use strict';

  var FD = (window.FD = window.FD || {});
  var canvas = document.getElementById('heroCanvas');
  var hero = document.getElementById('top');
  if (!canvas || !hero) return;

  function fallback() { hero.classList.add('no-webgl'); FD.webgl = false; }
  if (!window.THREE) { fallback(); return; }

  var THREE = window.THREE;
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('no context');
  } catch (e) { fallback(); return; }
  FD.webgl = true;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.innerWidth < 760;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.setClearColor(0x000000, 0);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fallback(); });

  /* ---------- Studio environment (reflections for the chrome) ---------- */
  (function buildEnv() {
    var pm = new THREE.PMREMGenerator(renderer);
    var env = new THREE.Scene();
    env.background = new THREE.Color(0xc9d3ea);
    function panel(color, k, w, h, x, y, z) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    }
    panel(0xffffff, 7, 12, 5, 0, 9, 1);        // top softbox
    panel(0xffffff, 4, 5, 12, -9, 0, 3);       // left strip
    panel(0x5278ff, 6, 4, 10, 9, 1, 3);        // electric-blue strip
    panel(0x101828, 1.2, 14, 4, 0, -9, 0);     // dark floor bounce
    panel(0x9db2ff, 3.5, 8, 7, 0, 2, -9);      // cool back fill
    scene.environment = pm.fromScene(env, 0.035).texture;
    pm.dispose();
  })();

  /* ---------- Lights ---------- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  var key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 6, 7); scene.add(key);
  var blue = new THREE.PointLight(0x5278ff, 1.7, 30); blue.position.set(-5, -2, 5); scene.add(blue);
  var rim = new THREE.PointLight(0xaec0ff, 1.1, 30); rim.position.set(5, 3, -4); scene.add(rim);

  /* ---------- Materials ---------- */
  var chrome = new THREE.MeshPhysicalMaterial({ color: 0xf1f5ff, metalness: 1, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.15 });
  var pearl = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.15, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.9 });
  var navy = new THREE.MeshPhysicalMaterial({ color: 0x101828, metalness: 0.5, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.1 });
  var glassBlue = new THREE.MeshPhysicalMaterial({ color: 0x5278ff, metalness: 0.2, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.88, envMapIntensity: 1.4 });
  var wireBlue = new THREE.MeshBasicMaterial({ color: 0x5278ff, wireframe: true, transparent: true, opacity: 0.55 });

  /* ---------- Hero sculpture ---------- */
  var rig = new THREE.Group();          // follows layout + scroll
  var sculpt = new THREE.Group();       // mouse / time rotation
  rig.add(sculpt); scene.add(rig);

  var knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.22, 0.4, small ? 160 : 280, small ? 24 : 42, 2, 3), chrome);
  sculpt.add(knot);

  var core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), glassBlue);
  sculpt.add(core);

  function ring(r, tiltX, tiltY, opacity) {
    var m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 12, 220), new THREE.MeshBasicMaterial({ color: 0x5278ff, transparent: true, opacity: opacity }));
    m.rotation.set(tiltX, tiltY, 0); return m;
  }
  var ringA = ring(2.35, Math.PI / 2.4, 0.2, 0.55), ringB = ring(2.75, Math.PI / 1.9, -0.5, 0.28);
  sculpt.add(ringA, ringB);
  var beadA = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: 0x5278ff }));
  var beadB = beadA.clone();
  ringA.add(beadA); ringB.add(beadB);

  /* ---------- Satellites (interactive geometric objects) ---------- */
  var sats = new THREE.Group(); rig.add(sats);
  var satList = [];
  function sat(geo, mat, x, y, z, s, spin, depth) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.scale.setScalar(s);
    m.userData = { base: new THREE.Vector3(x, y, z), s: s, spin: spin, depth: depth, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 0.6 };
    sats.add(m); satList.push(m); return m;
  }
  sat(new THREE.IcosahedronGeometry(1, 0), wireBlue, -3.0, 1.9, 0.5, 0.55, [0.4, 0.6, 0], 1.0);
  sat(new THREE.TorusGeometry(0.7, 0.26, 24, 56), chrome, 2.9, 2.1, 0.8, 0.62, [0.7, 0.3, 0], 1.3);
  sat(new THREE.SphereGeometry(1, 40, 40), navy, 3.2, -1.2, 1.2, 0.42, [0.2, 0.3, 0], 1.7);
  sat(new THREE.BoxGeometry(1, 1, 1, 1, 1, 1), pearl, -3.3, -1.6, 0.8, 0.52, [0.5, 0.7, 0.2], 1.1);
  sat(new THREE.OctahedronGeometry(1, 0), glassBlue, 0.4, 3.0, 1.3, 0.5, [0.3, 0.8, 0], 1.5);
  sat(new THREE.TetrahedronGeometry(1, 0), pearl, 0.8, -2.9, 1.6, 0.42, [0.6, 0.4, 0.1], 1.9);
  sat(new THREE.TorusKnotGeometry(0.6, 0.18, 90, 14, 3, 2), glassBlue, -1.6, -3.0, 0.4, 0.38, [0.5, 0.5, 0], 0.9);
  sat(new THREE.SphereGeometry(1, 32, 32), glassBlue, -2.0, 3.0, -0.6, 0.22, [0, 0, 0], 0.7);
  if (small) { satList.slice(5).forEach(function (m) { m.visible = false; }); }


  /* ---------- Floating UI panels (drawn in code — no images) ---------- */
  function drawUi(kind) {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    var g = c.getContext('2d'), W = 1024, H = 512, i;
    function rr(x, y, w, h, r, fill) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = fill; g.fill(); }
    var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#16213A'); bg.addColorStop(1, '#0A101D');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    rr(0, 0, W, 54, 0, 'rgba(255,255,255,.06)');
    ['#FF5F57', '#FEBC2E', '#28C840'].forEach(function (col, k) { g.beginPath(); g.arc(28 + k * 24, 27, 7, 0, 6.3); g.fillStyle = col; g.fill(); });
    rr(150, 14, 360, 26, 13, 'rgba(255,255,255,.08)');
    if (kind === 'dash') {
      rr(0, 54, 150, H - 54, 0, 'rgba(255,255,255,.04)');
      for (i = 0; i < 7; i++) rr(22, 86 + i * 44, i === 0 ? 106 : 80 + (i * 13) % 26, 16, 8, i === 0 ? '#5278FF' : 'rgba(255,255,255,.14)');
      var cols = ['#5278FF', '#FF9A3D', '#7C9BFF', '#5EC8FF'];
      for (i = 0; i < 4; i++) { rr(178 + i * 208, 84, 192, 100, 16, 'rgba(255,255,255,.07)'); rr(196 + i * 208, 104, 60, 10, 5, 'rgba(255,255,255,.25)'); rr(196 + i * 208, 130, 110, 26, 8, cols[i]); }
      rr(178, 208, 560, 270, 18, 'rgba(255,255,255,.05)');
      var hs = [.4, .62, .5, .8, .58, .95, .7, .85, .6, .9];
      hs.forEach(function (h, k) { var bh = h * 200; var gr = g.createLinearGradient(0, 470 - bh, 0, 470); gr.addColorStop(0, '#7C9BFF'); gr.addColorStop(1, '#3452D1'); rr(204 + k * 52, 462 - bh, 30, bh, 8, gr); });
      rr(756, 208, 244, 270, 18, 'rgba(255,255,255,.05)');
      g.strokeStyle = '#FF9A3D'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(878, 330, 70, -1.2, 3.4); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(878, 330, 70, 3.4, 5.08); g.stroke();
    } else if (kind === 'site') {
      var hg = g.createLinearGradient(0, 54, W, 300); hg.addColorStop(0, '#2B47C8'); hg.addColorStop(1, '#101828'); g.fillStyle = hg; g.fillRect(0, 54, W, 250);
      rr(70, 110, 420, 34, 10, 'rgba(255,255,255,.9)'); rr(70, 158, 330, 34, 10, 'rgba(255,255,255,.9)'); rr(70, 210, 250, 14, 7, 'rgba(255,255,255,.35)');
      rr(70, 246, 150, 40, 20, '#FF9A3D'); rr(236, 246, 130, 40, 20, 'rgba(255,255,255,.2)');
      g.beginPath(); g.arc(790, 180, 96, 0, 6.3); var og = g.createRadialGradient(760, 150, 10, 790, 180, 96); og.addColorStop(0, '#BFCDFF'); og.addColorStop(1, '#5278FF'); g.fillStyle = og; g.fill();
      for (i = 0; i < 3; i++) { rr(60 + i * 316, 330, 296, 150, 18, 'rgba(255,255,255,.07)'); rr(84 + i * 316, 354, 48, 48, 14, ['#5278FF', '#FF9A3D', '#5EC8FF'][i]); rr(84 + i * 316, 420, 190, 12, 6, 'rgba(255,255,255,.3)'); rr(84 + i * 316, 444, 130, 10, 5, 'rgba(255,255,255,.16)'); }
    } else {
      for (i = 0; i < 5; i++) { rr(60, 84 + i * 84, 70, 56, 14, i % 2 ? 'rgba(255,255,255,.08)' : '#5278FF'); rr(150, 92 + i * 84, 380 - (i * 41) % 120, 14, 7, 'rgba(255,255,255,.4)'); rr(150, 118 + i * 84, 250 - (i * 29) % 90, 10, 5, 'rgba(255,255,255,.16)'); }
      rr(580, 84, 400, 396, 20, 'rgba(255,255,255,.05)');
      g.strokeStyle = '#7C9BFF'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath();
      [[610, 420], [680, 360], [750, 390], [820, 280], [890, 310], [950, 190]].forEach(function (pt, k) { k ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.stroke();
      [[820, 280], [950, 190]].forEach(function (pt) { g.beginPath(); g.arc(pt[0], pt[1], 9, 0, 6.3); g.fillStyle = '#FF9A3D'; g.fill(); });
    }
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4; return tex;
  }
  if (!small) {
    var bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x101828, metalness: 0.6, roughness: 0.3, clearcoat: 1, envMapIntensity: 1 });
    [
      { k: 'dash', x: 4.1, y: 1.0, z: -1.2, s: 1.0, ry: -0.42, rx: 0.05, d: 1.2 },
      { k: 'site', x: 2.9, y: -2.4, z: -0.6, s: 0.8, ry: -0.3, rx: -0.06, d: 1.6 },
      { k: 'app', x: -2.6, y: 2.6, z: -2.2, s: 0.62, ry: 0.4, rx: 0.04, d: 0.9 }
    ].forEach(function (d) {
      var w = 2.6, h = w / 2, inner = new THREE.Group();
      var body = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.07), bodyMat);
      var face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: drawUi(d.k), toneMapped: false }));
      face.position.z = 0.04; inner.add(body, face); inner.rotation.set(d.rx, d.ry, 0);
      var pivot = new THREE.Group(); pivot.add(inner);
      pivot.position.set(d.x, d.y, d.z); pivot.scale.setScalar(d.s);
      pivot.userData = { base: new THREE.Vector3(d.x, d.y, d.z), s: d.s, spin: [0, 0, 0], depth: d.d, ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 0.4 };
      sats.add(pivot); satList.push(pivot);
    });
  }

  /* ---------- Particles ---------- */
  var COUNT = small ? 220 : 520;
  var pg = new THREE.BufferGeometry();
  var pos = new Float32Array(COUNT * 3), col = new Float32Array(COUNT * 3);
  var palette = [new THREE.Color(0x5278ff), new THREE.Color(0x9db2ff), new THREE.Color(0x101828), new THREE.Color(0xb7c3dd)];
  for (var i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 22;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 13;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 1;
    var c = palette[(Math.random() * palette.length) | 0];
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var particles = new THREE.Points(pg, new THREE.PointsMaterial({ size: small ? 0.055 : 0.045, vertexColors: true, transparent: true, opacity: 0.65, depthWrite: false, sizeAttenuation: true }));
  scene.add(particles);

  /* ---------- Soft contact shadow ---------- */
  var shadow;
  (function () {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    gr.addColorStop(0, 'rgba(16,24,40,.42)'); gr.addColorStop(.5, 'rgba(16,24,40,.14)'); gr.addColorStop(1, 'rgba(16,24,40,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    var tex = new THREE.CanvasTexture(c);
    shadow = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -3.35; rig.add(shadow);
  })();

  /* ---------- Layout (responsive placement) ---------- */
  var base = { x: 3, y: 0, s: 1 };
  function layout() {
    var halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    var halfW = halfH * camera.aspect;
    if (camera.aspect > 1.15) { base.x = halfW * 0.5; base.y = 0.1; base.s = FD.clamp ? FD.clamp(halfW / 6.4, 0.78, 1.2) : 1; }
    else { base.x = 0; base.y = halfH * 0.36; base.s = Math.min(0.82, halfW / 2.9); }
  }
  function resize() {
    var w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    layout();
    if (reduced) draw(0);
  }
  window.addEventListener('resize', resize);

  /* ---------- Input ---------- */
  var mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', function (e) {
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
  // device tilt (mobile) — optional, subtle
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    tx = FD.clamp ? FD.clamp(e.gamma / 35, -1, 1) : 0; ty = FD.clamp ? FD.clamp((e.beta - 45) / 35, -1, 1) : 0;
  }, { passive: true });

  /* ---------- Intro ---------- */
  var introStart = null, intro = reduced ? 1 : 0;
  function startIntro() { if (introStart === null) introStart = performance.now(); }
  window.addEventListener('fd:intro', startIntro);
  if (!reduced) setTimeout(startIntro, 5000);
  function easeOutExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }

  /* ---------- Render ---------- */
  var tmpColor = new THREE.Color(), cA = new THREE.Color(0x5278ff), cB = new THREE.Color(0x9a6bff);
  function draw(t) {
    var scrollMax = hero.offsetHeight * 0.95;
    var p = Math.min(1, Math.max(0, window.pageYOffset / scrollMax));
    if (!reduced && introStart !== null) intro = easeOutExpo(Math.min(1, (performance.now() - introStart) / 2200));

    mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;

    // rig placement + scroll-driven transformation
    var sc = base.s * (0.55 + 0.45 * intro) * (1 + p * 0.38);
    rig.scale.setScalar(sc);
    rig.position.set(base.x - p * base.x * 0.55, base.y + p * 2.4 + Math.sin(t * 0.9) * 0.14, 0);
    sculpt.rotation.y = t * 0.22 + mx * 0.7 + p * Math.PI * 1.3 + (1 - intro) * 2.4;
    sculpt.rotation.x = 0.25 + my * 0.35 + Math.sin(t * 0.4) * 0.06 + p * 0.6;
    sculpt.rotation.z = Math.sin(t * 0.3) * 0.08;
    core.rotation.x = t * 0.5; core.rotation.y = t * 0.7;
    ringA.rotation.z = t * 0.35; ringB.rotation.z = -t * 0.22;
    ringA.children[0].position.set(Math.cos(t * 0.9) * 2.35, Math.sin(t * 0.9) * 2.35, 0);
    ringB.children[0].position.set(Math.cos(-t * 0.6) * 2.75, Math.sin(-t * 0.6) * 2.75, 0);

    // satellites: float, spin, parallax by depth, spread on scroll
    for (var i = 0; i < satList.length; i++) {
      var m = satList[i], u = m.userData, spread = 1 + p * 0.9;
      m.position.set(
        u.base.x * spread + mx * u.depth * 0.45,
        u.base.y * (1 + p * 0.4) + Math.sin(t * u.sp + u.ph) * 0.22 - my * u.depth * 0.3,
        u.base.z
      );
      m.rotation.x = t * u.spin[0]; m.rotation.y = t * u.spin[1]; m.rotation.z = t * u.spin[2];
      m.scale.setScalar(u.s * (0.6 + 0.4 * intro));
    }

    // shadow breathes with the float
    var sh = 1 + Math.sin(t * 0.9) * -0.06;
    shadow.scale.setScalar(sh * (1 - p * 0.4)); shadow.material.opacity = (0.55 + 0.45 * intro) * (1 - p);

    particles.rotation.y = t * 0.012 + mx * 0.05; particles.rotation.x = my * 0.03;
    particles.position.y = p * 1.2;

    camera.position.x += (mx * 0.5 - camera.position.x) * 0.05;
    camera.position.y += (-my * 0.3 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    // lighting shifts with scroll (blue → violet)
    tmpColor.copy(cA).lerp(cB, p); blue.color.copy(tmpColor);
    blue.position.x = -5 + mx * 3; blue.position.y = -2 - my * 2;

    canvas.style.opacity = String(Math.max(0, 1 - p * 1.05) * Math.min(1, intro * 1.6));
    renderer.render(scene, camera);
  }

  var visible = true, rafId = 0, t0 = performance.now();
  function loop(now) {
    rafId = 0;
    if (!visible || document.hidden) return;
    draw((now - t0) / 1000);
    rafId = requestAnimationFrame(loop);
  }
  function kick() { if (!reduced && !rafId && visible && !document.hidden) rafId = requestAnimationFrame(loop); }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }, { threshold: 0 }).observe(hero);
  }
  document.addEventListener('visibilitychange', kick);

  resize();
  if (reduced) { intro = 1; draw(0); } else { kick(); }
})();
