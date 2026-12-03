import * as THREE from './three.module.min.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a);
let seed = 7; const srand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- procedural textures ---------- */
function gradientTexture(top, bottom, w = 8, h = 512) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function stoneTexture(base = '#d9cab2', size = 512) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${srand() > .5 ? '90,70,50' : '255,250,240'},${srand() * .12})`; const r = srand() * 2.2 + .3; g.fillRect(srand() * size, srand() * size, r, r); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(110,88,64,${.1 + srand() * .2})`; g.beginPath(); g.ellipse(srand() * size, srand() * size, srand() * 9 + 2, srand() * 2 + .6, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(150,125,95,${.05 + srand() * .08})`; g.lineWidth = srand() * 5 + 1; g.beginPath(); const y = srand() * size; g.moveTo(0, y); g.bezierCurveTo(size * .3, y + srand() * 20, size * .6, y - srand() * 20, size, y + srand() * 10); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, 'rgba(50,36,26,.55)'); gr.addColorStop(.5, 'rgba(50,36,26,.22)'); gr.addColorStop(1, 'rgba(50,36,26,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}
async function labelTexture() {
  try { await document.fonts.load('400 80px "Cormorant Garamond"'); await document.fonts.load('400 30px Jost'); } catch (e) {}
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#f4ede1'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(120,100,80,${srand() * .05})`; g.fillRect(srand() * W, srand() * H, 2, 2); }
  g.strokeStyle = '#b89968'; g.lineWidth = 2; g.strokeRect(40, 40, W - 80, H - 80);
  g.fillStyle = '#40342D'; g.textAlign = 'center';
  g.font = '400 98px "Cormorant Garamond", Georgia, serif'; if ('letterSpacing' in g) g.letterSpacing = '18px';
  g.fillText('LUMIÈRE', W / 2 + 9, 235);
  g.font = '400 30px Jost, Arial, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '8px';
  g.fillText('GLOW SERUM', W / 2 + 4, 305);
  g.fillStyle = '#9b8052'; g.fillRect(W / 2 - 40, 335, 80, 2);
  g.fillStyle = '#40342D'; g.font = '300 24px Jost, Arial, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '5px';
  g.fillText('VITAMIN C RADIANCE', W / 2 + 2, 385); g.fillText('30 ML · 1.0 FL OZ', W / 2 + 2, 425);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- environment (studio softboxes for reflections) ---------- */
function makeEnv(renderer, room = 0xcdbca2, boost = 1) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(34, 22, 34), new THREE.MeshBasicMaterial({ color: room, side: THREE.BackSide })));
  const sb = (w, h, x, y, z, i, col = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i * boost), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  sb(7, 15, -11, 3, 7, 7); sb(4, 13, 11, 3, 4, 5, 0xfff0d8); sb(18, 5, 0, 11, 0, 5); sb(16, 4, 2, 1, -14, 3.5, 0xf0e2c8); sb(5, 5, 6, 6, 11, 3);
  const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromScene(s, 0.035); pm.dispose(); return rt.texture;
}

/* ---------- bottle ---------- */
export function buildBottle(labelTex) {
  const g = new THREE.Group(); g.name = 'bottle';
  const pts = [[0, 0], [.5, 0], [.58, .03], [.62, .12], [.62, 2.0], [.58, 2.2], [.44, 2.36], [.28, 2.5], [.23, 2.62], [.23, 2.8], [0, 2.8]].map(p => new THREE.Vector2(p[0], p[1]));
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.03, transmission: 1, thickness: 1.1, ior: 1.5, envMapIntensity: 1.0, attenuationColor: new THREE.Color(0xd9a24a), attenuationDistance: 1.4, clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), glass); body.name = 'glass'; g.add(body);
  // liquid
  const lp = [[0, .16], [.5, .16], [.54, .22], [.54, 1.95], [.5, 2.08], [.38, 2.2], [0, 2.2]].map(p => new THREE.Vector2(p[0], p[1]));
  const liquidMat = new THREE.MeshPhysicalMaterial({ color: 0xc9892e, transparent: true, opacity: 0.93, roughness: 0.08, clearcoat: 1, envMapIntensity: 0.9, emissive: 0x7a4a12, emissiveIntensity: 0.35 });
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(lp, 64), liquidMat); liquid.name = 'liquid'; g.add(liquid);
  // dropper tube
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.07, .06, 2.1, 24), new THREE.MeshPhysicalMaterial({ color: 0xfff6e6, transparent: true, opacity: 0.45, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.5 }));
  tube.position.y = 1.35; g.add(tube);
  // collar (champagne metal)
  const metal = new THREE.MeshStandardMaterial({ color: 0xc9ae88, metalness: 1, roughness: 0.22, envMapIntensity: 1.7 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.31, .33, .5, 64), metal); collar.position.y = 2.95; collar.name = 'cap'; g.add(collar);
  [2.74, 3.17].forEach(y => { const r = new THREE.Mesh(new THREE.TorusGeometry(.325, .028, 16, 64), metal); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); });
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .06, 64), new THREE.MeshStandardMaterial({ color: 0x40342d, metalness: .3, roughness: .4 })); ring.position.y = 2.82; g.add(ring);
  // bulb
  const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .62, 12, 32), new THREE.MeshPhysicalMaterial({ color: 0xf5eee2, roughness: 0.5, sheen: 1, sheenColor: new THREE.Color(0xffffff), envMapIntensity: .8 }));
  bulb.position.y = 3.72; bulb.name = 'bulb'; g.add(bulb);
  // label
  if (labelTex) {
    const len = 2.0, lab = new THREE.Mesh(new THREE.CylinderGeometry(.632, .632, .98, 64, 1, true, -len / 2, len), new THREE.MeshStandardMaterial({ map: labelTex, roughness: .55, metalness: 0, envMapIntensity: .4 }));
    lab.position.y = 1.0; lab.name = 'label'; g.add(lab);
  }
  g.userData = { glass, liquidMat };
  return g;
}

