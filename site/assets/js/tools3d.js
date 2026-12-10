/* "As ferramentas do ofício" — procedural Three.js product showcase.
   Six tools built from code (no external models): barber pole, clipper, scissors,
   straight razor, comb and pomade. Scroll progress (window.MB.toolsProgress, set by the
   pinned ScrollTrigger in main.js) rotates the carousel; the pointer adds parallax + tilt. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const MB = (window.MB = window.MB || {});
const section = document.querySelector('.tools');
const canvas = document.querySelector('.tools__canvas');

const showFallback = () => {
  section.classList.add('no-webgl');
  section.querySelector('.tools__fallback').hidden = false;
  canvas.style.display = 'none';
};

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { showFallback(); }

if (renderer) init();

function init() {
  MB.tools3dReady = true;
  const mobile = matchMedia('(max-width: 899px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;

  const R = 3.4;                    // carousel radius
  const N = 6;
  const STEP = (Math.PI * 2) / N;

  /* ---------------- Lights: warm key, gold rims, low fill ---------------- */
  const key = new THREE.SpotLight(0xffe4b8, 5, 0, 0.55, 0.7, 0);
  key.position.set(3.5, 6, R + 5); key.target.position.set(0, 0, R); scene.add(key, key.target);
  const rimL = new THREE.DirectionalLight(0xe7ce96, 3.2); rimL.position.set(-6, 2.5, R - 5); scene.add(rimL);
  const rimR = new THREE.DirectionalLight(0xc6a15b, 3.8); rimR.position.set(6, 3, R - 6); scene.add(rimR);
  const top = new THREE.DirectionalLight(0xfff1d6, 0.9); top.position.set(0, 8, R); scene.add(top);
  scene.add(new THREE.HemisphereLight(0x3a2c18, 0x000000, 0.5));

  /* ---------------- Materials ---------------- */
  const M = {
    chrome: new THREE.MeshStandardMaterial({ color: 0xe4e4e4, metalness: 1, roughness: 0.14 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc6a15b, metalness: 1, roughness: 0.26 }),
    champagne: new THREE.MeshStandardMaterial({ color: 0xe7ce96, metalness: 1, roughness: 0.2 }),
    gloss: new THREE.MeshStandardMaterial({ color: 0x0e0e0e, metalness: 0.45, roughness: 0.22 }),
    matte: new THREE.MeshStandardMaterial({ color: 0x161514, metalness: 0.15, roughness: 0.62 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.1, roughness: 0.04, transparent: true, opacity: 0.16, depthWrite: false }),
  };

  // Barber-pole stripes (ivory / oxblood / ivory / black) as a canvas texture
  const stripe = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const cols = ['#efe6d4', '#6e1f1f', '#efe6d4', '#141414'];
    g.translate(128, 128); g.rotate(-Math.PI / 4); g.translate(-256, -256);
    for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 4]; g.fillRect(0, i * 32, 512, 32); }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 2.2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  })();

  // Real logo (for the pomade lid and the clipper badge)
  const logoTex = new THREE.TextureLoader().load('assets/img/marca/logo-minha-barbearia.png');
  logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 4;

  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };

  /* ---------------- 01 · Barber pole ---------------- */
  function makePole() {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 64, 1, true), new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.38, metalness: 0.05 })));
    g.add(mesh(new THREE.CylinderGeometry(0.27, 0.27, 1.5, 64, 1, true), M.glass));
    const capProfile = [[0, 0], [0.33, 0], [0.33, 0.05], [0.3, 0.08], [0.3, 0.14], [0.34, 0.17], [0.34, 0.2], [0, 0.2]].map(([x, y]) => new THREE.Vector2(x, y));
    const cap = new THREE.LatheGeometry(capProfile, 64);
    const topCap = mesh(cap, M.gold, 0, 0.75); g.add(topCap);
    const bot = mesh(cap, M.gold, 0, -0.75); bot.rotation.x = Math.PI; g.add(bot);
    g.add(mesh(new THREE.SphereGeometry(0.2, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), M.champagne, 0, 0.95));
    g.add(mesh(new THREE.SphereGeometry(0.05, 24, 12), M.champagne, 0, 1.17));
    const tip = mesh(new THREE.ConeGeometry(0.12, 0.22, 48), M.gold, 0, -1.06); tip.rotation.x = Math.PI; g.add(tip);
    g.userData.spin = 0.2;
    return g;
  }

  /* ---------------- 02 · Clipper ---------------- */
  function makeClipper() {
    const g = new THREE.Group();
    g.add(mesh(new RoundedBoxGeometry(0.62, 1.5, 0.42, 6, 0.17), M.gloss, 0, -0.1));
    g.add(mesh(new RoundedBoxGeometry(0.645, 0.08, 0.445, 4, 0.03), M.gold, 0, 0.32));
    g.add(mesh(new RoundedBoxGeometry(0.645, 0.08, 0.445, 4, 0.03), M.gold, 0, -0.78));
    g.add(mesh(new RoundedBoxGeometry(0.68, 0.24, 0.3, 4, 0.06), M.chrome, 0, 0.76));
    const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.016, 0.1, 0.05), M.chrome, 24);
    const d = new THREE.Object3D();
    for (let i = 0; i < 24; i++) { d.position.set(-0.3 + i * 0.026, 0.92, 0.04); d.updateMatrix(); teeth.setMatrixAt(i, d.matrix); }
    g.add(teeth);
    g.add(mesh(new RoundedBoxGeometry(0.11, 0.26, 0.08, 3, 0.03), M.gold, 0, 0.02, 0.22));
    const badge = mesh(new THREE.CircleGeometry(0.15, 48), new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, metalness: 0.2, roughness: 0.4, emissive: 0xffffff, emissiveMap: logoTex, emissiveIntensity: 0.4 }), 0, -0.36, 0.212);
    g.add(badge);
    const lever = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 16), M.gold, 0.33, 0.5); lever.rotation.z = 0.3; g.add(lever);
    g.userData.spin = 0.35;
    return g;
  }

  /* ---------------- 03 · Scissors ---------------- */
  function makeScissors() {
    const g = new THREE.Group();
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.06, 0);
    bladeShape.quadraticCurveTo(-0.08, 0.62, -0.012, 1.25);
    bladeShape.lineTo(0.022, 1.22);
    bladeShape.quadraticCurveTo(0.065, 0.62, 0.06, 0);
    bladeShape.quadraticCurveTo(0, -0.05, -0.06, 0);
    const blade = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.024, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 24 });
    const shank = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0.012), new THREE.Vector3(-0.05, -0.25, 0.012), new THREE.Vector3(-0.18, -0.46, 0.012)]), 24, 0.032, 12);
    const ring = new THREE.TorusGeometry(0.16, 0.034, 16, 56);
    const half = (sign) => {
      const h = new THREE.Group();
      h.add(mesh(blade, M.chrome));
      h.add(mesh(shank, M.chrome));
      h.add(mesh(ring, M.gold, -0.27, -0.6, 0.012));
      if (sign < 0) { h.scale.x = -1; h.position.z = 0.04; }
      h.rotation.z = sign * 0.13;
      return h;
    };
    g.add(half(1), half(-1));
    const screw = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.11, 24), M.champagne, 0, 0, 0.03); screw.rotation.x = Math.PI / 2; g.add(screw);
    g.position.y = -0.2; g.scale.setScalar(1.15);
    const wrap = new THREE.Group(); wrap.add(g); wrap.userData.spin = 0.3;
    return wrap;
  }

  /* ---------------- 04 · Straight razor ---------------- */
  function makeRazor() {
    const g = new THREE.Group();
    const hs = new THREE.Shape();
    hs.moveTo(-0.08, 0); hs.quadraticCurveTo(-0.12, -0.75, -0.06, -1.45); hs.quadraticCurveTo(0, -1.52, 0.06, -1.45);
    hs.quadraticCurveTo(0.12, -0.75, 0.08, 0); hs.quadraticCurveTo(0, 0.08, -0.08, 0);
    const handle = new THREE.ExtrudeGeometry(hs, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 24 });
    g.add(mesh(handle, M.gloss, 0, 0, -0.035));
    [0, -1.38].forEach((y) => { const p = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 16), M.champagne, 0, y, 0); p.rotation.x = Math.PI / 2; g.add(p); });
    g.add(mesh(new THREE.BoxGeometry(0.03, 1.2, 0.012), M.gold, 0, -0.7, 0.065));
    const bs = new THREE.Shape();
    bs.moveTo(0, 0.06); bs.lineTo(1.05, 0.06); bs.quadraticCurveTo(1.15, 0.03, 1.12, -0.12);
    bs.quadraticCurveTo(0.6, -0.26, 0.18, -0.2); bs.lineTo(0.05, -0.08); bs.quadraticCurveTo(-0.06, -0.02, 0, 0.06);
    const blade = new THREE.ExtrudeGeometry(bs, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 24 });
    const b = mesh(blade, M.chrome, 0, 0, -0.007); b.rotation.z = Math.PI / 2 + 0.35; g.add(b);
    g.position.y = 0.45;
    const wrap = new THREE.Group(); wrap.add(g); wrap.userData.spin = 0.32;
    return wrap;
  }

  /* ---------------- 05 · Comb ---------------- */
  function makeComb() {
    const s = new THREE.Shape();
    const W = 1.9, top = 0.14, spineH = 0.24;
    s.moveTo(-W / 2, top); s.lineTo(W / 2, top); s.lineTo(W / 2, top - spineH);
    let x = W / 2; const teethN = 30; const tw = (W - 0.06) / teethN;
    for (let i = 0; i < teethN; i++) {
      const fine = i < teethN / 2; const len = fine ? 0.42 : 0.5;
      const w = tw * (fine ? 0.5 : 0.62);
      const y0 = top - spineH;
      s.lineTo(x, y0 - len); s.lineTo(x - w, y0 - len); s.lineTo(x - w, y0); x -= tw; s.lineTo(x, y0);
    }
    s.lineTo(-W / 2, top - spineH); s.lineTo(-W / 2, top);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 });
    geo.center();
    const g = new THREE.Group();
    g.add(mesh(geo, new THREE.MeshStandardMaterial({ color: 0x0b0b0b, metalness: 0.35, roughness: 0.18 })));
    g.add(mesh(new THREE.BoxGeometry(1.86, 0.022, 0.08), M.gold, 0, 0.19, 0));
    g.rotation.z = -0.18;
    const wrap = new THREE.Group(); wrap.add(g); wrap.userData.spin = 0.28;
    return wrap;
  }

  /* ---------------- 06 · Pomade ---------------- */
  function makePomade() {
    const g = new THREE.Group();
    const jarProfile = [[0, -0.32], [0.52, -0.32], [0.6, -0.27], [0.62, -0.2], [0.62, 0.22], [0.58, 0.26], [0, 0.26]].map(([x, y]) => new THREE.Vector2(x, y));
    g.add(mesh(new THREE.LatheGeometry(jarProfile, 72), M.gloss));
    g.add(mesh(new THREE.CylinderGeometry(0.625, 0.625, 0.05, 72), M.gold, 0, 0.02));
    const lidProfile = [[0, 0.26], [0.64, 0.26], [0.66, 0.29], [0.66, 0.44], [0.63, 0.47], [0, 0.47]].map(([x, y]) => new THREE.Vector2(x, y));
    g.add(mesh(new THREE.LatheGeometry(lidProfile, 72), M.gold));
    const face = mesh(new THREE.CircleGeometry(0.6, 72), new THREE.MeshStandardMaterial({ map: logoTex, metalness: 0.2, roughness: 0.4, emissive: 0xffffff, emissiveMap: logoTex, emissiveIntensity: 0.45 }), 0, 0.472);
    face.rotation.x = -Math.PI / 2; face.rotation.z = Math.PI / 2; g.add(face);
    g.scale.setScalar(1.15);
    const tiltG = new THREE.Group(); tiltG.rotation.x = -0.95; tiltG.add(g);   // lid (with the real logo) faces the camera
    const wrap = new THREE.Group(); wrap.add(tiltG); wrap.userData.spin = 0.22; wrap.userData.spinTarget = g;
    return wrap;
  }

  /* ---------------- Carousel ---------------- */
  const ring = new THREE.Group(); scene.add(ring);
  const items = [makePole(), makeClipper(), makeScissors(), makeRazor(), makeComb(), makePomade()].map((obj, k) => {
    const holder = new THREE.Group();                       // placed on the ring
    const tilt = new THREE.Group();                         // pointer tilt
    tilt.add(obj); holder.add(tilt);
    const a = k * STEP;
    holder.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
    holder.rotation.y = a;
    ring.add(holder);
    obj.rotation.y = k * 0.7;
    return { holder, tilt, obj, a };
  });

  // Reflective floor + warm pool of light under the front item
  const floor = mesh(new THREE.CircleGeometry(R + 3, 96), new THREE.MeshStandardMaterial({ color: 0x0b0a09, metalness: 0.7, roughness: 0.3 }), 0, -1.25, 0);
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(231,206,150,.55)'); gr.addColorStop(.4, 'rgba(198,161,91,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const pool = mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, -1.24, R);
  pool.rotation.x = -Math.PI / 2; scene.add(pool);

  // Floating gold particles
  const PN = mobile ? 110 : 260;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(PN * 3), vel = new Float32Array(PN);
  for (let i = 0; i < PN; i++) { pos[i * 3] = (Math.random() - 0.5) * 9; pos[i * 3 + 1] = Math.random() * 4 - 1.3; pos[i * 3 + 2] = R + (Math.random() - 0.5) * 6; vel[i] = 0.05 + Math.random() * 0.12; }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sprite = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,205,1)'); gr.addColorStop(.35, 'rgba(231,206,150,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
  })();
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({ map: sprite, size: 0.07, color: 0xe7ce96, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(points);

  /* ---------------- Sizing ---------------- */
  let camDist = 5.4;
  const baseY = 0.25;
  const resize = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camDist = Math.max(5.4, 1.45 / (Math.tan(THREE.MathUtils.degToRad(16)) * camera.aspect));
    camera.updateProjectionMatrix();
    scene.fog = new THREE.Fog(0x0d0b08, camDist + 0.4, camDist + R + 2.2);
  };
  new ResizeObserver(resize).observe(canvas.parentElement);
  resize();

  /* ---------------- Input ---------------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, over: false };
  section.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = -(((e.clientY - r.top) / r.height) * 2 - 1);
    pointer.over = true;
  }, { passive: true });
  section.addEventListener('pointerleave', () => { pointer.tx = pointer.ty = 0; pointer.over = false; });

  /* ---------------- Loop ---------------- */
  let visible = false, angle = 0, last = performance.now(), autoT = 0, lastIdx = -1;
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) { last = performance.now(); requestAnimationFrame(tick); } }, { rootMargin: '100px' }).observe(section);

  const smooth = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

  // Adaptive quality: weak GPUs drop the pixel ratio instead of stuttering.
  let slowFrames = 0, dprLevel = renderer.getPixelRatio();
  const adapt = (dt) => {
    slowFrames = dt > 1 / 28 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 30 && dprLevel > 0.75) {
      dprLevel = Math.max(0.75, dprLevel - 0.25); slowFrames = 0;
      renderer.setPixelRatio(dprLevel); resize();
    }
  };

  function tick(now) {
    if (!visible) return;
    const dt = Math.min(0.2, (now - last) / 1000); last = now;
    adapt(dt);
    const t = now / 1000;

    // Scroll progress → carousel angle. Without GSAP the carousel walks by itself.
    let p = MB.toolsProgress || 0;
    if (MB.noGsap) {
      autoT += dt;
      p = ((Math.floor(autoT / 3.5) % N) + Math.min(1, (autoT % 3.5) / 1.2)) / (N - 1);
      if (p > 1) p = 0;
      const idx = Math.min(N - 1, Math.round(p * (N - 1)));
      if (idx !== lastIdx && MB.setTool) { MB.setTool(idx, p); lastIdx = idx; }
    }
    const target = p * (N - 1) * STEP;
    angle = smooth(angle, target, MB.reduced ? 20 : 5, dt);
    ring.rotation.y = -angle;

    pointer.x = smooth(pointer.x, pointer.tx, 4, dt);
    pointer.y = smooth(pointer.y, pointer.ty, 4, dt);

    items.forEach((it, k) => {
      let diff = ((it.a - angle) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      const front = Math.max(0, Math.cos(diff));                 // 1 at the front, 0 at the sides
      const s = 0.42 + 0.58 * Math.pow(front, 3);
      it.holder.scale.setScalar(s);
      it.holder.position.y = Math.sin(t * 0.9 + k) * 0.05 + (1 - front) * -0.1;
      (it.obj.userData.spinTarget || it.obj).rotation.y += dt * (it.obj.userData.spin || 0.3) * (MB.reduced ? 0 : 1);
      const f3 = Math.pow(front, 4);
      it.tilt.rotation.x = smooth(it.tilt.rotation.x, -pointer.y * 0.35 * f3, 6, dt);
      it.tilt.rotation.z = smooth(it.tilt.rotation.z, -pointer.x * 0.22 * f3, 6, dt);
    });

    // particles drift upward
    const a = pGeo.attributes.position.array;
    for (let i = 0; i < PN; i++) { a[i * 3 + 1] += vel[i] * dt; a[i * 3] += Math.sin(t + i) * 0.0015; if (a[i * 3 + 1] > 2.8) a[i * 3 + 1] = -1.3; }
    pGeo.attributes.position.needsUpdate = true;

    stripe.offset.y -= dt * 0.18;

    camera.position.set(pointer.x * 0.45, baseY + pointer.y * 0.22, R + camDist);
    camera.lookAt(0, 0.05, R - 0.4);

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  // First frame right away (also gives the reduced-motion mode a still composition)
  visible = true; requestAnimationFrame(tick);
  setTimeout(() => { const r = section.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) visible = false; }, 300);

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); showFallback(); });
}
