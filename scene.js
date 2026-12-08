/* =========================================================
   Rodrigo Salgados · cena 3D procedural
   100 salgados (coxinha, bolinha e kibe) flutuam e caem numa caixa
   de papelão conforme o scroll: a caixa cheia é um cento.
   Sem GLB: geometria de revolução + ruído, texturas em canvas.
   ========================================================= */
import * as THREE from 'three';

const TOTAL = 100;

/* ---------- ruído 3D barato para deformar as massas ---------- */
const hash = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const smooth = (t) => t * t * (3 - 2 * t);
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), xf), l(c(0, 1, 0), c(1, 1, 0), xf), yf),
    l(l(c(0, 0, 1), c(1, 0, 1), xf), l(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf,
  );
}

function bumpify(geo, amp, freq) {
  geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const d = (noise3(x * freq, y * freq, z * freq) - 0.5) * 2 * amp
      + (noise3(x * freq * 3.1, y * freq * 3.1, z * freq * 3.1) - 0.5) * amp * 0.5;
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d);
  }
  geo.computeVertexNormals();
  geo.center();
  return geo;
}

function coxinhaGeometry(seg) {
  const pts = [];
  const N = 30, H = 1.55, R = 0.62, u0 = 0.32;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    let r;
    if (u < u0) r = R * Math.sqrt(Math.max(0, 1 - ((u0 - u) / u0) ** 2));
    else r = R * Math.max(0, 1 - ((u - u0) / (1 - u0)) ** 1.7) ** 1.15;
    pts.push(new THREE.Vector2(Math.max(r, i === 0 || i === N ? 0 : 0.002), u * H));
  }
  return bumpify(new THREE.LatheGeometry(pts, seg), 0.035, 2.4);
}

function bolinhaGeometry(detail) {
  const g = new THREE.IcosahedronGeometry(0.46, detail);
  g.scale(1, 0.92, 1);
  return bumpify(g, 0.03, 3);
}

function kibeGeometry(seg) {
  const pts = [];
  const N = 24, L = 1.5;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    pts.push(new THREE.Vector2(0.4 * Math.sin(Math.PI * u) ** 0.72 + 0.0005, u * L));
  }
  const g = new THREE.LatheGeometry(pts, seg);
  g.rotateZ(Math.PI / 2);
  return bumpify(g, 0.03, 2.6);
}

/* ---------- texturas em canvas ---------- */
function crumbTextures(size) {
  const make = () => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    return [c, c.getContext('2d')];
  };
  const rnd = mulberry(7);
  const [cb, b] = make();
  b.fillStyle = '#7a7a7a';
  b.fillRect(0, 0, size, size);
  const [cc, k] = make();
  k.fillStyle = '#ffffff';
  k.fillRect(0, 0, size, size);
  const dots = size * size * 0.06;
  for (let i = 0; i < dots; i++) {
    const x = rnd() * size, y = rnd() * size, r = 0.5 + rnd() * 2.2;
    const v = Math.floor(70 + rnd() * 185);
    b.fillStyle = `rgb(${v},${v},${v})`;
    b.beginPath(); b.arc(x, y, r, 0, Math.PI * 2); b.fill();
    if (rnd() < 0.35) {
      k.fillStyle = rnd() < 0.55 ? `rgba(120,55,10,${0.18 + rnd() * 0.3})` : `rgba(255,236,190,${0.25 + rnd() * 0.35})`;
      k.beginPath(); k.arc(x, y, r * 0.9, 0, Math.PI * 2); k.fill();
    }
  }
  const bump = new THREE.CanvasTexture(cb);
  const color = new THREE.CanvasTexture(cc);
  color.colorSpace = THREE.SRGBColorSpace;
  for (const t of [bump, color]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    t.anisotropy = 4;
  }
  return { bump, color };
}

function kraftTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const rnd = mulberry(3);
  g.fillStyle = '#c2925c';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = rnd() < 0.5 ? 'rgba(90,50,20,.10)' : 'rgba(255,230,190,.10)';
    g.lineWidth = 0.6 + rnd();
    const x = rnd() * 256, y = rnd() * 256, l = 6 + rnd() * 22, a = (rnd() - 0.5) * 0.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,.75)');
  grd.addColorStop(0.55, 'rgba(0,0,0,.35)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- partículas: vapor e farinha ---------- */
const particleVS = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  uniform float uRise;
  attribute float aSeed;
  attribute float aSize;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float life = fract(uTime * (0.05 + aSeed * 0.05) + aSeed);
    p.y += life * uRise;
    p.x += sin(uTime * 0.6 + aSeed * 31.0 + life * 4.0) * 0.45 * life;
    p.z += cos(uTime * 0.5 + aSeed * 17.0) * 0.3 * life;
    vAlpha = smoothstep(0.0, 0.15, life) * (1.0 - smoothstep(0.55, 1.0, life));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixel * (1.0 + life * 1.4) * (30.0 / -mv.z);
  }
`;
const particleFS = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * vAlpha * uOpacity);
  }
`;

function makeParticles({ count, box, rise, size, color, opacity, seed }) {
  const rnd = mulberry(seed);
  const pos = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rnd() - 0.5) * box.x;
    pos[i * 3 + 1] = box.y0 + rnd() * box.y;
    pos[i * 3 + 2] = (rnd() - 0.5) * box.z;
    seeds[i] = rnd();
    sizes[i] = size * (0.5 + rnd());
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: particleVS,
    fragmentShader: particleFS,
    uniforms: {
      uTime: { value: 0 },
      uPixel: { value: 1 },
      uRise: { value: rise },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

/* ========================================================= */
export function createSalgadoScene(canvas, { mobile = false, lowPower = false, reducedMotion = false } = {}) {
  const light = mobile || lowPower;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !light, alpha: true, powerPreference: 'high-performance' });
  const maxDpr = mobile ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  const root = new THREE.Group();
  scene.add(root);

  /* luzes */
  scene.add(new THREE.HemisphereLight(0xffe2b8, 0x3a1d0e, 1.25));
  const key = new THREE.DirectionalLight(0xfff0d6, 2.6);
  key.position.set(6, 14, 9);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a2a, 2.2);
  rim.position.set(-9, 5, -7);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffc27a, 0.6);
  fill.position.set(-4, 2, 10);
  scene.add(fill);

  /* materiais */
  const crumbs = crumbTextures(light ? 256 : 512);
  const fried = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: crumbs.color,
    bumpMap: crumbs.bump,
    bumpScale: light ? 1.6 : 2.4,
    roughness: 0.66,
    metalness: 0,
  });
  const kraft = kraftTexture();
  const boxMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: kraft, roughness: 0.92 });
  const linerMat = new THREE.MeshStandardMaterial({ color: 0xf4e7d2, roughness: 0.95 });

  /* tipos de salgado */
  const seg = light ? 20 : 32;
  const types = [
    { geo: coxinhaGeometry(seg), color: new THREE.Color('#e3973a'), rest: 0.56, n: 34 },
    { geo: bolinhaGeometry(light ? 2 : 3), color: new THREE.Color('#f0b350'), rest: 0.42, n: 33 },
    { geo: kibeGeometry(seg), color: new THREE.Color('#a95e27'), rest: 0.38, n: 33 },
  ];

  /* caixa de papelão */
  const BW = 11.2, BD = 7.9, BH = 1.7, T = 0.18;
  const box = new THREE.Group();
  const boxGeos = [];
  const addPart = (w, h, d, x, y, z, mat = boxMat) => {
    const g = new THREE.BoxGeometry(w, h, d);
    boxGeos.push(g);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    box.add(m);
  };
  addPart(BW, T, BD, 0, -T / 2, 0);
  addPart(BW, BH, T, 0, BH / 2, BD / 2 - T / 2);
  addPart(BW, BH, T, 0, BH / 2, -BD / 2 + T / 2);
  addPart(T, BH, BD - 2 * T, BW / 2 - T / 2, BH / 2, 0);
  addPart(T, BH, BD - 2 * T, -BW / 2 + T / 2, BH / 2, 0);
  addPart(BW - 2 * T - 0.06, 0.02, BD - 2 * T - 0.06, 0, 0.012, 0, linerMat);
  kraft.repeat.set(3, 1);
  const shadowTex = shadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(BW * 1.55, BD * 1.65);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.85 });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -T - 0.02;
  box.add(shadow);
  root.add(box);

  /* vagas dentro da caixa: 70 no fundo + 30 por cima = um cento */
  const rnd = mulberry(42);
  const slots = [];
  const cols = 10, rows = 7;
  const sx = (BW - 2 * T - 0.6) / cols, sz = (BD - 2 * T - 0.6) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      slots.push({
        x: (c - (cols - 1) / 2) * sx + (rnd() - 0.5) * 0.22,
        z: (r - (rows - 1) / 2) * sz + (rnd() - 0.5) * 0.22,
        layer: 0,
      });
    }
  }
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      slots.push({
        x: (c - 2.5) * sx * 1.35 + (rnd() - 0.5) * 0.5,
        z: (r - 2) * sz * 1.2 + (rnd() - 0.5) * 0.5,
        layer: 1,
      });
    }
  }
  // embaralha as vagas de cada camada
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bottom = shuffle(slots.filter((s) => s.layer === 0));
  const top = shuffle(slots.filter((s) => s.layer === 1));
  const ordered = [...bottom, ...top];

  // tipo de cada salgado, misturado
  const typeOf = shuffle([...Array(TOTAL)].map((_, i) => (i < types[0].n ? 0 : i < types[0].n + types[1].n ? 1 : 2)));

  const items = [];
  const meshes = types.map((t) => {
    const m = new THREE.InstancedMesh(t.geo, fried, t.n);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    root.add(m);
    t.used = 0;
    return m;
  });

  const tmpE = new THREE.Euler();
  for (let i = 0; i < TOTAL; i++) {
    const ti = typeOf[i];
    const t = types[ti];
    const slot = ordered[i];
    const idx = t.used++;
    const restQ = new THREE.Quaternion();
    const yaw = rnd() * Math.PI * 2;
    if (ti === 0) tmpE.set(0, yaw, Math.PI / 2 + (rnd() - 0.5) * 0.5, 'YXZ');
    else if (ti === 1) tmpE.set(rnd() * 6, rnd() * 6, rnd() * 6);
    else tmpE.set((rnd() - 0.5) * 0.4, yaw, (rnd() - 0.5) * 0.2, 'YXZ');
    restQ.setFromEuler(tmpE);

    // nuvem inicial: um anel achatado acima da caixa
    const a = rnd() * Math.PI * 2;
    const rad = 2.2 + Math.sqrt(rnd()) * 5.2;
    const start = mobile
      ? new THREE.Vector3(Math.cos(a) * rad * 0.62, 4.4 + (rnd() - 0.5) * 3.2, Math.sin(a) * rad * 0.6)
      : new THREE.Vector3(Math.cos(a) * rad * 0.95 + 0.6, 5.4 + (rnd() - 0.5) * 4.4, Math.sin(a) * rad * 0.7);

    const tint = t.color.clone().offsetHSL((rnd() - 0.5) * 0.02, (rnd() - 0.5) * 0.08, (rnd() - 0.5) * 0.07);
    meshes[ti].setColorAt(idx, tint);

    items.push({
      mesh: meshes[ti], idx, start,
      target: new THREE.Vector3(slot.x, t.rest + slot.layer * 0.72 + (rnd() - 0.5) * 0.06, slot.z),
      restQ,
      axis: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(),
      spin: 0.25 + rnd() * 0.5,
      phase: rnd() * Math.PI * 2,
      delay: 0.06 + 0.64 * (i / TOTAL) + (rnd() - 0.5) * 0.02,
      scale: 0.94 + rnd() * 0.12,
    });
  }
  meshes.forEach((m) => { if (m.instanceColor) m.instanceColor.needsUpdate = true; });

  /* partículas */
  const flour = makeParticles({
    count: light ? 90 : 260, box: { x: 26, y: 14, z: 16, y0: -2 }, rise: 2.5,
    size: 0.9, color: '#ffe9c4', opacity: 0.55, seed: 11,
  });
  const steam = makeParticles({
    count: light ? 26 : 60, box: { x: BW * 0.7, y: 0.4, z: BD * 0.6, y0: 1.4 }, rise: 6.5,
    size: 10, color: '#fff6ea', opacity: 0, seed: 5,
  });
  root.add(flour, steam);

  /* estado */
  let progress = 0;
  let px = 0, py = 0, tx = 0, ty = 0;
  let width = 1, height = 1;
  let elapsed = 0;
  let landed = 0;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qSpin = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const look = new THREE.Vector3();
  const camDir0 = new THREE.Vector3(0, 0.42, 1).normalize();
  const camDir1 = new THREE.Vector3(0, 1.45, 1).normalize();
  const camDir = new THREE.Vector3();
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const easeOut = (t) => 1 - (1 - t) ** 3;
  const clamp01 = (t) => Math.min(1, Math.max(0, t));

  function layout() {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const narrow = camera.aspect < 0.9;
    // desktop: cena desloca para a direita (texto à esquerda); mobile: para baixo
    if (narrow) camera.setViewOffset(width, height, 0, -height * 0.26, width, height);
    else camera.setViewOffset(width, height, -width * 0.21, 0, width, height);
    camera.updateProjectionMatrix();
    const pr = renderer.getPixelRatio();
    flour.material.uniforms.uPixel.value = pr;
    steam.material.uniforms.uPixel.value = pr;
  }

  function updateCamera() {
    const p = easeInOut(clamp01(progress));
    const aspect = camera.aspect;
    const narrow = aspect < 0.9;
    const fit = narrow ? 12.5 / (0.63 * aspect) : 15 / (0.63 * aspect * 0.62);
    const dist = Math.max(22, fit) * (1 - 0.1 * p);
    camDir.copy(camDir0).lerp(camDir1, p).normalize();
    look.set(0, 3.4 * (1 - p) + 0.3 * p, 0);
    camera.position.copy(look).addScaledVector(camDir, dist);
    camera.lookAt(look);
  }

  function updateItems() {
    let n = 0;
    for (const it of items) {
      const k = clamp01((progress - it.delay) / 0.15);
      if (k >= 1) n++;
      const e = easeInOut(k);
      // flutuando
      const bob = Math.sin(elapsed * 0.9 + it.phase) * 0.22 * (1 - e);
      v.copy(it.start).lerp(it.target, e);
      v.y += bob + Math.sin(Math.PI * k) * 1.6;
      qSpin.setFromAxisAngle(it.axis, elapsed * it.spin + it.phase);
      q.copy(qSpin).slerp(it.restQ, easeOut(k));
      s.setScalar(it.scale);
      m4.compose(v, q, s);
      it.mesh.setMatrixAt(it.idx, m4);
    }
    meshes.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    landed = n;
  }

  function render(dt = 0) {
    elapsed += dt;
    px += (tx - px) * 0.06;
    py += (ty - py) * 0.06;
    root.rotation.y = -0.18 + px * 0.16 + Math.sin(elapsed * 0.12) * 0.03;
    root.rotation.x = py * 0.04;
    updateItems();
    updateCamera();
    flour.material.uniforms.uTime.value = elapsed;
    steam.material.uniforms.uTime.value = elapsed;
    steam.material.uniforms.uOpacity.value = 0.45 * clamp01((progress - 0.72) / 0.2);
    renderer.render(scene, camera);
  }

  layout();
  if (reducedMotion) {
    progress = 1;
    elapsed = 4;
  }
  render(0);

  return {
    get landed() { return landed; },
    total: TOTAL,
    setProgress(p) { progress = p; },
    setPointer(x, y) { tx = x; ty = y; },
    resize() { layout(); render(0); },
    frame(dt) { render(Math.min(dt, 0.05)); },
    dispose() {
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            Object.values(m).forEach((val) => { if (val && val.isTexture) val.dispose(); });
            m.dispose();
          });
        }
      });
      boxGeos.forEach((g) => g.dispose());
      types.forEach((t) => t.geo.dispose());
      meshes.forEach((m) => m.dispose());
      [crumbs.bump, crumbs.color, kraft, shadowTex].forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