function makeLeaf(len = 1.4, wid = .38, color = 0x8f9b7a, bend = .6) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(wid, len * .38, 0, len); s.quadraticCurveTo(-wid, len * .38, 0, 0);
  const geo = new THREE.ShapeGeometry(s, 16); const p = geo.attributes.position, cols = [];
  const c1 = new THREE.Color(color), c2 = new THREE.Color(color).multiplyScalar(.62);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / len; p.setZ(i, bend * y * y * len * .5 + Math.abs(p.getX(i)) * -.25); const c = c2.clone().lerp(c1, Math.min(1, y * 1.3)); cols.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: THREE.DoubleSide, envMapIntensity: .6 }));
}
function makeBranch(len, n, color) {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.15, len * .35, .05), new THREE.Vector3(.4, len * .7, 0), new THREE.Vector3(.85, len, .1)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .018, 6), new THREE.MeshStandardMaterial({ color: 0x6f7a5c, roughness: .7 })));
  for (let i = 0; i < n; i++) {
    const t = .18 + .8 * i / n, pt = curve.getPoint(t), side = i % 2 ? 1 : -1;
    const lf = makeLeaf(.62 - t * .22, .17, color, .4); lf.position.copy(pt);
    lf.rotation.set(-.4, 0, side * (1.0 + srand() * .3)); lf.rotation.order = 'ZXY'; g.add(lf);
  }
  const top = makeLeaf(.45, .13, color, .3); top.position.copy(curve.getPoint(1)); top.rotation.z = -.4; g.add(top);
  return g;
}

/* ---------- shared renderer plumbing ---------- */
function createRenderer(canvas) {
  try {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, matchMedia('(max-width: 900px)').matches ? 1.5 : 2));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.outputColorSpace = THREE.SRGBColorSpace;
    return r;
  } catch (e) { return null; }
}
function fit(renderer, camera, canvas, onResize) {
  const w = canvas.clientWidth || canvas.parentElement.clientWidth, h = canvas.clientHeight || canvas.parentElement.clientHeight;
  if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); onResize && onResize(camera.aspect);
}
function watchVisible(el, cb) { const io = new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { rootMargin: '120px' }); io.observe(el); }

