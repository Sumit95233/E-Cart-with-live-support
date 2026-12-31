// =========================================================
// E-CART // SPIDER-VERSE 3D ENGINE
// Three.js (r160 ES Module) + GSAP + ScrollTrigger +
// Vanilla-Tilt + Canvas-Confetti + Interactive Web-Silk FX
// =========================================================

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
let fxEnabled = localStorage.getItem('spideyFX') !== 'off' && !prefersReducedMotion;
let currentView = 'auth';

// Register GSAP ScrollTrigger if loaded
if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
}

// ---------- THREE.JS SPIDER-VERSE 3D SCENE ----------
let scene, camera, renderer, emblemGroup, webGroup, cityGroup, shardsGroup, particles, pulseNodes = [];
let targetCam = { x: 0, y: 0.4, z: 9.2, lookX: 0, lookY: 0 };
let mouse = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
let rafId = null;
let clock = new THREE.Clock();

function createWindowTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#050816';
    ctx.fillRect(0, 0, c.width, c.height);
    for (let y = 8; y < 124; y += 10) {
        for (let x = 6; x < 58; x += 10) {
            const r = Math.random();
            if (r > 0.62) {
                ctx.fillStyle = r > 0.9 ? '#ff2945' : (r > 0.8 ? '#00e1ff' : (r > 0.72 ? '#4d8dff' : '#ffd28a'));
                ctx.globalAlpha = 0.45 + Math.random() * 0.55;
                ctx.fillRect(x, y, 5, 6);
            }
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    return tex;
}

function createGlowSpriteTexture(hex) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.28, hex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
}


