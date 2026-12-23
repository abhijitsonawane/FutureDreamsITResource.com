/* ==========================================================================
   Future Dreams IT Resource — scroll-driven 3D story (Three.js)
   Four objects morph as you scroll through the pinned section.
   Static (plain list) for reduced-motion or when WebGL is unavailable.
   ========================================================================== */
(function () {
  'use strict';
  var FD = (window.FD = window.FD || {});
  var sec = document.getElementById('story');
  var canvas = document.getElementById('storyCanvas');
  if (!sec || !canvas) return;

  var panels = [].slice.call(sec.querySelectorAll('.story__panel'));
  var dots = [].slice.call(sec.querySelectorAll('.story__dot'));
  var accents = ['#5278FF', '#7C9BFF', '#8B7BFF', '#5EC8FF'];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function makeStatic() { sec.classList.add('story--static'); panels.forEach(function (p) { p.classList.add('is-active'); }); }
  if (reduced || !window.THREE) { makeStatic(); return; }

  var THREE = window.THREE, renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    if (!renderer.getContext()) throw new Error('no ctx');
  } catch (e) { makeStatic(); return; }

  var small = window.innerWidth < 860;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); makeStatic(); });

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  (function env() {
    var pm = new THREE.PMREMGenerator(renderer), e = new THREE.Scene();
    e.background = new THREE.Color(0x9aa8c8);
    function p(c, k, w, h, x, y, z) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m);
    }
    p(0xffffff, 7, 12, 5, 0, 9, 1); p(0xffffff, 4, 5, 12, -9, 0, 3);
    p(0x5278ff, 6, 4, 10, 9, 1, 3); p(0x101828, 1.2, 14, 4, 0, -9, 0); p(0x9db2ff, 3.5, 8, 7, 0, 2, -9);
    scene.environment = pm.fromScene(e, 0.035).texture; pm.dispose();
  })();
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  var key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(4, 6, 7); scene.add(key);
  var glow = new THREE.PointLight(0x5278ff, 2.2, 30); glow.position.set(-4, -2, 5); scene.add(glow);

  var chrome = new THREE.MeshPhysicalMaterial({ color: 0xf1f5ff, metalness: 1, roughness: 0.14, clearcoat: 1, envMapIntensity: 1.15 });
  var glass = new THREE.MeshPhysicalMaterial({ color: 0x5278ff, metalness: 0.2, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.9, envMapIntensity: 1.3 });
  var pearl = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.22, clearcoat: 1, envMapIntensity: 0.9 });
  var wire = function (o) { return new THREE.MeshBasicMaterial({ color: 0x8aa4ff, wireframe: true, transparent: true, opacity: o || 0.4 }); };

  var stage = new THREE.Group(); scene.add(stage);
  var objs = [];

  // 0 — idea: faceted gem + wire shell
  (function () {
    var g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), chrome));
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 1), wire(0.35)));
    objs.push(g);
  })();
  // 1 — engineered: twisted stack of slabs
  (function () {
    var g = new THREE.Group(), i, m;
    for (i = 0; i < 4; i++) {
      m = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.38, 2.6), i % 2 ? glass : chrome);
      m.position.y = (i - 1.5) * 0.62; m.rotation.y = i * 0.42; g.add(m);
    }
    objs.push(g);
  })();
  // 2 — intelligence: node network
  (function () {
    var g = new THREE.Group(), pts = [], n = small ? 38 : 56, i, ga = Math.PI * (3 - Math.sqrt(5));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(1.1, 48, 48), glass));
    for (i = 0; i < n; i++) {
      var y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
      pts.push(new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(2.1));
    }
    var nodeGeo = new THREE.SphereGeometry(0.07, 12, 12);
    pts.forEach(function (p) { var s = new THREE.Mesh(nodeGeo, pearl); s.position.copy(p); g.add(s); });
    var verts = [], a, b;
    for (a = 0; a < n; a++) for (b = a + 1; b < n; b++) if (pts[a].distanceTo(pts[b]) < 1.15) verts.push(pts[a].x, pts[a].y, pts[a].z, pts[b].x, pts[b].y, pts[b].z);
    var lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xa9bcff, transparent: true, opacity: 0.55 })));
    objs.push(g);
  })();
  // 3 — launch: knot + halo
  (function () {
    var g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TorusKnotGeometry(1.2, 0.38, small ? 140 : 240, 32, 2, 3), chrome));
    var halo = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.03, 12, 120), new THREE.MeshBasicMaterial({ color: 0x5ec8ff }));
    halo.rotation.x = Math.PI / 2.4; g.add(halo); g.userData.halo = halo;
    objs.push(g);
  })();
  objs.forEach(function (o) { o.scale.setScalar(0.0001); o.visible = false; stage.add(o); });

  /* ---- sizing ---- */
  var W = 1, H = 1;
  function resize() {
    var r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false); camera.aspect = W / H;
    camera.position.z = W / H < 0.8 ? 15 : 11;
    camera.updateProjectionMatrix();
    stage.position.set(W / H > 1.1 ? 2.8 : 0, W / H > 1.1 ? 0 : 2.6, 0);
  }
  resize(); window.addEventListener('resize', resize);

  /* ---- scroll progress / panels ---- */
  var prog = 0, smooth = 0, active = -1, visible = false;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function setActive(i) {
    if (i === active) return; active = i;
    panels.forEach(function (p, k) { p.classList.toggle('is-active', k === i); });
    dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); d.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    sec.style.setProperty('--accent', accents[i]);
    glow.color.set(accents[i]);
  }
  function measure() {
    var r = sec.getBoundingClientRect();
    prog = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
    setActive(Math.round(prog * 3));
  }
  window.addEventListener('scroll', measure, { passive: true });
  dots.forEach(function (d, i) {
    d.addEventListener('click', function () {
      var top = sec.getBoundingClientRect().top + window.pageYOffset;
      var y = top + (i / 3) * (sec.offsetHeight - window.innerHeight) + 2;
      if (FD.lenis && FD.lenis.scrollTo) FD.lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(sec);
  else visible = true;
  measure();

  var last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { last = now; return; }
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    smooth += (prog - smooth) * (1 - Math.exp(-dt * 6));
    var t = smooth * 3, tt = now / 1000;
    objs.forEach(function (o, i) {
      var w = clamp(1 - (Math.abs(t - i) - 0.15) / 0.55, 0, 1), e = w * w * (3 - 2 * w);
      o.visible = e > 0.002; o.scale.setScalar(Math.max(0.0001, e));
      o.rotation.y = tt * 0.35 + (t - i) * 1.6;
      o.rotation.x = Math.sin(tt * 0.4 + i) * 0.18 + (t - i) * 0.3;
      if (o.userData.halo) o.userData.halo.rotation.z = tt * 0.8;
    });
    stage.position.y += (Math.sin(tt * 0.9) * 0.12 - (stage.position.y - (W / H > 1.1 ? 0 : 2.6))) * 0.05;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
})();
