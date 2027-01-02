import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const THEMES = [
  { bg: 0x82ccd9, floor: 0x6db9c9, rim: 0xdff8ff, key: 0xfff5e4, keyInt: 2.35 },
  { bg: 0x7bc6d1, floor: 0x62b1be, rim: 0xdbf5f7, key: 0xfff2dc, keyInt: 2.3  },
  { bg: 0xf4dec0, floor: 0xe6c79c, rim: 0xffecd2, key: 0xfff0cf, keyInt: 2.55 },
  { bg: 0x8f111a, floor: 0x6e0911, rim: 0xffa79c, key: 0xfff2e3, keyInt: 2.65 },
  { bg: 0xb4e0d8, floor: 0x91cdc2, rim: 0xeafffb, key: 0xfff9ef, keyInt: 2.3  },
  { bg: 0x82ccd9, floor: 0x6db9c9, rim: 0xdff8ff, key: 0xfff5e4, keyInt: 2.35 },
];

const STATIONS = [0, 12, 24, 36, 48, 60];

const CAMERA_DESKTOP = [
  { pos: [0.35, 3.85, 8.25], look: [-0.85, 0.78, 0.0] },
  { pos: [12.0, 5.25, 6.4],  look: [10.85, 0.38, 0.1] },
  { pos: [24.2, 4.35, 6.25], look: [22.8, 0.65, 0.08] },
  { pos: [36.0, 2.65, 9.55], look: [36.0, 0.55, 0.0] },
  { pos: [48.1, 3.05, 8.0],  look: [46.9, 0.78, 0.0] },
  { pos: [60.0, 2.25, 7.9],  look: [60.0, 1.55, 0.0] },
];

const CAMERA_MOBILE = [
  { pos: [0.2, 4.9, 9.6],   look: [0.0, 0.75, 0.0] },
  { pos: [12.0, 6.2, 7.2],  look: [12.0, 0.2, 0.2] },
  { pos: [24.0, 5.8, 7.2],  look: [24.0, 0.55, 0.2] },
  { pos: [36.0, 2.95, 13.4], look: [36.0, 0.05, 0.0] },
  { pos: [48.0, 3.6, 9.2],  look: [48.0, 0.65, 0.0] },
  { pos: [60.0, 2.35, 7.3], look: [60.0, 1.08, 0.0] },
];

const TIER_META = {
  mitha:  { idx: 0, lid: 0xd99622, oil: 0x7b2210, iris: 0xd48519, accent: '#b8720e', shu: '2,500 SHU',   name: 'MITHA',  sub: 'SWEET GARLIC CRISP' },
  mirch:  { idx: 1, lid: 0xb1111d, oil: 0x5c090e, iris: 0xc51621, accent: '#a80f1a', shu: '22,000 SHU',  name: 'MIRCH',  sub: 'GUNTUR CHILLI CRISP' },
  tabahi: { idx: 2, lid: 0x1e1314, oil: 0x360508, iris: 0x8f0d14, accent: '#231314', shu: '120,000 SHU', name: 'TABAHI', sub: 'BHUT SMOKE CRISP' },
};

const CUT_QUIPS = [
  'Still intact.',
  'Careful.',
  'Nice wrist work.',
  'Clean rings.',
  'Okay chef, relax.',
  'Seeds everywhere.',
  'Pure kitchen chaos.',
  'Fine dust achieved.',
];

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smoothstep(t) { return t * t * (3 - 2 * t); }

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function createJarLabelTexture({ name, sub, shu, accent }) {
  const w = 1024, h = 512;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fffcf5';
  ctx.fillRect(0, 0, w, h);
  const rand = mulberry32(name.length * 919);
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = `rgba(120, 40, 30, ${0.02 + rand() * 0.03})`;
    ctx.fillRect(rand() * w, rand() * h, 2, 2);
  }
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  roundRect(ctx, 32, 32, w - 64, h - 64, 34);
  ctx.stroke();
  ctx.lineWidth = 3;
  roundRect(ctx, 50, 50, w - 100, h - 100, 24);
  ctx.stroke();
  ctx.fillStyle = accent;
  [[78, 78], [w - 78, 78], [78, h - 78], [w - 78, h - 78]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  });
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('E-CART SMALL BATCH · 200G', w / 2, 98);
  ctx.font = '900 108px "Fraunces", Georgia, serif';
  ctx.fillText(name, w / 2, 318);
  ctx.fillStyle = accent;
  roundRect(ctx, w / 2 - 260, 386, 520, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#fffcf5';
  ctx.font = '700 22px "Space Mono", monospace';
  ctx.fillText(`${sub} · ${shu}`, w / 2, 413);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCrispCoreTexture(baseHex) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#' + baseHex.toString(16).padStart(6, '0');
  ctx.fillRect(0, 0, 512, 512);
  const rand = mulberry32(baseHex);
  for (let i = 0; i < 900; i++) {
    const r = rand();
    ctx.fillStyle = r < 0.55 ? (rand() > 0.5 ? '#c6241b' : '#850e0e') : r < 0.82 ? '#dfa853' : '#f5e2ba';
    ctx.save();
    ctx.translate(rand() * 512, rand() * 512);
    ctx.rotate(rand() * Math.PI);
    ctx.beginPath();
    ctx.ellipse(0, 0, 2 + rand() * 10, 2 + rand() * 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodBoardTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#c8925b';
  ctx.fillRect(0, 0, 1024, 512);
  const rand = mulberry32(4211);
  const planks = 7, ph = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const tone = (rand() - 0.5) * 26;
    ctx.fillStyle = `rgb(${198 + tone}, ${144 + tone * 0.72}, ${86 + tone * 0.45})`;
    ctx.fillRect(0, p * ph, 1024, ph);
    for (let g = 0; g < 18; g++) {
      ctx.strokeStyle = `rgba(92, 48, 18, ${0.06 + rand() * 0.08})`;
      ctx.lineWidth = 1 + rand() * 2;
      ctx.beginPath();
      const baseY = p * ph + (g / 18) * ph;
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= 1024; x += 64) ctx.lineTo(x, baseY + Math.sin(x * 0.008 + g + p) * 3.2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(72, 36, 14, 0.25)';
    ctx.fillRect(0, (p + 1) * ph - 2, 1024, 2);
  }
  for (let s = 0; s < 55; s++) {
    ctx.strokeStyle = `rgba(255, 228, 190, ${0.08 + rand() * 0.1})`;
    ctx.lineWidth = 1;
    const x = 180 + rand() * 660, y = 110 + rand() * 290;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rand() - 0.5) * 44, y + 60 + rand() * 80); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createSteamTexture() {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,250,242,0.58)');
  g.addColorStop(0.5, 'rgba(255,244,228,0.22)');
  g.addColorStop(1, 'rgba(255,240,220,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

function createTaperedChilliGeometry(length = 1.15, maxRadius = 0.14, curveAmp = 0.24) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-length * 0.5, 0, 0),
    new THREE.Vector3(-length * 0.16, curveAmp * 0.22, curveAmp * 0.18),
    new THREE.Vector3(length * 0.18, curveAmp * 0.12, -curveAmp * 0.12),
    new THREE.Vector3(length * 0.5, curveAmp * 0.42, curveAmp * 0.08),
  ]);
  const tubular = 22, radial = 12;
  const frames = curve.computeFrenetFrames(tubular, false);
  const positions = [], uvs = [], indices = [];
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    const pt = curve.getPointAt(t);
    const r = maxRadius * Math.pow(1 - t, 0.72) * (0.58 + 0.55 * Math.sin(Math.min(1, t * 2.5) * Math.PI * 0.5));
    const radius = i === tubular ? 0.008 : Math.max(0.01, r);
    const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const v = (j / radial) * Math.PI * 2;
      const sin = Math.sin(v), cos = -Math.cos(v);
      positions.push(
        pt.x + radius * (cos * N.x + sin * B.x),
        pt.y + radius * (cos * N.y + sin * B.y),
        pt.z + radius * (cos * N.z + sin * B.z)
      );
      uvs.push(t, j / radial);
    }
  }
  for (let i = 0; i < tubular; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = (i + 1) * (radial + 1) + j;
      const c = (i + 1) * (radial + 1) + (j + 1), d = i * (radial + 1) + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geo, start: curve.getPointAt(0), tangent: curve.getTangentAt(0) };
}

