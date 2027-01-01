/* =====================================================================
   E-CART SPATIAL 3D ENGINE (v40 — Bespoke Stitch Project 11897291028292744508)
   WebGL Cobalt/Ice-Cyan Particle Void • Drag-to-Tilt Hero Vitrine
   Scroll-Scrubbed 3D Cinema Reel • Interactive 3D Product Lab Modal
   ===================================================================== */
(function () {
  const prefersReduced = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const canHover3D = () => Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) && !prefersReduced();
  const isNarrow = () => window.innerWidth < 960;
  const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const DROPS = [
    {
      key: 'phone', id: 'electronics-titanium-x1-pro', name: 'Titanium X1 Pro', label: 'Titanium X1 Pro Smartphone',
      short: 'TECH', cat: '01 · TITANIUM FLAGSHIP', chip: 'TITANIUM 256GB · ₹64,999',
      price: 64999, rating: 4.9, image: 'cobalt_phone_3d.jpg',
      desc: 'Aerospace-grade Grade 5 titanium chassis with chamfered edges, 120Hz Pro-Motion OLED, and spatial audio engine.',
      specs: [['PROCESSOR', 'A18 PRO · 3nm'], ['CHASSIS', 'GRADE 5 TITANIUM · 187g'], ['DISPLAY', '120Hz OLED · 2000 NITS']],
      colors: ['COBALT TITANIUM', 'OBSIDIAN SLATE', 'GLACIER SILVER'], sizes: ['128GB', '256GB', '512GB', '1TB'],
      hotspots: [
        { x: '26%', y: '26%', title: 'TRIPLE OPTIC ARRAY', desc: '48MP main lens with sapphire ring and crisp night telemetry.' },
        { x: '68%', y: '66%', title: 'CHAMFERED TITANIUM', desc: 'Micro-blasted Grade 5 frame finished with ice-cyan reflection.' }
      ]
    },
    {
      key: 'shoe', id: 'shoes-aerostride-carbon-runner', name: 'AeroStride Carbon', label: 'AeroStride Carbon Runner',
      short: 'SHOES', cat: '02 · SCULPTED FOOTWEAR', chip: 'CARBON PLATE · ₹14,999',
      price: 14999, rating: 4.8, image: 'cobalt_sneaker_3d.jpg',
      desc: 'Architectural white-and-obsidian engineered mesh runner suspended over a full-length woven carbon propulsion sole.',
      specs: [['UPPER', '3D ENGINEERED MESH'], ['MIDSOLE', 'WOVEN CARBON PLATE'], ['WEIGHT', 'FEATHERWEIGHT · 228g']],
      colors: ['GLACIER OBSIDIAN', 'COBALT PULSE', 'STEALTH CHROME'], sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
      hotspots: [
        { x: '36%', y: '44%', title: 'WOVEN CARBON SHANK', desc: 'High-rebound energy return engineered for urban sprints.' },
        { x: '66%', y: '34%', title: 'ARCHITECTURAL MESH', desc: 'Breathable mono-knit shell locks the midfoot securely.' }
      ]
    },
    {
      key: 'audio', id: 'electronics-studio-anc1-headphones', name: 'Studio ANC-1', label: 'Studio ANC-1 Headphones',
      short: 'AUDIO', cat: '03 · STUDIO AUDIO', chip: 'SPATIAL ANC · ₹24,999',
      price: 24999, rating: 4.9, image: 'cobalt_headphones_3d.jpg',
      desc: 'Brushed aluminum earcups paired with quilted obsidian leather cushions, lossless spatial audio, and 48h ANC playback.',
      specs: [['ACOUSTICS', '45MM TITANIUM DRIVER'], ['NOISE CANCEL', 'HYBRID 50dB ANC'], ['BATTERY', '48 HOURS · USB-C']],
      colors: ['SILVER OBSIDIAN', 'ICE TITANIUM', 'MIDNIGHT BLUE'], sizes: ['STD'],
      hotspots: [
        { x: '60%', y: '56%', title: 'BRUSHED ALUMINUM CUP', desc: 'CNC-spun acoustic chamber minimizes distortion.' },
        { x: '46%', y: '20%', title: 'QUILTED LAMBSKIN BAND', desc: 'Zero-pressure comfort engineered for all-day sessions.' }
      ]
    },
    {
      key: 'apparel', id: 'clothes-apex-3l-tech-shell', name: 'Apex 3L Tech Shell', label: 'Apex 3L Tech Shell Jacket',
      short: 'APPAREL', cat: '04 · TECHNICAL OUTERWEAR', chip: '3L WATERPROOF · ₹18,499',
      price: 18499, rating: 4.7, image: 'cobalt_jacket_3d.jpg',
      desc: 'Minimal architectural matte-black shell featuring sealed reflective seams, structured collar, and storm-proof zips.',
      specs: [['MEMBRANE', '3-LAYER WATERPROOF'], ['CONSTRUCTION', 'LASER-TAPED SEAMS'], ['FIT', 'ARTICULATED TAILORED']],
      colors: ['OBSIDIAN MATTE', 'SLATE STORM', 'COBALT TRIM'], sizes: ['S', 'M', 'L', 'XL'],
      hotspots: [
        { x: '48%', y: '22%', title: 'STRUCTURED STORM COLLAR', desc: 'High-neck wind block lined with breathable micro-fleece.' },
        { x: '34%', y: '54%', title: 'SEALED REFLECTIVE SEAMS', desc: 'Weather-tight lamination with low-light cobalt trim.' }
      ]
    },
    {
      key: 'watch', id: 'accessories-chrono-titanium-watch', name: 'Chrono Titanium', label: 'Chrono Titanium Smartwatch',
      short: 'WATCH', cat: '05 · PRECISION WEARABLE', chip: 'SAPPHIRE DIAL · ₹32,999',
      price: 32999, rating: 4.9, image: 'cobalt_watch_3d.jpg',
      desc: 'Octagonal brushed titanium bezel framing a deep cobalt-blue telemetry chronograph dial and sculpted sport strap.',
      specs: [['BEZEL', 'OCTAGONAL TITANIUM'], ['GLASS', 'DOMED SAPPHIRE'], ['WATER RATING', '10 ATM · 100M']],
      colors: ['COBALT DIAL', 'GLACIER STEEL', 'OBSIDIAN'], sizes: ['44MM', '47MM'],
      hotspots: [
        { x: '48%', y: '42%', title: 'COBALT TELEMETRY DIAL', desc: 'Sunburst metallic dial with live heart-rate sub-gauge.' },
        { x: '66%', y: '34%', title: 'PRECISION CROWN', desc: 'Knurled dual-action titanium pusher with haptic clicks.' }
      ]
    },
    {
      key: 'earbuds', id: 'electronics-frosted-earbuds-pro', name: 'Frosted Earbuds Pro', label: 'Frosted Smoke Earbuds Pro',
      short: 'BUDS', cat: '06 · POCKET AUDIO', chip: 'ICE-LED CASE · ₹11,999',
      price: 11999, rating: 4.8, image: 'cobalt_earbuds_3d.jpg',
      desc: 'Translucent frosted-smoke charging deck illuminated by an ice-blue status bar with dual-driver spatial buds.',
      specs: [['CASE SHELL', 'FROSTED POLYCARBONATE'], ['DRIVER', 'DUAL COAXIAL HI-RES'], ['ENDURANCE', '40H TOTAL · QI']],
      colors: ['FROSTED SMOKE', 'ICE SILVER', 'COBALT VOID'], sizes: ['STD'],
      hotspots: [
        { x: '56%', y: '40%', title: 'GLACIER LED STATUS BAR', desc: 'Diffused ice-cyan light strip tracks charge level live.' },
        { x: '46%', y: '68%', title: 'TRANSLUCENT CHASSIS', desc: 'Precision-engineered internal coil visible through frosted shell.' }
      ]
    }
  ];

  /* ---------- Progress Beam & Mobile Menu ---------- */
  function initNav() {
    const fill = document.getElementById('ec3d-progress-fill');
    let ticking = false;
    const upd = () => {
      const d = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (fill) fill.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / d)).toFixed(4)})`;
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();

    const btn = document.getElementById('ec3d-hamburger');
    const menu = document.getElementById('ec3d-mobile-menu');
    if (!btn || !menu) return;
    const setOpen = (open) => {
      btn.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open); menu.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('no-scroll', open);
      if (open) menu.querySelector('a')?.focus();
    };
    btn.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
    menu.querySelectorAll('[data-mnav]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault(); const act = a.dataset.mnav; setOpen(false);
      if (act === 'home') document.getElementById('nav-home-link')?.click();
      else if (act === 'showcase') document.getElementById('cinema-3d-runway')?.scrollIntoView({ behavior: 'smooth' });
      else if (act === 'orders') document.getElementById('orders-nav-link')?.click();
      else if (act === 'support') document.getElementById('customer-support-nav-link')?.click();
      else document.querySelector(`.ec-nav .category-link[data-category="${act}"]`)?.click();
    }));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); btn.focus(); } });
  }

  /* ---------- WebGL Cobalt & Ice-Cyan Particle Void ---------- */
  function initWebGL() {
    const canvas = document.getElementById('ec3d-canvas');
    if (!canvas) return;
    const boot = () => {
      if (!window.THREE) return false;
      const THREE = window.THREE;
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' }); } catch { return true; }
      if (!renderer || !renderer.getContext()) return true;
      const narrow = window.innerWidth < 820, reduced = prefersReduced();
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(46, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 80);
      camera.position.z = 11;
      const resize = () => {
        renderer.setPixelRatio(narrow ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
        camera.updateProjectionMatrix();
      };
      resize();
      const n = narrow ? 85 : 220;
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
      const pal = [new THREE.Color(0x3b82f6), new THREE.Color(0x38bdf8), new THREE.Color(0x94a3b8), new THREE.Color(0x1d4ed8)];
      for (let i = 0; i < n; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 26;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
        const c = pal[i % pal.length]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: narrow ? 0.08 : 0.065, vertexColors: true, transparent: true, opacity: 0.72 }));
      scene.add(pts);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.018, 8, 96), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14 }));
      ring.rotation.set(1.2, -0.25, 0); scene.add(ring);

      canvas.classList.add('is-ready');
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.classList.remove('is-ready'); });
      let mx = 0, my = 0, sy = 0, running = false;
      window.addEventListener('pointermove', (e) => { if (reduced || narrow) return; mx = (e.clientX / window.innerWidth - 0.5) * 0.6; my = (e.clientY / window.innerHeight - 0.5) * 0.5; }, { passive: true });
      window.addEventListener('scroll', () => { sy = window.scrollY; }, { passive: true });
      window.addEventListener('resize', resize, { passive: true });
      const clock = new THREE.Clock();
      const frame = (t) => { pts.rotation.y = t * 0.02 + mx * 0.16; pts.rotation.x = -my * 0.1 + sy * 0.00016; ring.rotation.z = t * 0.05 + sy * 0.00035; renderer.render(scene, camera); };
      const loop = () => { if (!running) return; if (document.hidden) { running = false; return; } frame(clock.getElapsedTime()); requestAnimationFrame(loop); };
      const start = () => { if (reduced) { frame(0.4); return; } if (!running && !document.hidden) { running = true; requestAnimationFrame(loop); } };
      document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
      frame(0.4); start(); return true;
    };
    if (!boot()) { let k = 0; const iv = setInterval(() => { if (boot() || ++k > 24) clearInterval(iv); }, 200); }
  }

  /* ---------- Hero Framed 3D Vitrine ---------- */
  function initHero() {
    const vit = document.getElementById('c-hero-vitrine');
    const mod = document.getElementById('c-hero-model');
    const img = document.getElementById('c-hero-img');
    const chip = document.getElementById('c-hero-chip');
    if (!vit || !mod) return;
    let cur = 0, drag = false, sx = 0, sy = 0, ry = 0, rx = 0;
    const setHero = (i) => {
      cur = i; const d = DROPS[i];
      vit.querySelectorAll('[data-hsw]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.hsw) === i));
      if (img) { img.style.opacity = '0.15'; setTimeout(() => { img.src = d.image; img.alt = d.label; img.style.opacity = '1'; }, 120); }
      if (chip) chip.textContent = d.chip;
    };
    vit.querySelectorAll('[data-hsw]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); setHero(Number(b.dataset.hsw)); }));
    vit.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = true; sx = e.clientX; sy = e.clientY; });
    window.addEventListener('pointermove', (e) => {
      if (prefersReduced()) return;
      if (drag) {
        ry = Math.max(-32, Math.min(32, ry + (e.clientX - sx) * 0.25));
        rx = Math.max(-22, Math.min(22, rx - (e.clientY - sy) * 0.2));
        sx = e.clientX; sy = e.clientY;
        mod.style.transform = `perspective(1200px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
      } else if (canHover3D() && e.target.closest?.('#c-hero-vitrine')) {
        const r = vit.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        mod.style.transform = `perspective(1200px) rotateX(${(-py * 16).toFixed(1)}deg) rotateY(${(px * 22).toFixed(1)}deg)`;
      }
    }, { passive: true });
    window.addEventListener('pointerup', () => { drag = false; });
    vit.addEventListener('pointerleave', () => { if (!drag) mod.style.transform = ''; });
    document.getElementById('c-hero-inspect')?.addEventListener('click', () => window.ECart3DLab?.open(cur));
  }

  /* ---------- Sticky Scroll-Scrubbed 3D Cinema Showcase ---------- */
  function initCinema() {
    const sec = document.getElementById('cinema-3d-runway'), track = document.getElementById('c-cinema-track');
    const obj = document.getElementById('c-cinema-obj'), img = document.getElementById('c-cinema-img');
    const frameLbl = document.getElementById('c-frame-lbl'), fill = document.getElementById('c-timeline-fill');
    const cat = document.getElementById('c-cinema-cat'), title = document.getElementById('c-cinema-title'), desc = document.getElementById('c-cinema-desc');
    const buy = document.getElementById('c-cinema-buy'), buyLbl = document.getElementById('c-cinema-buy-lbl');
    const specsWrap = document.getElementById('c-cinema-specs');
    const autoBtn = document.getElementById('c-autoplay-btn'), autoLbl = document.getElementById('c-autoplay-lbl');
    const beats = Array.from(document.querySelectorAll('[data-cbeat]'));
    if (!sec || !track || !obj) return;

    const list = [DROPS[0], DROPS[1], DROPS[2], DROPS[3]];
    let active = -1, auto = null;
    const setBeat = (i) => {
      if (i === active) return; active = i; const d = list[i];
      if (cat) cat.textContent = d.cat; if (title) title.textContent = d.name; if (desc) desc.textContent = d.desc;
      if (buyLbl) buyLbl.textContent = `Add to Bag — ${INR.format(d.price)}`;
      if (buy) { buy.dataset.id = d.id; buy.dataset.name = d.name; buy.dataset.price = d.price.toFixed(2); buy.dataset.image = d.image; }
      if (img) { img.style.opacity = '0.15'; setTimeout(() => { img.src = d.image; img.alt = d.label; img.style.opacity = '1'; }, 100); }
      if (specsWrap) specsWrap.innerHTML = d.specs.map(([k, v]) => `<div class="c-spec-row"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join('');
      beats.forEach((b, bi) => b.classList.toggle('is-active', bi === i));
    };
    const render = (p) => {
      const c = Math.max(0, Math.min(1, p));
      if (frameLbl) frameLbl.textContent = `FRAME ${String(Math.max(1, Math.round(c * 100))).padStart(2, '0')} / 100`;
      if (fill) fill.style.transform = `scaleX(${Math.max(0.08, c).toFixed(4)})`;
      setBeat(Math.min(list.length - 1, Math.floor(c * list.length)));
      if (!prefersReduced() && !isNarrow()) {
        obj.style.transform = `rotateY(${(Math.sin(c * Math.PI * 2) * 16).toFixed(1)}deg) rotateX(${(Math.cos(c * Math.PI * 2) * 7).toFixed(1)}deg) scale(${(0.95 + Math.sin(c * Math.PI) * 0.1).toFixed(3)})`;
      }
    };
    let tk = false;
    window.addEventListener('scroll', () => {
      if (auto || sec.classList.contains('hidden') || tk) return; tk = true;
      requestAnimationFrame(() => {
        const r = track.getBoundingClientRect();
        render(-r.top / Math.max(1, track.offsetHeight - window.innerHeight * 0.8)); tk = false;
      });
    }, { passive: true });
    const stop = () => { if (auto) { clearInterval(auto); auto = null; } autoBtn?.classList.remove('is-playing'); if (autoLbl) autoLbl.textContent = 'Auto Play'; };
    beats.forEach((b, i) => b.addEventListener('click', () => { stop(); render(i / list.length + 0.05); }));
    autoBtn?.addEventListener('click', () => {
      if (auto) { stop(); return; }
      let p = 0; autoBtn.classList.add('is-playing'); if (autoLbl) autoLbl.textContent = 'Pause';
      auto = setInterval(() => { p = (p + 0.015) % 1; render(p); }, 60);
    });
    document.getElementById('c-cinema-lab')?.addEventListener('click', () => window.ECart3DLab?.open(Math.max(0, active)));
    setBeat(0); render(0.02);
  }

  /* ---------- 3x2 Trending Cobalt 3D Drops Grid ---------- */
  function initDrops() {
    const grid = document.getElementById('c-drops-grid');
    if (!grid) return;
    grid.innerHTML = DROPS.map((d, i) => `
      <article class="c-drop-card">
        <div class="c-drop-media">
          <span class="c-drop-rate">${d.rating.toFixed(1)} &#9733;</span>
          <img src="${esc(d.image)}" alt="${esc(d.label)}" class="blend-cobalt" loading="lazy">
          <button type="button" class="c-drop-inspect" data-clab="${i}">Inspect 3D</button>
        </div>
        <h3 class="c-drop-title">${esc(d.label)}</h3>
        <div class="c-drop-foot">
          <span class="c-drop-price">${INR.format(d.price)}</span>
          <button type="button" class="add-to-cart-btn ec-btn-primary !py-1.5 !px-3.5 !text-xs" data-id="${esc(d.id)}" data-name="${esc(d.label)}" data-price="${d.price.toFixed(2)}" data-image="${esc(d.image)}">+ Add to Bag</button>
        </div>
      </article>`).join('');
    grid.querySelectorAll('[data-clab]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); window.ECart3DLab?.open(Number(b.dataset.clab)); }));
    grid.querySelectorAll('.c-drop-card').forEach((card, i) => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', (e) => { if (!e.target.closest('button')) window.ECart3DLab?.open(i); });
    });
  }

  /* ---------- Interactive 3D Product Lab Modal ---------- */
  function initLab() {
    const modal = document.createElement('div');
    modal.id = 'ec3d-lab-modal'; modal.className = 'hidden';
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Interactive 3D Product Lab');
    modal.innerHTML = `
      <div class="c-lab-shell">
        <button type="button" class="c-lab-close" id="c-lab-close" aria-label="Close 3D Lab"><i class="fas fa-xmark"></i></button>
        <div>
          <div class="c-lab-vitrine spatial-grid-bg" id="c-lab-vit">
            <div class="absolute inset-0 cobalt-bloom pointer-events-none"></div>
            <div style="position:absolute;top:1rem;left:1.1rem;right:1.1rem;display:flex;justify-content:space-between;pointer-events:none;font-family:var(--font-mono);font-size:0.68rem;color:var(--muted)">
              <span>DRAG 360&deg; &middot; CLICK HOTSPOTS</span><span id="c-lab-ang" style="color:var(--cyan)">YAW: 0&deg; &middot; PITCH: 0&deg;</span>
            </div>
            <div class="c-lab-model" id="c-lab-mod">
              <img id="c-lab-img" src="cobalt_phone_3d.jpg" alt="3D Product" class="blend-cobalt">
              <div id="c-lab-hs"></div>
            </div>
            <div class="c-hs-callout"><strong id="c-hs-t"></strong><span id="c-hs-d"></span></div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 mt-3">
            <div class="flex flex-wrap gap-1.5">
              <button type="button" class="c-angle-btn is-active" data-ang="0,0,1">DEFAULT</button>
              <button type="button" class="c-angle-btn" data-ang="-14,26,1.06">3/4 PROFILE</button>
              <button type="button" class="c-angle-btn" data-ang="18,-22,1.08">LOW TILT</button>
              <button type="button" class="c-angle-btn" data-ang="0,0,1.2">MACRO</button>
            </div>
            <button type="button" class="ec-btn-secondary !py-1.5 !px-3.5 !text-xs font-mono-hud" id="c-lab-next"><i class="fas fa-right-left mr-1"></i> SWITCH</button>
          </div>
        </div>
        <div class="flex flex-col gap-4">
          <div>
            <span id="c-lab-cat" class="c-pill-badge">TECH</span>
            <h2 id="c-lab-title" class="c-cinema-title !text-3xl !mt-3 !mb-1"></h2>
            <p id="c-lab-price" class="font-mono-hud text-2xl font-semibold text-[#38bdf8]"></p>
            <p id="c-lab-desc" class="text-sm text-[#94a3b8] mt-2 leading-relaxed"></p>
          </div>
          <div class="border-t border-[#222c3c] pt-3">
            <span class="ec-label">FINISH — <span id="c-lab-col-lbl" class="text-white"></span></span>
            <div class="flex flex-wrap gap-2 mt-2" id="c-lab-cols"></div>
          </div>
          <div class="border-t border-[#222c3c] pt-3">
            <span class="ec-label">SIZE / CAPACITY</span>
            <div class="flex flex-wrap gap-2 mt-2" id="c-lab-sizes"></div>
          </div>
          <div class="space-y-1.5 border-t border-[#222c3c] pt-3" id="c-lab-specs"></div>
          <button type="button" id="c-lab-add" class="add-to-cart-btn ec-btn-primary w-full !py-3 !text-sm"><i class="fas fa-bag-shopping mr-2"></i><span id="c-lab-add-lbl">Add to Bag</span></button>
        </div>
      </div>`;
    document.body.appendChild(modal);

    let idx = 0, yaw = 0, pitch = 0, zoom = 1, drag = false, sx = 0, sy = 0;
    const mod = modal.querySelector('#c-lab-mod'), ang = modal.querySelector('#c-lab-ang');
    const pose = () => { mod.style.transform = `perspective(1200px) rotateX(${pitch.toFixed(1)}deg) rotateY(${yaw.toFixed(1)}deg) scale(${zoom})`; ang.textContent = `YAW: ${Math.round(yaw)}° · PITCH: ${Math.round(pitch)}°`; };
    const show = (i) => {
      idx = (i + DROPS.length) % DROPS.length; const d = DROPS[idx];
      modal.querySelector('#c-lab-img').src = d.image; modal.querySelector('#c-lab-img').alt = d.label;
      modal.querySelector('#c-lab-cat').textContent = d.cat; modal.querySelector('#c-lab-title').textContent = d.label;
      modal.querySelector('#c-lab-price').textContent = INR.format(d.price); modal.querySelector('#c-lab-desc').textContent = d.desc;
      modal.querySelector('#c-lab-add-lbl').textContent = `Add to Bag — ${INR.format(d.price)}`;
      const add = modal.querySelector('#c-lab-add'); add.dataset.id = d.id; add.dataset.name = d.label; add.dataset.price = d.price.toFixed(2); add.dataset.image = d.image;
      const hs = modal.querySelector('#c-lab-hs');
      hs.innerHTML = d.hotspots.map((h, hi) => `<button type="button" class="c-hotspot ${hi === 0 ? 'is-active' : ''}" style="left:${h.x};top:${h.y}" data-hi="${hi}" aria-label="${esc(h.title)}"><i class="fas fa-plus text-xs"></i></button>`).join('');
      const setHs = (hi) => { const h = d.hotspots[hi]; modal.querySelector('#c-hs-t').textContent = h.title; modal.querySelector('#c-hs-d').textContent = h.desc; hs.querySelectorAll('.c-hotspot').forEach((b, bi) => b.classList.toggle('is-active', bi === hi)); };
      setHs(0); hs.querySelectorAll('.c-hotspot').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); setHs(Number(b.dataset.hi)); }));
      const cols = modal.querySelector('#c-lab-cols'); modal.querySelector('#c-lab-col-lbl').textContent = d.colors[0];
      cols.innerHTML = d.colors.map((c, ci) => `<button type="button" class="c-swatch-btn ${ci === 0 ? 'is-active' : ''}">${esc(c)}</button>`).join('');
      cols.querySelectorAll('.c-swatch-btn').forEach((b) => b.addEventListener('click', () => { cols.querySelectorAll('.c-swatch-btn').forEach((x) => x.classList.toggle('is-active', x === b)); modal.querySelector('#c-lab-col-lbl').textContent = b.textContent; }));
      const sizes = modal.querySelector('#c-lab-sizes');
      sizes.innerHTML = d.sizes.map((s, si) => `<button type="button" class="c-size-btn ${si === 1 || d.sizes.length === 1 ? 'is-active' : ''}">${esc(s)}</button>`).join('');
      sizes.querySelectorAll('.c-size-btn').forEach((b) => b.addEventListener('click', () => sizes.querySelectorAll('.c-size-btn').forEach((x) => x.classList.toggle('is-active', x === b))));
      modal.querySelector('#c-lab-specs').innerHTML = d.specs.map(([k, v]) => `<div class="c-spec-row"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join('');
      yaw = 0; pitch = 0; zoom = 1; pose();
    };
    modal.querySelector('#c-lab-vit').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = true; sx = e.clientX; sy = e.clientY; });
    window.addEventListener('pointermove', (e) => { if (!drag) return; yaw = Math.max(-42, Math.min(42, yaw + (e.clientX - sx) * 0.35)); pitch = Math.max(-28, Math.min(28, pitch - (e.clientY - sy) * 0.25)); sx = e.clientX; sy = e.clientY; pose(); }, { passive: true });
    window.addEventListener('pointerup', () => { drag = false; });
    modal.querySelectorAll('.c-angle-btn').forEach((b) => b.addEventListener('click', () => { const [p, y, z] = b.dataset.ang.split(',').map(Number); pitch = p; yaw = y; zoom = z; pose(); modal.querySelectorAll('.c-angle-btn').forEach((x) => x.classList.toggle('is-active', x === b)); }));
    modal.querySelector('#c-lab-next').addEventListener('click', () => show(idx + 1));
    const close = () => { modal.classList.add('hidden'); document.body.classList.remove('no-scroll'); };
    modal.querySelector('#c-lab-close').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => {
      if (modal.classList.contains('hidden')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'ArrowLeft') show(idx - 1);
    });
    window.ECart3DLab = { open: (i = 0) => { show(i); modal.classList.remove('hidden'); document.body.classList.add('no-scroll'); modal.querySelector('#c-lab-close')?.focus(); }, close };
  }

  /* ---------- Tilt, Fly-to-Bag & Section Sync ---------- */
  function initTiltAndSync() {
    if (canHover3D()) {
      const SEL = '.c-drop-card, .c-world-card, .product-card, .bento-tile';
      let cur = null, raf = 0;
      document.addEventListener('pointermove', (e) => {
        const card = e.target.closest?.(SEL);
        if (cur && cur !== card) { cur.style.transform = ''; cur = null; }
        if (!card) return; cur = card;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(1, r.width), py = (e.clientY - r.top) / Math.max(1, r.height);
        if (raf) return;
        raf = requestAnimationFrame(() => { if (cur) cur.style.transform = `perspective(1000px) rotateX(${((0.5 - py) * 7).toFixed(2)}deg) rotateY(${((px - 0.5) * 9).toFixed(2)}deg) translate3d(0, -3px, 0)`; raf = 0; });
      }, { passive: true });
      document.addEventListener('pointerleave', () => { if (cur) { cur.style.transform = ''; cur = null; } });
    }
    if (!prefersReduced()) {
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-btn'), bag = document.getElementById('cart-button');
        if (!btn || !bag) return;
        const br = btn.getBoundingClientRect(), tr = bag.getBoundingClientRect();
        const dot = document.createElement('span'); dot.className = 'ec3d-fly-dot';
        dot.style.left = `${br.left + br.width / 2 - 6}px`; dot.style.top = `${br.top + br.height / 2 - 6}px`;
        document.body.appendChild(dot);
        requestAnimationFrame(() => { dot.style.transform = `translate3d(${tr.left + tr.width / 2 - br.left - br.width / 2}px, ${tr.top + tr.height / 2 - br.top - br.height / 2}px, 0) scale(0.35)`; dot.style.opacity = '0.2'; });
        setTimeout(() => dot.remove(), 620);
      });
    }
    const hero = document.getElementById('hero-section'), cinema = document.getElementById('cinema-3d-runway');
    const worlds = document.getElementById('c-worlds-section'), drops = document.getElementById('c-signature-drops');
    const gallery = document.getElementById('ec3d-gallery-band'), cats = document.getElementById('categories-section');
    const listing = document.getElementById('product-listing-section'), auth = document.getElementById('auth-section');
    if (hero) {
      const sync = () => {
        const hOn = !hero.classList.contains('hidden'), aOn = auth && !auth.classList.contains('hidden');
        const cOn = cats && !cats.classList.contains('hidden'), lOn = listing && !listing.classList.contains('hidden');
        cinema?.classList.toggle('hidden', !hOn); worlds?.classList.toggle('hidden', !hOn); drops?.classList.toggle('hidden', !hOn);
        gallery?.classList.toggle('hidden', aOn || (!cOn && !lOn));
      };
      const obs = new MutationObserver(sync);
      [hero, cats, listing, auth].forEach((el) => el && obs.observe(el, { attributes: true, attributeFilter: ['class'] }));
      sync();
    }
    document.getElementById('auth-back-store-btn')?.addEventListener('click', () => document.getElementById('nav-home-link')?.click());
    document.querySelectorAll('[data-scroll-to]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(el.dataset.scrollTo)?.scrollIntoView({ behavior: 'smooth' }); }));
    document.querySelectorAll('[data-world-cat]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); document.querySelector(`.ec-nav .category-link[data-category="${el.dataset.worldCat}"]`)?.click(); }));
  }

  function initBagEnhancements() {
    const drawer = document.getElementById('cart-dropdown');
    if (!drawer) return;
    const h3 = drawer.querySelector('h3');
    if (h3 && !drawer.querySelector('#bag-count-chip')) {
      const chip = document.createElement('span');
      chip.id = 'bag-count-chip'; chip.className = 'bag-count-chip'; chip.textContent = '00';
      const closeBtn = h3.querySelector('#bag-close-btn');
      if (closeBtn) h3.insertBefore(chip, closeBtn); else h3.appendChild(chip);
    }
    const checkoutBtn = document.getElementById('checkout-button');
    if (checkoutBtn?.parentElement && !drawer.querySelector('.bag-promo-strip')) {
      const strip = document.createElement('div');
      strip.className = 'bag-promo-strip';
      strip.innerHTML = '<button type="button" class="bag-promo-pill" data-copy-code="SAVE20">SAVE20 · 20%</button><button type="button" class="bag-promo-pill" data-copy-code="WELCOME10">WELCOME10 · 10%</button><button type="button" class="bag-promo-pill" data-copy-code="FLAT500">FLAT500 · ₹500</button>';
      checkoutBtn.parentElement.insertAdjacentElement('beforebegin', strip);
    }
    const syncCount = () => {
      const chip = document.getElementById('bag-count-chip');
      const cnt = document.getElementById('cart-count')?.textContent || '0';
      if (chip) chip.textContent = String(cnt).padStart(2, '0');
    };
    const cc = document.getElementById('cart-count');
    if (cc) new MutationObserver(syncCount).observe(cc, { childList: true, characterData: true, subtree: true });
    syncCount();
  }
  const boot = () => { initNav(); initWebGL(); initHero(); initCinema(); initDrops(); initLab(); initTiltAndSync(); setTimeout(initBagEnhancements, 120); if (canHover3D()) { let sr = 0; document.addEventListener("pointermove", (e) => { const t = e.target.closest?.("#c-hero-vitrine, .c-cinema-sticky, .c-world-card, .c-drop-card"); if (!t || sr) return; sr = requestAnimationFrame(() => { const r = t.getBoundingClientRect(); t.style.setProperty("--sx", `${(((e.clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(1)}%`); t.style.setProperty("--sy", `${(((e.clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(1)}%`); sr = 0; }); }, { passive: true }); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