/* ---------- HERO ---------- */
export async function initHero(canvas) {
  const renderer = createRenderer(canvas); if (!renderer) return null;
  const label = await labelTexture();
  const scene = new THREE.Scene(); scene.background = gradientTexture('#F6F1E9', '#E4D8C6');
  scene.environment = makeEnv(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 60); camera.position.set(0, 2.2, 14);
  const root = new THREE.Group(); scene.add(root);
  const parallax = new THREE.Group(); root.add(parallax);

  // lights
  scene.add(new THREE.HemisphereLight(0xfff3e0, 0xb8a58a, .7));
  const key = new THREE.DirectionalLight(0xfff0dc, 2.2); key.position.set(-5, 8, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xe9c897, 2.0); rim.position.set(6, 3, -5); scene.add(rim);

  // plinth
  const stoneMap = stoneTexture(); stoneMap.repeat.set(2, 1);
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneMap, bumpMap: stoneMap, bumpScale: 1.4, roughness: .85, color: 0xffffff });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.7, .6, 96), stoneMat); plinth.position.y = -.3; parallax.add(plinth);
  const plinthTop = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.55, .14, 96), stoneMat); plinthTop.position.y = .07; parallax.add(plinthTop);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.7, .3, 96), new THREE.MeshStandardMaterial({ map: stoneTexture('#cfbfa6'), roughness: .9 })); base2.position.y = -.75; parallax.add(base2);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .16; parallax.add(sh);
  const sh2 = sh.clone(); sh2.scale.set(2.6, 2.6, 1); sh2.position.y = -.59; sh2.material = sh.material.clone(); sh2.material.opacity = .6; parallax.add(sh2);

  // bottle
  const bottle = buildBottle(label); bottle.position.y = .15; parallax.add(bottle);

  // pebbles
  const mkStone = (x, z, sx, sy, sz, ry, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ map: stoneTexture(col), bumpMap: stoneTexture(col), bumpScale: 1, roughness: .8 })); m.scale.set(sx, sy, sz); m.position.set(x, -.6 + sy * .6, z); m.rotation.y = ry; parallax.add(m); return m; };
  const s1 = mkStone(-1.9, 1.5, .8, .38, .6, .6, '#cdbca2'); const s2 = mkStone(2.0, 1.1, .5, .26, .4, -.3, '#d9cbb4'); const s3 = mkStone(1.4, -1.7, .7, .45, .55, 1, '#c4b296');

  // glass forms
  const clearGlass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: .05, thickness: 1.2, ior: 1.45, envMapIntensity: 1.5, attenuationColor: new THREE.Color(0xdfe6d2), attenuationDistance: 2.2, clearcoat: 1 });
  const frosted = new THREE.MeshPhysicalMaterial({ color: 0xf4efe6, transmission: .92, roughness: .42, thickness: 1.5, ior: 1.4, envMapIntensity: 1.2 });
  const sageGlass = new THREE.MeshPhysicalMaterial({ color: 0xdfe5d3, transmission: 1, roughness: .08, thickness: 1.4, ior: 1.5, envMapIntensity: 1.4, attenuationColor: new THREE.Color(0xa6ad94), attenuationDistance: 1.6 });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.55, .2, 48, 160), clearGlass); ringA.position.set(-.1, 2.3, -1.6); ringA.rotation.set(.15, .35, 0); parallax.add(ringA);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, .42, 48, 96, Math.PI), frosted); arch.position.set(-2.6, -.45, .6); arch.rotation.set(0, .5, 0); parallax.add(arch);
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(.85, 5), sageGlass); blob.position.set(2.3, .65, .9); parallax.add(blob);
  const bp = blob.geometry.attributes.position, bo = bp.array.slice();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(.5, 3.2, 1.7), frosted); slab.position.set(2.9, 1.3, -1.2); slab.rotation.set(.05, -.5, .12); parallax.add(slab);

  // botanicals
  const leaves = [];
  const addBranch = (x, z, ry, len, n, scl = 1) => { const b = makeBranch(len, n, 0x8f9b7a); b.position.set(x, -.55, z); b.rotation.y = ry; b.scale.setScalar(scl); parallax.add(b); leaves.push(b); return b; };
  addBranch(-2.15, -.4, .5, 3.1, 10); addBranch(-1.5, -1.1, 1.0, 2.4, 8, .9); addBranch(2.3, -.8, 3.4, 2.7, 9, .95);
  const lf = [[-1.5, 1.1, .4], [1.5, 1.7, 2.6], [.4, 1.9, 1.4], [-.4, -1.8, 4.2]];
  lf.forEach(([x, z, r]) => { const l = makeLeaf(1.1, .3, 0x9aa584, .5); l.position.set(x, -.58, z); l.rotation.set(-1.25, 0, r); l.rotation.order = 'YXZ'; parallax.add(l); leaves.push(l); });

  // droplets
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0, thickness: .35, ior: 1.33, envMapIntensity: 1.8, clearcoat: 1 });
  const drops = [];
  const nd = window.innerWidth < 700 ? 9 : 16;
  for (let i = 0; i < nd; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(rand(.05, .16), 24, 16), dropMat);
    const a = rand(0, 6.28), r = rand(1.2, 3.4); m.userData = { a, r, y: rand(.4, 4.4), sp: rand(.2, .6), ph: rand(0, 6.28), s: m.geometry.parameters.radius };
    parallax.add(m); drops.push(m);
  }

  // state
  const st = { reveal: 0, scroll: 0, mx: 0, my: 0, cx: 0, cy: 0, visible: true };
  const resize = (aspect) => {
    const portrait = aspect < 1.05;
    root.position.set(portrait ? 0 : Math.min(2.7, 1.2 + aspect * .55), portrait ? .2 : -.4, 0);
    root.scale.setScalar(portrait ? Math.max(.7, .55 + aspect * .3) : 1);
    camera.position.z = portrait ? 15 : 14;
  };
  const ro = new ResizeObserver(() => fit(renderer, camera, canvas, resize)); ro.observe(canvas); fit(renderer, camera, canvas, resize);
  window.addEventListener('pointermove', e => { st.mx = (e.clientX / innerWidth - .5) * 2; st.my = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
  watchVisible(canvas, v => st.visible = v);
  const clock = new THREE.Clock(); let t = 0;
  const ease = x => 1 - Math.pow(1 - x, 3);

  function tick() {
    requestAnimationFrame(tick);
    if (!st.visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), .05); t += reduced ? 0 : dt;
    st.cx += (st.mx - st.cx) * .05; st.cy += (st.my - st.cy) * .05;
    const rv = ease(st.reveal), sc = st.scroll;
    bottle.rotation.y = (reduced ? .2 : t * .22) + (1 - rv) * -2.4 + st.cx * .5 + sc * 1.4;
    bottle.position.y = .15 + (1 - rv) * -1.6 + Math.sin(t * .9) * (reduced ? 0 : .06);
    bottle.scale.setScalar(.88 + rv * .12);
    parallax.rotation.y = st.cx * .16 + sc * .3; parallax.rotation.x = st.cy * .04;
    parallax.position.y = sc * 1.4;
    camera.position.x = st.cx * .5; camera.position.y = 2.2 - st.cy * .3 + sc * .6; camera.lookAt(0, 1.45, 0);
    const p = (a, b) => Math.min(1, Math.max(0, (rv - a) / (b - a)));
    ringA.scale.setScalar(.6 + .4 * ease(p(.1, .9))); ringA.rotation.z = t * .08; ringA.rotation.y = .35 + st.cx * .2 + Math.sin(t * .2) * .08;
    arch.position.y = -.45 - (1 - ease(p(.2, 1))) * 1.2; arch.scale.setScalar(ease(p(.2, 1)));
    slab.scale.setScalar(ease(p(.15, .9))); slab.rotation.y = -.5 + Math.sin(t * .15) * .06;
    blob.scale.setScalar(ease(p(.25, 1)));
    plinth.scale.set(ease(p(0, .5)), 1, ease(p(0, .5))); plinthTop.scale.copy(plinth.scale);
    // blob morph (liquid-inspired geometry)
    if (!reduced) {
      for (let i = 0; i < bp.count; i++) {
        const x = bo[i * 3], y = bo[i * 3 + 1], z = bo[i * 3 + 2];
        const d = 1 + .09 * Math.sin(x * 2.4 + t * .9) * Math.cos(y * 2.1 + t * .7) + .06 * Math.sin(z * 3 + t * 1.1);
        bp.setXYZ(i, x * d, y * d, z * d);
      } bp.needsUpdate = true; blob.geometry.computeVertexNormals();
    }
    leaves.forEach((l, i) => { const s = ease(p(.3 + i * .05, .95)); l.scale.setScalar(Math.max(.001, s)); if (!reduced) l.rotation.z += Math.sin(t * .8 + i) * .0007; });
    drops.forEach(d => { const u = d.userData; const a = u.a + t * u.sp * .12; d.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * u.sp * 2 + u.ph) * .18 - sc * 0.5, Math.sin(a) * u.r * .7); d.scale.setScalar(ease(p(.35, 1))); });
    renderer.render(scene, camera);
  }
  tick();
  return { state: st, setReveal: v => st.reveal = v, setScroll: v => st.scroll = v, setRevealState: st };
}