function createChilliMesh(scale = 1, hueShift = 0) {
  const group = new THREE.Group();
  const { geo, start, tangent } = createTaperedChilliGeometry(1.12 * scale, 0.135 * scale, 0.2 * scale);
  const color = new THREE.Color(0xc8161d);
  color.offsetHSL(hueShift, 0.04, hueShift * 0.6);
  const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, metalness: 0.02, clearcoat: 0.95, clearcoatRoughness: 0.12 }));
  body.castShadow = true; body.receiveShadow = true;
  group.add(body);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b6f2a, roughness: 0.56, metalness: 0.02 });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.115 * scale, 0.075 * scale, 10), stemMat);
  cap.position.copy(start).addScaledVector(tangent, -0.02 * scale);
  cap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent.clone().negate());
  cap.castShadow = true;
  group.add(cap);
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.14 * scale, 0.03 * scale),
    new THREE.Vector3(-0.08 * scale, 0.28 * scale, -0.03 * scale),
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 10, 0.022 * scale, 6, false), stemMat);
  stem.position.copy(cap.position); stem.quaternion.copy(cap.quaternion); stem.castShadow = true;
  group.add(stem);
  return group;
}

function createGarlicClove(scale = 1) {
  const geo = new THREE.SphereGeometry(0.18 * scale, 16, 12);
  geo.scale(0.82, 0.65, 1.35);
  const mesh = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xf4ead2, roughness: 0.42, clearcoat: 0.22 }));
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

function createStarAnise(scale = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x5c2c16, roughness: 0.72, metalness: 0.05 });
  for (let i = 0; i < 8; i++) {
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.08 * scale, 8, 6), mat);
    pod.scale.set(0.75, 0.52, 2.2);
    const a = (i / 8) * Math.PI * 2;
    pod.position.set(Math.cos(a) * 0.15 * scale, 0.02 * scale, Math.sin(a) * 0.15 * scale);
    pod.rotation.y = -a + Math.PI * 0.5;
    pod.castShadow = true;
    g.add(pod);
  }
  return g;
}

function createEyeRig(irisColor = 0xc51621, bezelColor = 0xa80f1a) {
  const rig = new THREE.Group();
  const pupils = [], lids = [];
  [-0.22, 0.22].forEach((xOffset) => {
    const socket = new THREE.Group();
    socket.position.set(xOffset, 0.075, 0);
    socket.add(new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.03, 12, 28), new THREE.MeshStandardMaterial({ color: bezelColor, roughness: 0.28, metalness: 0.08 })));
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.166, 24, 18), new THREE.MeshPhysicalMaterial({ color: 0xfffef9, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.04 }));
    sclera.scale.set(1, 1, 0.52);
    socket.add(sclera);
    const gaze = new THREE.Group();
    gaze.position.set(0, 0, 0.078);
    gaze.add(new THREE.Mesh(new THREE.CircleGeometry(0.088, 24), new THREE.MeshBasicMaterial({ color: irisColor })));
    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.052, 20), new THREE.MeshBasicMaterial({ color: 0x160708 }));
    pupil.position.z = 0.002;
    gaze.add(pupil);
    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.021, 14), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(-0.026, 0.026, 0.004);
    gaze.add(glint);
    socket.add(gaze);
    pupils.push(gaze);
    lids.push(socket);
    rig.add(socket);
  });
  rig.userData = { pupils, lids, blinkTimer: 1.5 + Math.random() * 3.0, blinkPhase: 0 };
  return rig;
}

function createJar({ id, name, sub, shu, lid, oil, iris, accent }) {
  const group = new THREE.Group();
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 1.58, 32), new THREE.MeshStandardMaterial({ map: createCrispCoreTexture(oil), roughness: 0.42, metalness: 0.05 }));
  core.position.y = 0.88;
  group.add(core);

  const topOil = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), new THREE.MeshPhysicalMaterial({ color: 0xb12314, roughness: 0.1, clearcoat: 1.0 }));
  topOil.rotation.x = -Math.PI / 2; topOil.position.y = 1.675;
  group.add(topOil);

  const profile = [
    new THREE.Vector2(0, 0), new THREE.Vector2(0.76, 0), new THREE.Vector2(0.86, 0.09),
    new THREE.Vector2(0.88, 0.25), new THREE.Vector2(0.88, 1.52), new THREE.Vector2(0.82, 1.76),
    new THREE.Vector2(0.68, 1.94), new THREE.Vector2(0.68, 2.08), new THREE.Vector2(0.62, 2.08), new THREE.Vector2(0.62, 1.92),
  ];
  const glass = new THREE.Mesh(new THREE.LatheGeometry(profile, 44), new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.06, transparent: true, opacity: 0.34,
    clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.8, depthWrite: false,
  }));
  glass.castShadow = true; glass.receiveShadow = true;
  group.add(glass);

  const lidGroup = new THREE.Group();
  lidGroup.position.y = 2.04;
  const lidMat = new THREE.MeshPhysicalMaterial({ color: lid, roughness: 0.22, metalness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.16 });
  const lidBase = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.38, 40), lidMat);
  lidBase.position.y = 0.12; lidBase.castShadow = true;
  lidGroup.add(lidBase);
  const lidTop = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.06, 40), lidMat);
  lidTop.position.y = 0.33;
  lidGroup.add(lidTop);
  const ribGeo = new THREE.BoxGeometry(0.032, 0.3, 0.035);
  const ribs = new THREE.InstancedMesh(ribGeo, lidMat, 26);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * 0.74, 0.12, Math.cos(a) * 0.74);
    dummy.rotation.set(0, a, 0); dummy.updateMatrix();
    ribs.setMatrixAt(i, dummy.matrix);
  }
  ribs.instanceMatrix.needsUpdate = true;
  lidGroup.add(ribs);
  group.add(lidGroup);

  const labelArc = Math.PI * 0.82;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.892, 0.892, 0.92, 36, 1, true, -labelArc / 2, labelArc),
    new THREE.MeshStandardMaterial({ map: createJarLabelTexture({ name, sub, shu, accent }), roughness: 0.42, metalness: 0.02 })
  );
  label.position.y = 0.95;
  group.add(label);

  const eyeRig = createEyeRig(iris, lid);
  eyeRig.position.set(0, 1.09, 0.895);
  group.add(eyeRig);

  group.userData = { tierId: id, eyeRig, lidGroup, glass };
  return group;
}

function createOilShaderMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uHeat: { value: 0 } },
    vertexShader: `
      uniform float uTime; uniform float uHeat;
      varying float vWave;
      void main() {
        vec2 c = uv - 0.5; float d = length(c);
        float amp = 0.012 + uHeat * 0.048;
        float speed = 2.0 + uHeat * 7.5;
        float w = sin(d * 28.0 - uTime * speed) * 0.5 + sin(c.x * 16.0 + uTime * speed * 0.6) * 0.35 + cos(c.y * 14.0 - uTime * speed * 0.5) * 0.25;
        vWave = w;
        vec3 pos = position;
        pos.z += w * amp * smoothstep(0.55, 0.05, d);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }`,
    fragmentShader: `
      uniform float uHeat; varying float vWave;
      void main() {
        vec3 coolOil = vec3(0.86, 0.62, 0.16);
        vec3 hotOil  = vec3(0.76, 0.24, 0.05);
        vec3 burnOil = vec3(0.24, 0.07, 0.04);
        vec3 base = mix(coolOil, hotOil, smoothstep(0.0, 0.72, uHeat));
        base = mix(base, burnOil, smoothstep(0.76, 1.0, uHeat));
        float spec = pow(max(0.0, vWave * 0.7 + 0.35), 4.0) * (0.38 + uHeat * 0.25);
        gl_FragColor = vec4(base + vec3(1.0, 0.92, 0.72) * spec, 0.94);
      }`,
    transparent: true,
  });
}

function createPairingDishes() {
  const dishes = {};
  // Fried egg
  const egg = new THREE.Group();
  const whiteGeo = new THREE.CylinderGeometry(0.96, 1.0, 0.09, 28);
  const pa = whiteGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i), z = pa.getZ(i);
    if (Math.hypot(x, z) > 0.6) {
      const a = Math.atan2(z, x), w = 1 + 0.13 * Math.sin(a * 5) + 0.07 * Math.cos(a * 8);
      pa.setX(i, x * w); pa.setZ(i, z * w);
    }
  }
  whiteGeo.computeVertexNormals();
  const eggWhite = new THREE.Mesh(whiteGeo, new THREE.MeshPhysicalMaterial({ color: 0xfffdf6, roughness: 0.24, clearcoat: 0.55 }));
  eggWhite.position.y = 0.05; eggWhite.castShadow = true; egg.add(eggWhite);
  const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xffa600, roughness: 0.08, clearcoat: 1.0 }));
  yolk.scale.set(1, 0.55, 1); yolk.position.set(0.12, 0.16, 0.04); yolk.castShadow = true; egg.add(yolk);
  for (let i = 0; i < 9; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055 + (i % 3) * 0.02, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xb5111a, roughness: 0.14, clearcoat: 0.9 }));
    const a = (i / 9) * Math.PI * 2;
    dot.scale.y = 0.4; dot.position.set(Math.cos(a) * (0.48 + (i % 2) * 0.15), 0.105, Math.sin(a) * 0.52); egg.add(dot);
  }
  dishes.egg = egg;

  // Maggi noodles
  const noodles = new THREE.Group();
  const nMat = new THREE.MeshStandardMaterial({ color: 0xe6a83a, roughness: 0.45 });
  for (let i = 0; i < 11; i++) {
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(i) * 0.6, 0.12 + (i % 4) * 0.09, Math.sin(i) * 0.55),
      new THREE.Vector3(Math.cos(i + 1.8) * 0.4, 0.36 + (i % 3) * 0.08, Math.sin(i + 1.4) * 0.3),
      new THREE.Vector3(Math.cos(i + 3.4) * 0.55, 0.18 + (i % 5) * 0.06, Math.sin(i + 3.0) * 0.5),
    ]), 18, 0.048, 8, false), nMat);
    tube.castShadow = true; noodles.add(tube);
  }
  const nSauce = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), new THREE.MeshPhysicalMaterial({ color: 0xb3141b, roughness: 0.15, clearcoat: 0.9 }));
  nSauce.scale.set(1.2, 0.4, 1.1); nSauce.position.set(0, 0.42, 0); noodles.add(nSauce);
  dishes.noodles = noodles;

  // Dosa roll
  const dosa = new THREE.Group();
  const crepe = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.9, 24), new THREE.MeshStandardMaterial({ color: 0xc98235, roughness: 0.62 }));
  crepe.rotation.z = Math.PI * 0.48; crepe.rotation.y = 0.28; crepe.position.set(-0.08, 0.38, -0.05); crepe.castShadow = true; dosa.add(crepe);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.28, 22), new THREE.MeshStandardMaterial({ color: 0xfffcf5, roughness: 0.28 }));
  cup.position.set(0.55, 0.14, 0.45); cup.castShadow = true; dosa.add(cup);
  const chutney = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), new THREE.MeshStandardMaterial({ color: 0xb6191e, roughness: 0.35 }));
  chutney.rotation.x = -Math.PI / 2; chutney.position.set(0.55, 0.285, 0.45); dosa.add(chutney);
  dishes.dosa = dosa;

  // Momos
  const momos = new THREE.Group();
  const mMat = new THREE.MeshPhysicalMaterial({ color: 0xf9f3e8, roughness: 0.38, clearcoat: 0.15 });
  [[-0.45, 0.22], [0.42, 0.18], [0.02, -0.45]].forEach(([x, z], idx) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), mMat);
    m.scale.set(1.15, 0.78, 0.85); m.position.set(x, 0.24, z); m.rotation.y = idx * 1.1; m.castShadow = true; momos.add(m);
  });
  const dip = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.18, 20), new THREE.MeshPhysicalMaterial({ color: 0xa80f1a, roughness: 0.18, clearcoat: 0.8 }));
  dip.position.set(0, 0.09, 0.26); momos.add(dip);
  dishes.momos = momos;

  // Rice
  const rice = new THREE.Group();
  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.76, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), new THREE.MeshStandardMaterial({ color: 0xfffef8, roughness: 0.78 }));
  mound.scale.set(1, 0.82, 1); mound.castShadow = true; rice.add(mound);
  const dollop = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0xa9121a, roughness: 0.14, clearcoat: 0.95 }));
  dollop.scale.set(1.15, 0.52, 1.0); dollop.position.set(0, 0.62, 0.06); rice.add(dollop);
  dishes.rice = rice;

  Object.values(dishes).forEach((d) => { d.visible = false; });
  dishes.egg.visible = true;
  return dishes;
}
export class MirchScene {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.cb = callbacks;
    this.scrollProgress = 0;
    this.smoothProgress = 0;
    this.mouse = new THREE.Vector2(0, 0);
    this.mouseSmooth = new THREE.Vector2(0, 0);
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.disposed = false;
    this.isVisible = true;