let portalUniforms = null;
function buildGLSLPortal() {
    portalUniforms = {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(0xff1e38) },
        uColorB: { value: new THREE.Color(0x1a6dff) },
        uColorC: { value: new THREE.Color(0x00e1ff) }
    };
    const mat = new THREE.ShaderMaterial({
        uniforms: portalUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform float uTime;
            uniform vec3 uColorA;
            uniform vec3 uColorB;
            uniform vec3 uColorC;
            varying vec2 vUv;
            void main() {
                vec2 p = vUv * 2.0 - 1.0;
                float r = length(p);
                float a = atan(p.y, p.x);
                float swirl = sin(a * 7.0 - uTime * 2.1 + r * 11.0) * 0.5 + 0.5;
                float pulse = sin(r * 16.0 - uTime * 3.0) * 0.5 + 0.5;
                float ring = smoothstep(0.96, 0.72, r) * smoothstep(0.28, 0.62, r);
                vec3 col = mix(uColorA, uColorB, swirl);
                col = mix(col, uColorC, pulse * 0.65);
                float alpha = ring * (0.28 + 0.24 * swirl) * smoothstep(1.0, 0.85, r);
                gl_FragColor = vec4(col, alpha);
            }
        `
    });
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), mat);
    disc.position.set(0, 0, -1.2);
    return disc;
}

function buildSpiderEmblem() {
    const group = new THREE.Group();

    const suitRedMat = new THREE.MeshPhysicalMaterial({
        color: 0xff1e38,
        emissive: 0x700615,
        emissiveIntensity: 0.75,
        metalness: 0.68,
        roughness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.14
    });

    const obsidianMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b1128,
        emissive: 0x102a66,
        emissiveIntensity: 0.55,
        metalness: 0.88,
        roughness: 0.2,
        clearcoat: 1.0
    });

    const cyanMat = new THREE.MeshBasicMaterial({ color: 0x00e1ff });
    const redGlowMat = new THREE.MeshBasicMaterial({ color: 0xff2947 });

    // Glowing diamond Spider abdomen
    const abdomenGeo = new THREE.OctahedronGeometry(0.62, 0);
    abdomenGeo.scale(0.68, 1.18, 0.42);
    const abdomen = new THREE.Mesh(abdomenGeo, suitRedMat);
    abdomen.position.set(0, -0.45, 0);
    group.add(abdomen);

    // Wireframe armor cage over abdomen
    const cageGeo = new THREE.EdgesGeometry(abdomenGeo);
    const cage = new THREE.LineSegments(cageGeo, new THREE.LineBasicMaterial({ color: 0x00e1ff, transparent: true, opacity: 0.72 }));
    cage.position.copy(abdomen.position);
    cage.scale.set(1.06, 1.06, 1.06);
    group.add(cage);

    // Thorax / Head
    const thoraxGeo = new THREE.OctahedronGeometry(0.36, 0);
    thoraxGeo.scale(0.76, 0.86, 0.48);
    const thorax = new THREE.Mesh(thoraxGeo, obsidianMat);
    thorax.position.set(0, 0.34, 0.04);
    group.add(thorax);

    // Glowing Spider-Eyes / Lenses
    const eyeGeo = new THREE.SphereGeometry(0.085, 16, 16);
    eyeGeo.scale(0.85, 0.55, 0.45);
    const leftEye = new THREE.Mesh(eyeGeo, cyanMat);
    leftEye.position.set(-0.11, 0.4, 0.2);
    leftEye.rotation.z = -0.38;
    const rightEye = leftEye.clone();
    rightEye.position.x = 0.11;
    rightEye.rotation.z = 0.38;
    group.add(leftEye, rightEye);

    // 8 Curved Sculpted 3D Spider Legs (4 per side)
    const legSpecs = [
        { p: [[0.18, 0.45, 0.02], [0.75, 0.92, 0.22], [1.18, 1.55, 0.06], [1.05, 1.98, -0.18]], r: 0.042, m: suitRedMat },
        { p: [[0.24, 0.28, 0.02], [0.95, 0.62, 0.26], [1.52, 0.88, 0.04], [1.82, 1.25, -0.2]], r: 0.04, m: suitRedMat },
        { p: [[0.24, 0.08, 0.02], [0.98, -0.18, 0.26], [1.55, -0.78, 0.04], [1.46, -1.42, -0.18]], r: 0.038, m: obsidianMat },
        { p: [[0.18, -0.15, 0.02], [0.72, -0.72, 0.2], [1.12, -1.42, 0.02], [0.85, -1.96, -0.16]], r: 0.036, m: suitRedMat }
    ];

    [-1, 1].forEach((side) => {
        legSpecs.forEach((spec, idx) => {
            const pts = spec.p.map(([x, y, z]) => new THREE.Vector3(x * side, y, z));
            const curve = new THREE.CatmullRomCurve3(pts);
            const geo = new THREE.TubeGeometry(curve, 24, spec.r, 10, false);
            const leg = new THREE.Mesh(geo, idx === 2 ? suitRedMat : obsidianMat);
            group.add(leg);

            // Neon tip joint
            const tip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), idx % 2 === 0 ? cyanMat : redGlowMat);
            tip.position.copy(pts[3]);
            group.add(tip);
        });
    });

    // 3 Concentric Multiverse Portal Rings
    const ring1 = new THREE.Mesh(
        new THREE.TorusGeometry(2.38, 0.048, 16, 120),
        new THREE.MeshBasicMaterial({ color: 0xff1e38, transparent: true, opacity: 0.9 })
    );
    ring1.rotation.set(0.55, 0.28, 0);

    const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.74, 0.032, 16, 120),
        new THREE.MeshBasicMaterial({ color: 0x00e1ff, transparent: true, opacity: 0.85 })
    );
    ring2.rotation.set(-0.62, 0.48, 0.2);

    const ring3 = new THREE.Mesh(
        new THREE.TorusGeometry(3.15, 0.026, 12, 120),
        new THREE.MeshBasicMaterial({ color: 0x1a6dff, transparent: true, opacity: 0.72 })
    );
    ring3.rotation.set(0.18, -0.55, 0.4);

    // Outer dashed rune-like tech arc segments
    const arcGeo = new THREE.TorusGeometry(3.45, 0.018, 8, 60, Math.PI * 0.75);
    const arcA = new THREE.Mesh(arcGeo, new THREE.MeshBasicMaterial({ color: 0xff3d57, transparent: true, opacity: 0.6 }));
    const arcB = arcA.clone();
    arcB.rotation.z = Math.PI;
    arcB.material = new THREE.MeshBasicMaterial({ color: 0x00e1ff, transparent: true, opacity: 0.55 });

    group.userData = { ring1, ring2, ring3, arcA, arcB };
    const glslPortal = buildGLSLPortal();
    group.add(glslPortal, ring1, ring2, ring3, arcA, arcB);

    return group;
}

function build3DWebLattice() {
    const group = new THREE.Group();
    const spokes = 16;
    const rings = 6;
    const maxR = 6.2;

    const linePositions = [];
    const lineColors = [];
    const cRed = new THREE.Color(0xff1e38);
    const cBlue = new THREE.Color(0x1a6dff);
    const cCyan = new THREE.Color(0x00e1ff);

    // Radial spokes
    for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2;
        linePositions.push(0, 0, -0.2, Math.cos(a) * maxR, Math.sin(a) * maxR, -0.8);
        const col = i % 2 === 0 ? cRed : cCyan;
        lineColors.push(cBlue.r, cBlue.g, cBlue.b, col.r, col.g, col.b);
    }

    // Concentric sagging web arcs
    for (let rIdx = 1; rIdx <= rings; rIdx++) {
        const r = (rIdx / rings) * maxR;
        const zOff = -0.15 - rIdx * 0.11;
        for (let i = 0; i < spokes; i++) {
            const a1 = (i / spokes) * Math.PI * 2;
            const a2 = ((i + 1) / spokes) * Math.PI * 2;
            const am = (a1 + a2) / 2;
            const sag = r * 0.9;
            linePositions.push(
                Math.cos(a1) * r, Math.sin(a1) * r, zOff,
                Math.cos(am) * sag, Math.sin(am) * sag, zOff - 0.15,
                Math.cos(am) * sag, Math.sin(am) * sag, zOff - 0.15,
                Math.cos(a2) * r, Math.sin(a2) * r, zOff
            );
            const col = rIdx % 2 === 0 ? cCyan : cRed;
            for (let k = 0; k < 4; k++) lineColors.push(col.r, col.g, col.b);
        }
    }

    const webGeo = new THREE.BufferGeometry();
    webGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    webGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));
    const webLines = new THREE.LineSegments(webGeo, new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending
    }));
    group.add(webLines);

    // Traveling glowing signal nodes along spokes
    const nodeGeo = new THREE.SphereGeometry(0.065, 10, 10);
    for (let i = 0; i < 12; i++) {
        const spokeIdx = i % spokes;
        const angle = (spokeIdx / spokes) * Math.PI * 2;
        const node = new THREE.Mesh(
            nodeGeo,
            new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00e1ff : 0xff2c48 })
        );
        node.userData = { angle, speed: 0.22 + Math.random() * 0.35, offset: Math.random() };
        pulseNodes.push(node);
        group.add(node);
    }

    return group;
}

function buildCityAndGrid() {
    const group = new THREE.Group();

    // Cyber perspective grid floor
    const grid = new THREE.GridHelper(48, 36, 0xff1e38, 0x1a48b8);
    grid.position.set(0, -4.6, -8);
    grid.material.transparent = true;
    grid.material.opacity = 0.26;
    group.add(grid);

    // Stylized Manhattan/Brooklyn Skyline Silhouettes
    const winTex = createWindowTexture();
    const bMat = new THREE.MeshStandardMaterial({
        color: 0x070b1a,
        emissive: 0xffffff,
        emissiveMap: winTex,
        emissiveIntensity: 0.55,
        roughness: 0.7,
        metalness: 0.5
    });

    for (let i = 0; i < 34; i++) {
        const w = 0.9 + Math.random() * 1.4;
        const h = 2.4 + Math.random() * 6.8;
        const d = 0.9 + Math.random() * 1.3;
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
        const sideSpread = (Math.random() - 0.5) * 34;
        b.position.set(sideSpread, -4.6 + h / 2, -13 - Math.random() * 14);
        group.add(b);
    }

    return group;
}

function buildParticlesAndShards() {
    // Bokeh glowing particles
    const count = 1300;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
        new THREE.Color(0xff1e38),
        new THREE.Color(0x1a6dff),
        new THREE.Color(0x00e1ff),
        new THREE.Color(0xf4f7ff)
    ];

    for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 28;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 20 - 3;
        const c = palette[Math.floor(Math.random() * palette.length)];
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
        size: 0.14,
        map: createGlowSpriteTexture('#ffffff'),
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    }));

    // Floating multiverse geometric shards
    shardsGroup = new THREE.Group();
    const shardGeo = new THREE.OctahedronGeometry(0.18, 0);
    for (let i = 0; i < 22; i++) {
        const isRed = i % 3 === 0;
        const isCyan = i % 3 === 1;
        const m = new THREE.MeshBasicMaterial({
            color: isRed ? 0xff1e38 : (isCyan ? 0x00e1ff : 0x1a6dff),
            wireframe: i % 2 === 0,
            transparent: true,
            opacity: 0.65
        });
        const s = new THREE.Mesh(shardGeo, m);
        s.position.set(
            (Math.random() - 0.5) * 16,
            (Math.random() - 0.5) * 9,
            (Math.random() - 0.5) * 8 - 1.5
        );
        s.scale.set(0.7 + Math.random() * 1.1, 1.3 + Math.random() * 1.4, 0.4 + Math.random() * 0.5);
        s.userData = {
            speedY: 0.3 + Math.random() * 0.5,
            rotSpeed: (Math.random() - 0.5) * 1.6,
            baseY: s.position.y,
            phase: Math.random() * Math.PI * 2
        };
        shardsGroup.add(s);
    }
}

function initThreeScene() {
    const canvas = document.getElementById('spidey-webgl-canvas');
    if (!canvas) return;

    try {
        scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x050814, 0.042);

        camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 100);
        camera.position.set(targetCam.x, targetCam.y, targetCam.z);

        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.25;

        // Cinematic Spider-Verse Lighting
        scene.add(new THREE.AmbientLight(0x283a68, 1.4));

        const keyRed = new THREE.PointLight(0xff1e38, 18, 22);
        window._spideyLights = window._spideyLights || {}; window._spideyLights.key = keyRed;
        keyRed.position.set(-5.2, 3.2, 4.5);
        scene.add(keyRed);

        const rimCyan = new THREE.PointLight(0x00e1ff, 16, 22);
        window._spideyLights.rim = rimCyan;
        rimCyan.position.set(4.2, -1.8, 3.8);
        scene.add(rimCyan);

        const backBlue = new THREE.DirectionalLight(0x1a6dff, 2.2);
        window._spideyLights.back = backBlue;
        backBlue.position.set(0, 5, -6);
        scene.add(backBlue);

        emblemGroup = buildSpiderEmblem();
        webGroup = build3DWebLattice();
        cityGroup = buildCityAndGrid();
        buildParticlesAndShards();

        // Place emblem nicely left on desktop login split view
        positionSceneForView(currentView, false);

        scene.add(webGroup, emblemGroup, cityGroup, particles, shardsGroup);

        window.addEventListener('resize', () => {
            if (!camera || !renderer) return;
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
            positionSceneForView(currentView, true);
        });

        animateThree();
    } catch (err) {
        console.warn('Spider-Verse WebGL fallback active:', err);
        if (canvas) canvas.style.display = 'none';
    }
}

function positionSceneForView(view, animate = true) {
    if (!emblemGroup || !webGroup) return;
    const isDesktop = window.innerWidth >= 960;
    const isAuth = view === 'auth';
    const canvas = document.getElementById('spidey-webgl-canvas');

    const destEmblem = isAuth
        ? (isDesktop ? { x: -0.95, y: 0.85, z: -1.0, s: 0.96 } : { x: 0, y: 2.2, z: -1.4, s: 0.7 })
        : { x: 0, y: 0.3, z: -3.2, s: 0.92 };

    const destCam = isAuth
        ? { x: 0, y: 0.35, z: isDesktop ? 8.6 : 10.2 }
        : { x: 0, y: 0.75, z: 10.8 };

    if (canvas) {
        canvas.style.opacity = isAuth ? '1' : '0.46';
    }

    targetCam.x = destCam.x;
    targetCam.y = destCam.y;
    targetCam.z = destCam.z;

    if (animate && window.gsap) {
        window.gsap.to(emblemGroup.position, { x: destEmblem.x, y: destEmblem.y, z: destEmblem.z, duration: 1.15, ease: 'power3.out' });
        window.gsap.to(emblemGroup.scale, { x: destEmblem.s, y: destEmblem.s, z: destEmblem.s, duration: 1.15, ease: 'power3.out' });
        window.gsap.to(webGroup.position, { x: destEmblem.x * 0.85, y: destEmblem.y, z: -1.6, duration: 1.2, ease: 'power3.out' });
    } else {
        emblemGroup.position.set(destEmblem.x, destEmblem.y, destEmblem.z);
        emblemGroup.scale.setScalar(destEmblem.s);
        webGroup.position.set(destEmblem.x * 0.85, destEmblem.y, -1.6);
    }
}

function animateThree() {
    rafId = requestAnimationFrame(animateThree);
    if (!renderer || !scene || !camera) return;
    const t = clock.getElapsedTime();

    mouse.smoothX += (mouse.x - mouse.smoothX) * 0.06;
    mouse.smoothY += (mouse.y - mouse.smoothY) * 0.06;

    const motionScale = fxEnabled ? 1 : 0.25;

    if (portalUniforms) { portalUniforms.uTime.value = t * (fxEnabled ? 1 : 0.25); }
    const scrollRatio = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
    if (window._spideyLights?.key) {
        window._spideyLights.key.position.x = -3.8 + mouse.smoothX * 4.5;
        window._spideyLights.key.position.y = 2.6 - mouse.smoothY * 3.0;
    }
    if (emblemGroup) {
        const { ring1, ring2, ring3, arcA, arcB } = emblemGroup.userData;
        emblemGroup.rotation.y = Math.sin(t * 0.65) * 0.28 + mouse.smoothX * 0.42 * motionScale;
        emblemGroup.rotation.x = Math.cos(t * 0.45) * 0.12 - mouse.smoothY * 0.25 * motionScale;
        if (ring1) { ring1.rotation.z += 0.011 * motionScale; ring1.rotation.x = 0.55 + Math.sin(t * 0.7) * 0.16; }
        if (ring2) { ring2.rotation.z -= 0.009 * motionScale; ring2.rotation.y = 0.48 + Math.cos(t * 0.6) * 0.18; }
        if (ring3) { ring3.rotation.z += 0.005 * motionScale; }
        if (arcA) arcA.rotation.z += 0.014 * motionScale;
        if (arcB) arcB.rotation.z -= 0.012 * motionScale;
    }

    if (webGroup) {
        webGroup.rotation.z = t * 0.03 * motionScale;
        pulseNodes.forEach((node) => {
            const d = ((t * node.userData.speed * motionScale + node.userData.offset) % 1);
            const r = d * 6.0;
            node.position.set(Math.cos(node.userData.angle) * r, Math.sin(node.userData.angle) * r, -0.2 - d * 0.6);
            node.scale.setScalar(0.6 + Math.sin(d * Math.PI) * 0.85);
        });
    }

    if (particles) {
        particles.rotation.y = t * 0.028 * motionScale + mouse.smoothX * 0.08;
        particles.rotation.x = mouse.smoothY * 0.05;
    }

    if (shardsGroup) {
        shardsGroup.children.forEach((s) => {
            s.position.y = s.userData.baseY + Math.sin(t * s.userData.speedY + s.userData.phase) * 0.35 * motionScale;
            s.rotation.x += s.userData.rotSpeed * 0.012 * motionScale;
            s.rotation.y += s.userData.rotSpeed * 0.016 * motionScale;
        });
    }

    if (cityGroup) {
        cityGroup.position.x = -mouse.smoothX * 0.4 * motionScale;
    }

    camera.position.x += ((targetCam.x + mouse.smoothX * 0.85 * motionScale) - camera.position.x) * 0.05;
    camera.position.y += ((targetCam.y - mouse.smoothY * 0.45 * motionScale) - camera.position.y) * 0.05;
    const scrollZoom = currentView === 'auth' ? 0 : scrollRatio * 2.2;
    camera.position.z += ((targetCam.z - scrollZoom) - camera.position.z) * 0.05;
    camera.lookAt(targetCam.lookX, targetCam.lookY, 0);

    renderer.render(scene, camera);
}
// ---------- INTERACTIVE 2D WEB-SILK TRAIL & WEB-SHOT BURSTS ----------
const trailPts = [];
const webBursts = [];
let fxCanvas, fxCtx;

function initFxCanvas() {
    fxCanvas = document.getElementById('spidey-fx-canvas');
    if (!fxCanvas) return;
    fxCtx = fxCanvas.getContext('2d');
    const resize = () => {
        fxCanvas.width = window.innerWidth;
        fxCanvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('pointermove', (e) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
        if (!fxEnabled) return;
        trailPts.push({ x: e.clientX, y: e.clientY, life: 1.0 });
        if (trailPts.length > 26) trailPts.shift();
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
        if (!fxEnabled) return;
        // Skip heavy burst when typing inside an input/textarea/select
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
        spawnWebBurst(e.clientX, e.clientY);
    }, { passive: true });

    requestAnimationFrame(drawFxCanvas);
}

function spawnWebBurst(x, y) {
    const rays = 10 + Math.floor(Math.random() * 5);
    const angles = Array.from({ length: rays }, (_, i) => (i / rays) * Math.PI * 2 + (Math.random() - 0.5) * 0.25);
    webBursts.push({ x, y, life: 1.0, radius: 14, maxR: 78 + Math.random() * 28, angles });
}

function drawFxCanvas() {
    requestAnimationFrame(drawFxCanvas);
    if (!fxCtx || !fxCanvas) return;
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    if (!fxEnabled) { trailPts.length = 0; webBursts.length = 0; return; }

    // Silky glowing crimson-to-cyan web trail
    for (let i = 1; i < trailPts.length; i++) {
        const p1 = trailPts[i - 1];
        const p2 = trailPts[i];
        const ratio = i / trailPts.length;
        fxCtx.beginPath();
        fxCtx.moveTo(p1.x, p1.y);
        fxCtx.lineTo(p2.x, p2.y);
        fxCtx.strokeStyle = i % 2 === 0
            ? `rgba(255, 30, 56, ${ratio * p2.life * 0.55})`
            : `rgba(0, 225, 255, ${ratio * p2.life * 0.48})`;
        fxCtx.lineWidth = Math.max(0.6, ratio * 2.8);
        fxCtx.lineCap = 'round';
        fxCtx.stroke();
    }
    for (let i = trailPts.length - 1; i >= 0; i--) {
        trailPts[i].life -= 0.045;
        if (trailPts[i].life <= 0) trailPts.splice(i, 1);
    }

    // Radial Web-Shot bursts on click
    for (let i = webBursts.length - 1; i >= 0; i--) {
        const b = webBursts[i];
        const r = b.radius + (b.maxR - b.radius) * (1 - b.life);
        const alpha = Math.max(0, b.life);
        fxCtx.save();
        fxCtx.translate(b.x, b.y);
        // Concentric silk ring
        fxCtx.beginPath();
        fxCtx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
        fxCtx.strokeStyle = `rgba(244, 247, 255, ${alpha * 0.52})`;
        fxCtx.lineWidth = 1.1;
        fxCtx.stroke();

        // Radial web spokes
        b.angles.forEach((ang, idx) => {
            fxCtx.beginPath();
            fxCtx.moveTo(Math.cos(ang) * r * 0.16, Math.sin(ang) * r * 0.16);
            fxCtx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
            fxCtx.strokeStyle = idx % 2 === 0
                ? `rgba(255, 45, 72, ${alpha * 0.78})`
                : `rgba(0, 225, 255, ${alpha * 0.72})`;
            fxCtx.lineWidth = 1.4;
            fxCtx.stroke();
        });
        fxCtx.restore();

        b.life -= 0.042;
        if (b.life <= 0) webBursts.splice(i, 1);
    }
}

// ---------- AUTH CARD 3D MAGNETIC TILT ----------
function initAuthCardTilt() {
    const shell = document.querySelector('.spidey-auth-shell');
    if (!shell) return;
    let isFocusedInside = false;

    shell.addEventListener('focusin', () => {
        isFocusedInside = true;
        if (window.gsap) {
            window.gsap.to(shell, { rotateX: 0, rotateY: 0, duration: 0.45, ease: 'power2.out' });
        } else {
            shell.style.transform = 'rotateX(0deg) rotateY(0deg)';
        }
    });
    shell.addEventListener('focusout', () => { isFocusedInside = false; });

    shell.addEventListener('pointermove', (e) => {
        if (!fxEnabled || window.innerWidth < 960) return;
        const rect = shell.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        shell.style.setProperty('--mx', `${px * 100}%`);
        shell.style.setProperty('--my', `${py * 100}%`);
        if (isFocusedInside) return;
        const ry = (px - 0.5) * 7;
        const rx = (0.5 - py) * 6;
        if (window.gsap) {
            window.gsap.to(shell, { rotateX: rx, rotateY: ry, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
        } else {
            shell.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
        }
    });

    shell.addEventListener('pointerleave', () => {
        if (window.gsap) {
            window.gsap.to(shell, { rotateX: 0, rotateY: 0, duration: 0.65, ease: 'elastic.out(1, 0.55)', overwrite: 'auto' });
        } else {
            shell.style.transform = 'rotateX(0deg) rotateY(0deg)';
        }
    });
}

// ---------- VANILLA-TILT FOR CARDS ----------
function initTilts() {
    if (!window.VanillaTilt || !fxEnabled || window.innerWidth < 768) return;
    const targets = document.querySelectorAll('.spidey-category-card, .product-card');
    targets.forEach((el) => {
        if (el.vanillaTilt) return;
        window.VanillaTilt.init(el, {
            max: 11,
            speed: 450,
            glare: true,
            'max-glare': 0.22,
            scale: 1.03,
            perspective: 1100
        });
    });
}

// ---------- GSAP ANIMATION HELPERS ----------
function animateAuthEntrance() {
    if (!window.gsap || !fxEnabled) return;
    window.gsap.from('.spidey-hud-pill, .auth-edition-badge, .auth-hero-title, .auth-hero-subtitle, .spidey-sense-bar, .auth-feature-pill', {
        y: 22, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity'
    });
    window.gsap.from('.spidey-auth-shell', {
        rotateY: -16, x: 36, opacity: 0, scale: 0.95, duration: 0.6, ease: 'back.out(1.2)', clearProps: 'opacity'
    });
}

function animateProducts(container) {
    if (!window.gsap || !fxEnabled || !container) return;
    const cards = container.querySelectorAll('.product-card');
    if (!cards.length) return;
    window.gsap.fromTo(
        cards,
        { opacity: 0, y: 36, rotateX: -12, scale: 0.95 },
        { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.55, stagger: { amount: 0.55, from: 'start' }, ease: 'power3.out', clearProps: 'transform' }
    );
}

function animateSectionIn(el) {
    if (!window.gsap || !fxEnabled || !el) return;
    window.gsap.fromTo(
        el,
        { opacity: 0, y: 30, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.62, ease: 'power3.out', clearProps: 'transform' }
    );
}

function onAuthModeSwitch(mode) {
    const indicator = document.getElementById('auth-tab-indicator');
    const btns = document.querySelectorAll('.auth-tab-btn');
    const modeIdx = mode === 'login' ? 0 : (mode === 'register' ? 1 : 2);

    if (indicator) {
        indicator.style.transform = `translateX(${modeIdx * 100}%)`;
    }
    btns.forEach((b) => b.classList.toggle('is-active', b.dataset.authTab === mode));

    const subtitle = document.getElementById('auth-subtitle-mini');
    if (subtitle) {
        subtitle.textContent = mode === 'login'
            ? 'Enter the Spider-Verse storefront with your credentials.'
            : mode === 'register'
                ? 'Create your suit profile and unlock instant live support.'
                : 'Send a reset signal to your registered email address.';
    }

    const activeForm = document.getElementById(
        mode === 'login' ? 'login-form' : (mode === 'register' ? 'register-form' : 'forgot-password-form')
    );
    const shell = document.querySelector('.spidey-auth-shell');

    if (window.gsap && fxEnabled) {
        if (shell) {
            window.gsap.fromTo(
                shell,
                { rotateY: mode === 'register' ? 16 : (mode === 'forgot' ? -16 : 12), scale: 0.96 },
                { rotateY: 0, scale: 1, duration: 0.55, ease: 'back.out(1.6)' }
            );
        }
        if (activeForm) {
            const fields = activeForm.querySelectorAll('div, button, p');
            window.gsap.fromTo(
                fields,
                { y: 14, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.36, stagger: 0.04, ease: 'power2.out', clearProps: 'transform' }
            );
        }
        if (emblemGroup) {
            window.gsap.to(emblemGroup.rotation, { y: emblemGroup.rotation.y + Math.PI * 0.5, duration: 0.85, ease: 'power3.out' });
        }
    }
}

function shakeAuthCard() {
    const shell = document.querySelector('.spidey-auth-shell');
    if (!shell) return;
    shell.classList.remove('spidey-shake');
    void shell.offsetWidth;
    shell.classList.add('spidey-shake');
    setTimeout(() => shell.classList.remove('spidey-shake'), 520);
}

function burstConfetti(type = 'login') {
    if (!window.confetti || !fxEnabled) return;
    const colors = ['#ff1e38', '#1a6dff', '#00e1ff', '#ffffff'];
    if (type === 'cart') {
        window.confetti({ particleCount: 28, spread: 58, origin: { x: 0.85, y: 0.14 }, colors, scalar: 0.85 });
    } else if (type === 'order') {
        window.confetti({ particleCount: 90, spread: 90, origin: { y: 0.55 }, colors });
        setTimeout(() => window.confetti({ particleCount: 55, angle: 60, spread: 60, origin: { x: 0, y: 0.65 }, colors }), 200);
        setTimeout(() => window.confetti({ particleCount: 55, angle: 120, spread: 60, origin: { x: 1, y: 0.65 }, colors }), 320);
    } else {
        window.confetti({ particleCount: 75, spread: 80, origin: { y: 0.5 }, colors });
    }
}

function triggerLoginWarp(cb) {
    burstConfetti('login');
    const flash = document.getElementById('spidey-warp-flash');
    if (window.gsap && fxEnabled && flash) {
        const tl = window.gsap.timeline();
        if (emblemGroup) {
            tl.to(emblemGroup.scale, { x: 2.2, y: 2.2, z: 2.2, duration: 0.38, ease: 'power2.in' }, 0);
        }
        tl.to(flash, { opacity: 0.72, scale: 1.08, duration: 0.26, ease: 'power2.in' }, 0)
          .add(() => { if (typeof cb === 'function') cb(); })
          .to(flash, { opacity: 0, scale: 1.22, duration: 0.52, ease: 'power3.out' });
    } else {
        if (typeof cb === 'function') cb();
    }
}

function setView(view) {
    currentView = view;
    const main = document.querySelector('main');
    const hud = document.getElementById('spidey-hud-top');
    const isAuth = view === 'auth';
    document.body.classList.toggle('is-auth-mode', isAuth);
    if (main) main.classList.toggle('is-auth-active', isAuth);
    if (hud) hud.classList.toggle('hidden', !isAuth);
    positionSceneForView(view, true);
    if (!isAuth) {
        setTimeout(initTilts, 120);
    }
}

function syncFXButtons() {
    document.body.classList.toggle('fx-reduced', !fxEnabled);
    document.querySelectorAll('.spidey-fx-toggle').forEach((btn) => {
        btn.classList.toggle('is-off', !fxEnabled);
        btn.innerHTML = fxEnabled
            ? '<i class="fas fa-bolt"></i><span>3D FX: ON</span>'
            : '<i class="fas fa-pause"></i><span>3D FX: OFF</span>';
    });
}

function toggleFX() {
    fxEnabled = !fxEnabled;
    localStorage.setItem('spideyFX', fxEnabled ? 'on' : 'off');
    syncFXButtons();
    if (fxEnabled) initTilts();
}

function initPasswordToggles() {
    document.querySelectorAll('.spidey-eye-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.target;
            const input = document.getElementById(targetId);
            if (!input) return;
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            btn.innerHTML = show ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
        });
    });
}

function initAmbientGlitchPulse() {
    setInterval(() => {
        if (!fxEnabled) return;
        const els = document.querySelectorAll('.spidey-glitch');
        els.forEach((el) => {
            el.classList.add('glitch-active');
            setTimeout(() => el.classList.remove('glitch-active'), 360);
        });
    }, 5200);
}

// Public API exposed for E-cart.html
window.SpiderVerseFX = {
    setView,
    onAuthModeSwitch,
    shakeAuthCard,
    burstConfetti,
    triggerLoginWarp,
    initTilts,
    animateProducts,
    animateSectionIn,
    toggleFX,
    setSuitTheme(suit) {
        const map = {
            classic: { key: 0xff1e38, rim: 0x00e1ff, back: 0x1a6dff, r1: 0xff1e38, r2: 0x00e1ff, r3: 0x1a6dff },
            miles:   { key: 0xff1744, rim: 0x00f5d4, back: 0x6d28d9, r1: 0xff1744, r2: 0x00f5d4, r3: 0x7c3aed },
            iron:    { key: 0xe11d48, rim: 0xffd859, back: 0xf5b800, r1: 0xe11d48, r2: 0xffd859, r3: 0xf59e0b }
        };
        const p = map[suit] || map.classic;
        if (window._spideyLights?.key) window._spideyLights.key.color.setHex(p.key);
        if (window._spideyLights?.rim) window._spideyLights.rim.color.setHex(p.rim);
        if (window._spideyLights?.back) window._spideyLights.back.color.setHex(p.back);
        if (emblemGroup?.userData) {
            emblemGroup.userData.ring1?.material?.color?.setHex(p.r1);
            emblemGroup.userData.ring2?.material?.color?.setHex(p.r2);
            emblemGroup.userData.ring3?.material?.color?.setHex(p.r3);
        }
        if (portalUniforms) {
            portalUniforms.uColorA.value.setHex(p.r1);
            portalUniforms.uColorB.value.setHex(p.r3);
            portalUniforms.uColorC.value.setHex(p.r2);
        }
    }
};

function boot() {
    syncFXButtons();
    initThreeScene();
    initFxCanvas();
    initAuthCardTilt();
    initPasswordToggles();
    initAmbientGlitchPulse();

    document.querySelectorAll('.spidey-fx-toggle').forEach((btn) => {
        btn.addEventListener('click', toggleFX);
    });

    if (currentView === 'auth') {
        document.body.classList.add('is-auth-mode');
        animateAuthEntrance();
    } else {
        initTilts();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
} else {
    boot();
}