/* ---------- PRODUCT LAB ---------- */
const VIEWS = {
  front: { pos: [0, 2.1, 9.2], look: [0, 1.9, 0] },
  cap: { pos: [1.2, 4.1, 4.6], look: [0, 3.35, 0] },
  glass: { pos: [3.6, 1.6, 5.0], look: [0, 1.4, 0] },
  liquid: { pos: [0, 1.3, 4.8], look: [0, 1.3, 0] },
  base: { pos: [3.0, .45, 4.8], look: [0, .5, 0] }
};
export async function initLab(canvas) {
  const renderer = createRenderer(canvas); if (!renderer) return null;
  const label = await labelTexture();
  const scene = new THREE.Scene(); scene.background = gradientTexture('#5a483c', '#2a211d');
  scene.environment = makeEnv(renderer, 0x6b584a, 1.15);
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
  scene.add(new THREE.HemisphereLight(0xfff0dc, 0x2a211d, .5));
  const key = new THREE.DirectionalLight(0xfff0dc, 2.4); key.position.set(-5, 7, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9ae88, 2.6); rim.position.set(5, 3, -5); scene.add(rim);
  const holder = new THREE.Group(); scene.add(holder);
  const bottle = buildBottle(label); holder.add(bottle);
  // pedestal (champagne metal disc + dark stone)
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, .35, 96), new THREE.MeshStandardMaterial({ color: 0xc9ae88, metalness: 1, roughness: .28, envMapIntensity: 1.5 })); ped.position.y = -.18; scene.add(ped);
  const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.5, .3, 96), new THREE.MeshStandardMaterial({ map: stoneTexture('#6b584a'), roughness: .7 })); ped2.position.y = -.5; scene.add(ped2);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: .8 })); glow.rotation.x = -Math.PI / 2; glow.position.y = .005; scene.add(glow);
  const leaf = makeLeaf(1.2, .32, 0x9aa584, .5); leaf.position.set(-1.9, -.34, 1.1); leaf.rotation.set(-1.3, 0, .6); leaf.rotation.order = 'YXZ'; scene.add(leaf);
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0, thickness: .3, ior: 1.33, envMapIntensity: 1.6 });
  [[1.0, .1, 1.0, .09], [1.25, .08, .7, .06], [-1.1, .1, .8, .07]].forEach(([x, y, z, r]) => { const d = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), dropMat); d.position.set(x, y, z); scene.add(d); });

  const st = { visible: false, spin: !reduced, dragging: false, view: 'front', cur: { pos: new THREE.Vector3(...VIEWS.front.pos), look: new THREE.Vector3(...VIEWS.front.look) }, rotY: .5, rotX: 0, vel: 0 };
  const goal = { pos: new THREE.Vector3(...VIEWS.front.pos), look: new THREE.Vector3(...VIEWS.front.look) };
  const portraitAdj = () => (camera.aspect < .95 ? 1.18 : 1);
  const resize = () => {};
  const ro = new ResizeObserver(() => fit(renderer, camera, canvas, resize)); ro.observe(canvas); fit(renderer, camera, canvas, resize);
  watchVisible(canvas, v => st.visible = v);
  let lx = 0, ly = 0;
  canvas.addEventListener('pointerdown', e => { st.dragging = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!st.dragging) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; st.rotY += dx * .01; st.vel = dx * .01; st.rotX = Math.max(-.4, Math.min(.4, st.rotX + dy * .004)); });
  const up = () => { st.dragging = false; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { st.rotY -= .25; e.preventDefault(); } if (e.key === 'ArrowRight') { st.rotY += .25; e.preventDefault(); } if (e.key === 'ArrowUp') { st.rotX = Math.max(-.4, st.rotX - .08); e.preventDefault(); } if (e.key === 'ArrowDown') { st.rotX = Math.min(.4, st.rotX + .08); e.preventDefault(); } });
  const clock = new THREE.Clock(); let t = 0;
  function tick() {
    requestAnimationFrame(tick);
    if (!st.visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), .05); t += dt;
    if (!st.dragging && st.spin) st.rotY += dt * .35;
    if (!st.dragging && !st.spin) { st.rotY += st.vel; st.vel *= .94; }
    bottle.rotation.y += (st.rotY - bottle.rotation.y) * .12; bottle.rotation.x += (st.rotX - bottle.rotation.x) * .1;
    const k = reduced ? 1 : .06; const adj = portraitAdj();
    const gp = goal.pos.clone(); gp.z *= adj; if (st.view === 'front') gp.y *= 1;
    st.cur.pos.lerp(gp, k); st.cur.look.lerp(goal.look, k);
    camera.position.copy(st.cur.pos); camera.position.x += Math.sin(t * .5) * (reduced ? 0 : .08); camera.lookAt(st.cur.look);
    renderer.render(scene, camera);
  }
  tick();
  return {
    setView(v) { const d = VIEWS[v]; if (!d) return; st.view = v; goal.pos.set(...d.pos); goal.look.set(...d.look); },
    setSpin(b) { st.spin = b; }, get spin() { return st.spin; },
    reset() { st.rotY = .5; st.rotX = 0; st.vel = 0; this.setView('front'); }
  };
}