    this.cutCount = 0;
    this.boardChillies = [];
    this.flyingSlices = [];
    this.heat = 0;
    this.isHeating = false;
    this.selectedTier = 'mirch';
    this.currentPair = 'egg';
    this.jarHopVel = 0;
    this.jarHopY = 0;
    this.milkSplash = 0;
    this.eyeRigs = [];
    this.trayItems = [];

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2(-9, -9);

    this._initRenderer();
    this._initWorld();
    this._bindEvents();

    this._startTime = performance.now(); this._lastTime = this._startTime;
    this._raf = requestAnimationFrame(this._tick);
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    const isNarrow = window.innerWidth < 768;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(THEMES[0].bg);
    this.scene.fog = new THREE.Fog(THEMES[0].bg, 16, 42);

    this.camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.2, 80);
    this.currentLook = new THREE.Vector3(...CAMERA_DESKTOP[0].look);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose(); pmrem.dispose();

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a9aa5, 0.85);
    this.scene.add(this.hemi);

    this.keyLight = new THREE.DirectionalLight(THEMES[0].key, THEMES[0].keyInt);
    this.keyLight.position.set(5, 11, 7);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2; this.keyLight.shadow.camera.far = 30;
    const d = 8.5;
    this.keyLight.shadow.camera.left = -d; this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d; this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005; this.keyLight.shadow.normalBias = 0.03; this.keyLight.shadow.radius = 4;
    this.scene.add(this.keyLight); this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(THEMES[0].rim, 1.05);
    this.rimLight.position.set(-6, 5, -7);
    this.scene.add(this.rimLight); this.scene.add(this.rimLight.target);
  }

  _initWorld() {
    this.floorMat = new THREE.MeshStandardMaterial({ color: THEMES[0].floor, roughness: 0.72, metalness: 0.02 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 70), this.floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(30, 0, 0); floor.receiveShadow = true;
    this.scene.add(floor);

    this._buildStation0Hero();
    this._buildStation1Slice();
    this._buildStation2Temper();
    this._buildStation3Lineup();
    this._buildStation4Chaas();
    this._buildStation5Finale();
  }

  _buildStation0Hero() {
    const root = new THREE.Group(); root.position.set(STATIONS[0], 0, 0);
    const trayGroup = new THREE.Group(); trayGroup.rotation.y = -0.22;
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 3.05), new THREE.MeshPhysicalMaterial({ color: 0xfffaf0, roughness: 0.18, clearcoat: 0.9 }));
    base.position.y = 0.08; base.castShadow = true; base.receiveShadow = true;
    trayGroup.add(base);
    const rimMat = new THREE.MeshPhysicalMaterial({ color: 0xa80f1a, roughness: 0.2, clearcoat: 0.95 });
    const sideFB = new THREE.BoxGeometry(4.56, 0.24, 0.14);
    const sideLR = new THREE.BoxGeometry(0.14, 0.24, 3.18);
    [[0, 0.18, 1.52, sideFB], [0, 0.18, -1.52, sideFB], [2.22, 0.18, 0, sideLR], [-2.22, 0.18, 0, sideLR]].forEach(([x, y, z, g]) => {
      const w = new THREE.Mesh(g, rimMat); w.position.set(x, y, z); w.castShadow = true; trayGroup.add(w);
    });
    this.trayHitBox = base; root.add(trayGroup);

    const rand = mulberry32(2027);
    for (let i = 0; i < 20; i++) {
      const ch = createChilliMesh(0.76 + rand() * 0.42, (rand() - 0.5) * 0.03);
      const bx = (rand() - 0.5) * 3.1, bz = (rand() - 0.5) * 1.9, by = 0.28 + (i % 4) * 0.1;
      ch.position.set(bx, by, bz); ch.rotation.set((rand() - 0.5) * 0.6, rand() * Math.PI * 2, (rand() - 0.5) * 0.35);
      trayGroup.add(ch);
      this.trayItems.push({ mesh: ch, baseY: by, y: by, vy: 0, baseRx: ch.rotation.x, rx: ch.rotation.x, vr: 0 });
    }
    for (let i = 0; i < 7; i++) {
      const g = createGarlicClove(0.85 + rand() * 0.3);
      const bx = (rand() - 0.5) * 2.8, bz = (rand() - 0.5) * 1.6, by = 0.26 + rand() * 0.08;
      g.position.set(bx, by, bz); g.rotation.set(rand(), rand() * Math.PI, rand()); trayGroup.add(g);
      this.trayItems.push({ mesh: g, baseY: by, y: by, vy: 0, baseRx: g.rotation.x, rx: g.rotation.x, vr: 0 });
    }
    for (let i = 0; i < 3; i++) {
      const sa = createStarAnise(0.88);
      sa.position.set(-1.2 + i * 1.2 + (rand() - 0.5) * 0.4, 0.28, (rand() - 0.5) * 1.3); trayGroup.add(sa);
      this.trayItems.push({ mesh: sa, baseY: 0.28, y: 0.28, vy: 0, baseRx: 0, rx: 0, vr: 0 });
    }

    const heroJar = createJar({ id: 'hero', ...TIER_META.mirch });
    heroJar.position.set(1.55, 0, -1.65); heroJar.rotation.y = -0.35; heroJar.scale.setScalar(1.08);
    root.add(heroJar); this.heroJar = heroJar; this.eyeRigs.push(heroJar.userData.eyeRig);

    this.heroFloaters = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0x2d1610, roughness: 0.6 }), 28);
    this.heroFloaterData = [];
    for (let i = 0; i < 28; i++) this.heroFloaterData.push({ x: (rand() - 0.45) * 6.5, y: 1.0 + rand() * 3.0, z: (rand() - 0.5) * 4.0, s: 0.6 + rand() * 0.9, p: rand() * Math.PI * 2 });
    root.add(this.heroFloaters);
    this.scene.add(root);
  }

  _buildStation1Slice() {
    const root = new THREE.Group(); root.position.set(STATIONS[1], 0, 0);
    const board = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.34, 3.1), new THREE.MeshStandardMaterial({ map: createWoodBoardTexture(), roughness: 0.58, metalness: 0.02 }));
    board.position.set(0.3, 0.17, 0); board.castShadow = true; board.receiveShadow = true; root.add(board);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 10, 24), new THREE.MeshStandardMaterial({ color: 0xc99c3c, metalness: 0.85, roughness: 0.25 }));
    handle.rotation.x = Math.PI / 2; handle.position.set(3.08, 0.18, 0); root.add(handle);

    this.chilliGroup = new THREE.Group(); root.add(this.chilliGroup);
    this.slicePool = new THREE.Group(); root.add(this.slicePool);
    this._spawnBoardChillies();

    const knife = new THREE.Group();
    const bs = new THREE.Shape();
    bs.moveTo(0, 0); bs.lineTo(1.75, 0); bs.quadraticCurveTo(2.05, 0.18, 1.92, 0.52); bs.lineTo(0, 0.56); bs.closePath();
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bs, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: 0xe6ecf0, metalness: 0.92, roughness: 0.18 }));
    blade.position.set(-0.9, -0.25, -0.016); blade.castShadow = true; knife.add(blade);
    const kHandle = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 0.14), new THREE.MeshStandardMaterial({ color: 0x3b2114, roughness: 0.65 }));
    kHandle.position.set(-1.35, 0.18, 0); kHandle.castShadow = true; knife.add(kHandle);
    knife.rotation.y = Math.PI * 0.48; knife.rotation.z = -0.14; knife.position.set(0.3, 1.45, 0);
    this.knife = knife; this.knifeChop = 0; root.add(knife);
    this.scene.add(root);
  }

  _spawnBoardChillies() {
    this.chilliGroup.clear(); this.slicePool.clear();
    this.boardChillies = []; this.flyingSlices = [];
    for (let i = 0; i < 7; i++) {
      const ch = createChilliMesh(1.06, (i - 3) * 0.008);
      const x = -1.45 + i * 0.58;
      ch.position.set(x, 0.48, i % 2 === 0 ? -0.12 : 0.12);
      ch.rotation.y = Math.PI * 0.5 + (i % 2 === 0 ? 0.06 : -0.07);
      ch.userData = { index: i, sliced: false, x };
      this.chilliGroup.add(ch); this.boardChillies.push(ch);
    }
  }

  sliceChilliAt(index) {
    const ch = this.boardChillies[index];
    if (!ch || ch.userData.sliced) return false;
    ch.userData.sliced = true; ch.visible = false; this.knifeChop = 1.0;
    const ringGeo = new THREE.TorusGeometry(0.11, 0.042, 8, 16);
    const ringMat = new THREE.MeshPhysicalMaterial({ color: 0xc8161d, roughness: 0.2, clearcoat: 0.9 });
    const seedGeo = new THREE.SphereGeometry(0.032, 6, 5);
    const seedMat = new THREE.MeshStandardMaterial({ color: 0xf4dca4, roughness: 0.5 });
    for (let r = 0; r < 5; r++) {
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(ch.userData.x + (r - 2) * 0.06, 0.55, (r - 2) * 0.24);
      ring.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0); ring.castShadow = true;
      this.slicePool.add(ring);
      this.flyingSlices.push({ mesh: ring, vx: (Math.random() - 0.5) * 1.9, vy: 2.0 + Math.random() * 1.7, vz: (Math.random() - 0.5) * 2.1, rx: (Math.random() - 0.5) * 9, ry: (Math.random() - 0.5) * 9, floorY: 0.42 });
    }
    for (let s = 0; s < 4; s++) {
      const seed = new THREE.Mesh(seedGeo, seedMat);
      seed.position.set(ch.userData.x, 0.54, (Math.random() - 0.5) * 0.5);
      this.slicePool.add(seed);
      this.flyingSlices.push({ mesh: seed, vx: (Math.random() - 0.5) * 2.8, vy: 2.5 + Math.random() * 1.8, vz: (Math.random() - 0.5) * 2.8, rx: 4, ry: 6, floorY: 0.37 });
    }
    this.cutCount += 1;
    if (this.cb.onCut) this.cb.onCut(this.cutCount, CUT_QUIPS[Math.min(this.cutCount, CUT_QUIPS.length - 1)]);
    return true;
  }

  sliceNextChilli() {
    const idx = this.boardChillies.findIndex((c) => !c.userData.sliced);
    if (idx >= 0) this.sliceChilliAt(idx); else this.resetBoard();
  }

  resetBoard() {
    this._spawnBoardChillies();
    if (this.cb.onCut) this.cb.onCut(this.cutCount, 'Fresh chillies ready.');
  }

  _buildStation2Temper() {
    const root = new THREE.Group(); root.position.set(STATIONS[2], 0, 0);
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.85, 0.24, 36), new THREE.MeshStandardMaterial({ color: 0x262120, roughness: 0.55, metalness: 0.65 }));
    burner.position.y = 0.12; burner.receiveShadow = true; root.add(burner);
    this.flameMat = new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.16 });
    this.flameRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.12, 12, 36), this.flameMat);
    this.flameRing.rotation.x = Math.PI / 2; this.flameRing.position.y = 0.28; root.add(this.flameRing);

    const panProfile = [
      new THREE.Vector2(0, 0.25), new THREE.Vector2(1.0, 0.28), new THREE.Vector2(1.56, 0.62),
      new THREE.Vector2(1.78, 1.18), new THREE.Vector2(1.88, 1.24), new THREE.Vector2(1.8, 1.28),
      new THREE.Vector2(1.66, 1.15), new THREE.Vector2(1.42, 0.68), new THREE.Vector2(0.92, 0.36), new THREE.Vector2(0, 0.34),
    ];
    const pan = new THREE.Mesh(new THREE.LatheGeometry(panProfile, 48), new THREE.MeshStandardMaterial({ color: 0x201d1d, roughness: 0.58, metalness: 0.52 }));
    pan.castShadow = true; pan.receiveShadow = true; root.add(pan);
    const brass = new THREE.MeshStandardMaterial({ color: 0xd09e3e, metalness: 0.85, roughness: 0.25 });
    [-1.92, 1.92].forEach((hx) => {
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 10, 20, Math.PI), brass);
      h.position.set(hx, 1.15, 0); h.rotation.z = hx > 0 ? -Math.PI * 0.5 : Math.PI * 0.5; h.castShadow = true; root.add(h);
    });

    this.oilShaderMat = createOilShaderMaterial();
    const oilMesh = new THREE.Mesh(new THREE.CircleGeometry(1.56, 48), this.oilShaderMat);
    oilMesh.rotation.x = -Math.PI / 2; oilMesh.position.y = 0.94; root.add(oilMesh);

    this.garlicSlices = [];
    this.garlicMat = new THREE.MeshStandardMaterial({ color: 0xf7ecd0, roughness: 0.48 });
    const sliceGeo = new THREE.CylinderGeometry(0.18, 0.17, 0.04, 14);
    const rand = mulberry32(9001);
    for (let i = 0; i < 16; i++) {
      const sl = new THREE.Mesh(sliceGeo, this.garlicMat);
      const a = (i / 16) * Math.PI * 2 + rand() * 0.2, r = 0.25 + rand() * 0.95;
      sl.position.set(Math.cos(a) * r, 0.96, Math.sin(a) * r);
      sl.rotation.set((rand() - 0.5) * 0.18, rand() * Math.PI, (rand() - 0.5) * 0.18); root.add(sl);
      this.garlicSlices.push({ mesh: sl, a, r, speed: 0.22 + rand() * 0.25, bob: rand() * Math.PI * 2 });
    }

    this.bubbles = [];
    const bubGeo = new THREE.SphereGeometry(0.055, 8, 6);
    const bubMat = new THREE.MeshPhysicalMaterial({ color: 0xffdf99, roughness: 0.08, transparent: true, opacity: 0.65 });
    for (let i = 0; i < 20; i++) {
      const b = new THREE.Mesh(bubGeo, bubMat); root.add(b);
      this.bubbles.push({ mesh: b, phase: rand(), r: 0.2 + rand() * 1.05, a: rand() * Math.PI * 2 });
    }

    const steamTex = createSteamTexture();
    this.steamPuffs = [];
    for (let i = 0; i < 10; i++) {
      const sm = new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false });
      const sp = new THREE.Sprite(sm); sp.scale.setScalar(0.9 + rand() * 0.8); root.add(sp);
      this.steamPuffs.push({ sp, sm, phase: i / 10, x0: (rand() - 0.5) * 1.1 });
    }
    this.scene.add(root);
  }

  setHeating(active) { this.isHeating = !!active; }

  resetPan() {
    this.heat = 0; this.isHeating = false;
    if (this.cb.onHeat) this.cb.onHeat(0, 'Pale', 72);
  }

  _buildStation3Lineup() {
    const root = new THREE.Group(); root.position.set(STATIONS[3], 0, 0);
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.9, 0.22, 48), new THREE.MeshStandardMaterial({ color: 0x5c080f, roughness: 0.42, metalness: 0.12 }));
    riser.position.y = 0.11; riser.receiveShadow = true; root.add(riser);

    this.lineupJars = [];
    ['mitha', 'mirch', 'tabahi'].forEach((tierKey, idx) => {
      const jar = createJar({ id: tierKey, ...TIER_META[tierKey] });
      jar.position.set((idx - 1) * 2.45, 0.22, idx === 1 ? 0.65 : -0.35);
      root.add(jar); this.lineupJars.push(jar); this.eyeRigs.push(jar.userData.eyeRig);
    });

    this.orbitFlakes = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.065, 0), new THREE.MeshStandardMaterial({ color: 0xffd27a, roughness: 0.45 }), 32);
    this.orbitData = [];
    const rand = mulberry32(7733);
    for (let i = 0; i < 32; i++) this.orbitData.push({ a: (i / 32) * Math.PI * 2, r: 3.1 + rand() * 1.4, y: 0.6 + rand() * 2.4, s: 0.6 + rand() * 1.1 });
    root.add(this.orbitFlakes);
    this.scene.add(root);
  }

  selectTier(tierKey) { if (TIER_META[tierKey]) this.selectedTier = tierKey; }
  triggerBagHop() { this.jarHopVel = 3.8; }

  _buildStation4Chaas() {
    const root = new THREE.Group(); root.position.set(STATIONS[4], 0, 0);
    const gProfile = [
      new THREE.Vector2(0, 0), new THREE.Vector2(0.72, 0), new THREE.Vector2(0.84, 0.14),
      new THREE.Vector2(0.95, 2.25), new THREE.Vector2(0.88, 2.28), new THREE.Vector2(0.78, 0.2),
    ];
    const glass = new THREE.Mesh(new THREE.LatheGeometry(gProfile, 36), new THREE.MeshPhysicalMaterial({ color: 0xf4fffd, roughness: 0.06, transparent: true, opacity: 0.4, clearcoat: 1.0, envMapIntensity: 1.8, depthWrite: false }));
    glass.position.set(-1.1, 0, 0); glass.castShadow = true; root.add(glass);

    const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.72, 1.78, 32), new THREE.MeshPhysicalMaterial({ color: 0xfffcf2, roughness: 0.24, clearcoat: 0.65 }));
    milk.position.set(-1.1, 0.94, 0); root.add(milk); this.milkColumn = milk;

    const rand = mulberry32(3141);
    for (let i = 0; i < 12; i++) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.04), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x2d7344 : 0x5c361a, roughness: 0.7 }));
      const a = rand() * Math.PI * 2, r = rand() * 0.58;
      f.position.set(-1.1 + Math.cos(a) * r, 1.84, Math.sin(a) * r); f.rotation.y = rand() * Math.PI; root.add(f);
    }

    const pour = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.4, 3.65, 0.2), new THREE.Vector3(-1.75, 3.3, 0.12),
      new THREE.Vector3(-1.26, 2.58, 0.02), new THREE.Vector3(-1.1, 1.75, 0),
    ]), 28, 0.13, 14, false), new THREE.MeshPhysicalMaterial({ color: 0xfffdf8, roughness: 0.12, clearcoat: 0.95 }));
    pour.castShadow = true; root.add(pour);

    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.15, 0.14, 40), new THREE.MeshPhysicalMaterial({ color: 0xfffcf5, roughness: 0.2, clearcoat: 0.85 }));
    plate.position.set(1.25, 0.07, 0.35); plate.castShadow = true; plate.receiveShadow = true; root.add(plate);

    const dishAnchor = new THREE.Group(); dishAnchor.position.set(1.25, 0.13, 0.35); root.add(dishAnchor);
    this.pairingDishes = createPairingDishes();
    Object.values(this.pairingDishes).forEach((d) => dishAnchor.add(d));
    this.dishAnchor = dishAnchor;
    this.scene.add(root);
  }

  setPairing(pairKey) {
    if (!this.pairingDishes[pairKey]) return;
    this.currentPair = pairKey;
    Object.entries(this.pairingDishes).forEach(([k, g]) => { g.visible = k === pairKey; });
    this.milkSplash = 1.0;
  }

  triggerMilkSplash() { this.milkSplash = 1.4; }

  _buildStation5Finale() {
    const root = new THREE.Group(); root.position.set(STATIONS[5], 0, 0);
    const coaster = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.46, 0.1, 40), new THREE.MeshPhysicalMaterial({ color: 0xfffcf5, roughness: 0.2, clearcoat: 0.85 }));
    coaster.position.y = 0.05; coaster.receiveShadow = true; root.add(coaster);

    const finaleJar = createJar({ id: 'finale', ...TIER_META.mirch });
    finaleJar.position.set(0, 0.1, 0); finaleJar.scale.setScalar(1.16);
    root.add(finaleJar); this.finaleJar = finaleJar; this.eyeRigs.push(finaleJar.userData.eyeRig);

    const ch1 = createChilliMesh(0.75, 0.01); ch1.position.set(-1.35, 0.18, 0.55); ch1.rotation.y = 0.8; root.add(ch1);
    const ch2 = createChilliMesh(0.7, -0.01); ch2.position.set(1.3, 0.18, 0.45); ch2.rotation.y = -2.1; root.add(ch2);
    this.scene.add(root);
  }

  triggerTrayBang() {
    this.trayItems.forEach((it) => { it.vy = 2.6 + Math.random() * 2.5; it.vr = (Math.random() - 0.5) * 8; });
    this.jarHopVel = 3.2;
  }

  setScrollProgress(p) { this.scrollProgress = clamp(p, 0, 1); }

  _bindEvents() {
    this._onResize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2));
      this.renderer.setSize(w, h, false);
    };
    this._onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.mouse.set(nx, ny); this.pointerNDC.set(nx, ny);
      if (this.scrollProgress > 0.09 && this.scrollProgress < 0.34) this._checkKnifeSlice();
    };
    this._onClick = (e) => {
      if (e.target.closest('button, a, input, .bag-drawer, .topbar')) return;
      this.pointerNDC.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      if (this.scrollProgress < 0.14) {
        if (this.raycaster.intersectObject(this.trayHitBox).length) this.triggerTrayBang();
      } else if (this.scrollProgress >= 0.09 && this.scrollProgress < 0.34) {
        this._checkKnifeSlice();
      } else if (this.scrollProgress >= 0.45 && this.scrollProgress < 0.76) {
        const hits = this.raycaster.intersectObjects(this.lineupJars, true);
        if (hits.length) {
          let node = hits[0].object;
          while (node && !node.userData.tierId) node = node.parent;
          if (node?.userData?.tierId && this.cb.onSelectTier) this.cb.onSelectTier(node.userData.tierId);
        }
      }
    };
    this._onVisChange = () => { this.isVisible = !document.hidden; if (this.isVisible) this._lastTime = performance.now(); };
    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('click', this._onClick);
    document.addEventListener('visibilitychange', this._onVisChange);
  }

  _checkKnifeSlice() {
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.boardChillies, true);
    if (!hits.length) return;
    let node = hits[0].object;
    while (node && node.userData.index === undefined) node = node.parent;
    if (node && node.userData.index !== undefined) this.sliceChilliAt(node.userData.index);
  }

  _tick = () => {
    if (this.disposed) return;
    this._raf = requestAnimationFrame(this._tick);
    if (!this.isVisible) return;

    const now = performance.now();
    const dt = Math.min((now - this._lastTime) * 0.001, 0.05);
    this._lastTime = now;
    const elapsed = (now - this._startTime) * 0.001;
    const isMobile = window.innerWidth < 820;

    this.smoothProgress = lerp(this.smoothProgress, this.scrollProgress, this.reducedMotion ? 1 : clamp(dt * 8.5, 0, 1));
    this.mouseSmooth.lerp(this.mouse, clamp(dt * 6.5, 0, 1));

    const exact = this.smoothProgress * (THEMES.length - 1);
    const i0 = clamp(Math.floor(exact), 0, THEMES.length - 1);
    const i1 = clamp(i0 + 1, 0, THEMES.length - 1);
    const localT = smoothstep(exact - i0);

    const cBg = new THREE.Color(THEMES[i0].bg).lerp(new THREE.Color(THEMES[i1].bg), localT);
    const cFloor = new THREE.Color(THEMES[i0].floor).lerp(new THREE.Color(THEMES[i1].floor), localT);
    this.scene.background.copy(cBg); this.scene.fog.color.copy(cBg); this.floorMat.color.copy(cFloor);
    this.rimLight.color.copy(new THREE.Color(THEMES[i0].rim).lerp(new THREE.Color(THEMES[i1].rim), localT));
    this.keyLight.color.copy(new THREE.Color(THEMES[i0].key).lerp(new THREE.Color(THEMES[i1].key), localT));
    this.keyLight.intensity = lerp(THEMES[i0].keyInt, THEMES[i1].keyInt, localT);

    const cs = isMobile ? CAMERA_MOBILE : CAMERA_DESKTOP;
    const sway = this.reducedMotion ? 0 : 1;
    const lx = lerp(cs[i0].look[0], cs[i1].look[0], localT);
    this.camera.position.set(
      lerp(cs[i0].pos[0], cs[i1].pos[0], localT) + this.mouseSmooth.x * 0.42 * sway,
      lerp(cs[i0].pos[1], cs[i1].pos[1], localT) + this.mouseSmooth.y * 0.22 * sway + Math.sin(elapsed * 0.8) * 0.05 * sway,
      lerp(cs[i0].pos[2], cs[i1].pos[2], localT)
    );
    this.currentLook.set(lx + this.mouseSmooth.x * 0.14 * sway, lerp(cs[i0].look[1], cs[i1].look[1], localT), lerp(cs[i0].look[2], cs[i1].look[2], localT));
    this.camera.lookAt(this.currentLook);

    this.keyLight.position.set(lx + 4.5, 11, 7); this.keyLight.target.position.set(lx, 0, 0);
    this.rimLight.position.set(lx - 6, 5.2, -7); this.rimLight.target.position.set(lx, 1, 0);

    // Eyes track cursor + blink
    this.eyeRigs.forEach((rig) => {
      rig.userData.pupils.forEach((g) => {
        g.position.x = clamp(this.mouseSmooth.x * 0.056, -0.055, 0.055);
        g.position.y = clamp(this.mouseSmooth.y * 0.052, -0.048, 0.048);
      });
      rig.userData.blinkTimer -= dt;
      if (rig.userData.blinkTimer <= 0 && !this.reducedMotion) {
        rig.userData.blinkPhase = 1.0; rig.userData.blinkTimer = 2.6 + Math.random() * 3.8;
      }
      if (rig.userData.blinkPhase > 0) {
        rig.userData.blinkPhase = Math.max(0, rig.userData.blinkPhase - dt * 6.5);
        const sy = Math.max(0.12, 1 - Math.sin(rig.userData.blinkPhase * Math.PI) * 0.88);
        rig.userData.lids.forEach((s) => { s.scale.y = sy; });
      }
    });

    // Hero tray physics + floaters
    this.trayItems.forEach((it) => {
      if (it.y > it.baseY || it.vy > 0) {
        it.vy -= 12.5 * dt; it.y += it.vy * dt; it.rx += it.vr * dt;
        if (it.y <= it.baseY) {
          it.y = it.baseY; it.vy = Math.abs(it.vy) > 0.8 ? Math.abs(it.vy) * 0.34 : 0;
          it.vr *= 0.4; it.rx = lerp(it.rx, it.baseRx, 0.55);
        }
        it.mesh.position.y = it.y; it.mesh.rotation.x = it.rx;
      }
    });
    const dummy = new THREE.Object3D();
    this.heroFloaterData.forEach((f, i) => {
      dummy.position.set(f.x, f.y + Math.sin(elapsed * 1.1 + f.p) * 0.16 * sway, f.z);
      dummy.rotation.set(elapsed * 0.4 + f.p, elapsed * 0.3, 0); dummy.scale.setScalar(f.s); dummy.updateMatrix();
      this.heroFloaters.setMatrixAt(i, dummy.matrix);
    });
    this.heroFloaters.instanceMatrix.needsUpdate = true;

    if (this.jarHopY > 0 || this.jarHopVel !== 0) {
      this.jarHopVel -= 18 * dt; this.jarHopY += this.jarHopVel * dt;
      if (this.jarHopY <= 0) { this.jarHopY = 0; this.jarHopVel = 0; }
    }
    this.heroJar.position.y = this.jarHopY * 0.65;
    this.finaleJar.position.y = 0.1 + this.jarHopY * 0.45;
    this.finaleJar.rotation.y = this.mouseSmooth.x * 0.35 * sway;

    // Knife & flying chilli rings
    this.knife.position.x = lerp(this.knife.position.x, clamp(this.mouseSmooth.x * 2.25 + 0.25, -1.8, 2.0), clamp(dt * 12, 0, 1));
    this.knifeChop = Math.max(0, this.knifeChop - dt * 5.2);
    this.knife.position.y = 1.45 - Math.sin(this.knifeChop * Math.PI) * 0.72 + Math.sin(elapsed * 1.6) * 0.04 * sway;
    this.knife.rotation.z = -0.14 - Math.sin(this.knifeChop * Math.PI) * 0.28;
    this.flyingSlices.forEach((fs) => {
      fs.vy -= 10.5 * dt; fs.mesh.position.x += fs.vx * dt; fs.mesh.position.y += fs.vy * dt; fs.mesh.position.z += fs.vz * dt;
      fs.mesh.rotation.x += fs.rx * dt; fs.mesh.rotation.y += fs.ry * dt;
      if (fs.mesh.position.y <= fs.floorY) {
        fs.mesh.position.y = fs.floorY; fs.vy = Math.abs(fs.vy) > 0.7 ? Math.abs(fs.vy) * 0.28 : 0;
        fs.vx *= 0.62; fs.vz *= 0.62; fs.rx *= 0.5; fs.ry *= 0.5;
      }
    });

    // Kadhai temper simulation
    if (this.isHeating) {
      this.heat = clamp(this.heat + dt * 0.28, 0, 1);
      const stage = this.heat < 0.58 ? 'Pale' : this.heat <= 0.8 ? 'Gold! Let go' : 'Burnt!';
      if (this.cb.onHeat) this.cb.onHeat(this.heat, stage, Math.round(72 + this.heat * 158));
    }
    this.oilShaderMat.uniforms.uTime.value = elapsed; this.oilShaderMat.uniforms.uHeat.value = this.heat;
    this.flameMat.opacity = this.isHeating ? 0.65 + Math.sin(elapsed * 24) * 0.16 : lerp(this.flameMat.opacity, 0.14 + this.heat * 0.2, 0.08);
    this.flameRing.scale.setScalar(this.isHeating ? 1.0 + Math.sin(elapsed * 18) * 0.04 : 0.94);
    const gc = new THREE.Color(0xf7ecd0);
    if (this.heat < 0.72) gc.lerp(new THREE.Color(0xd5962b), this.heat / 0.72);
    else gc.set(0xd5962b).lerp(new THREE.Color(0x28150f), (this.heat - 0.72) / 0.28);
    this.garlicMat.color.copy(gc);
    this.garlicSlices.forEach((gs) => {
      gs.a += dt * gs.speed * (0.25 + this.heat * 1.45) * sway;
      gs.mesh.position.set(Math.cos(gs.a) * gs.r, 0.96 + Math.sin(elapsed * 4.5 + gs.bob) * (0.012 + this.heat * 0.025), Math.sin(gs.a) * gs.r);
    });
    this.bubbles.forEach((b) => {
      b.phase = (b.phase + dt * (0.35 + this.heat * 1.65)) % 1;
      b.mesh.scale.setScalar(Math.max(0.01, Math.sin(b.phase * Math.PI) * (0.35 + this.heat * 0.95)));
      b.mesh.position.set(Math.cos(b.a) * b.r, 0.95 + b.phase * 0.08, Math.sin(b.a) * b.r);
    });
    this.steamPuffs.forEach((st) => {
      st.phase = (st.phase + dt * (0.22 + this.heat * 0.35)) % 1;
      st.sp.position.set(st.x0 + Math.sin(elapsed * 1.2 + st.phase * 5) * 0.18, 1.15 + st.phase * 2.2, 0);
      st.sm.opacity = Math.sin(st.phase * Math.PI) * (0.06 + this.heat * 0.32);
    });

    // Three-jar lineup focus
    const selIdx = TIER_META[this.selectedTier].idx;
    this.lineupJars.forEach((jar, idx) => {
      const active = idx === selIdx;
      jar.position.z = lerp(jar.position.z, active ? 1.15 : -0.65, clamp(dt * 7.5, 0, 1));
      jar.position.y = lerp(jar.position.y, 0.22 + (active ? this.jarHopY * 0.45 : 0), clamp(dt * 12, 0, 1));
      jar.scale.setScalar(lerp(jar.scale.x, active ? 1.18 : 0.94, clamp(dt * 7.5, 0, 1)));
      jar.rotation.y = lerp(jar.rotation.y, (active ? 0 : idx < selIdx ? 0.32 : -0.32) + this.mouseSmooth.x * 0.24 * sway, clamp(dt * 6, 0, 1));
    });
    this.orbitData.forEach((o, i) => {
      o.a += dt * 0.28 * sway;
      dummy.position.set(Math.cos(o.a) * o.r, o.y + Math.sin(elapsed * 1.4 + i) * 0.12, Math.sin(o.a) * o.r * 0.55);
      dummy.rotation.set(elapsed + i, elapsed * 0.7, 0); dummy.scale.setScalar(o.s); dummy.updateMatrix();
      this.orbitFlakes.setMatrixAt(i, dummy.matrix);
    });
    this.orbitFlakes.instanceMatrix.needsUpdate = true;

    // Chaas splash & rotating dish
    this.milkSplash = Math.max(0, this.milkSplash - dt * 2.2);
    this.milkColumn.scale.set(1 + Math.sin(elapsed * 8) * 0.015 * (0.2 + this.milkSplash), 1 + Math.sin(this.milkSplash * Math.PI) * 0.06, 1);
    this.dishAnchor.rotation.y += dt * 0.22 * sway;
    this.dishAnchor.position.y = 0.13 + Math.sin(this.milkSplash * Math.PI) * 0.22;

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('click', this._onClick);
    document.removeEventListener('visibilitychange', this._onVisChange);
    this.envRT?.dispose();
    this.renderer.dispose();
  }
}