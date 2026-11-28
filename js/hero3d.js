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
