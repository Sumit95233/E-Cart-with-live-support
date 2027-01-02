import { MirchScene } from './scene.js';

const PRODUCTS = {
  mitha: {
    id: 'mitha',
    name: 'Mitha',
    shu: '2,500 SHU',
    price: 299,
    swatch: '#e09f2d',
    note: 'Sweet roasted jaggery warmth. Zero tears, maximum crunch.',
    spec: '200 g glass jar · Cold-pressed groundnut oil · Small batch',
  },
  mirch: {
    id: 'mirch',
    name: 'Mirch',
    shu: '22,000 SHU',
    price: 349,
    swatch: '#c51621',
    note: 'Crisp garlic crunch. Polite for three seconds, then it wakes up.',
    spec: '200 g glass jar · Guntur red & Malabar pepper · Zero preservatives',
  },
  tabahi: {
    id: 'tabahi',
    name: 'Tabahi',
    shu: '120,000 SHU',
    price: 399,
    swatch: '#221415',
    note: 'Bhut Jolokia smoke. Do not call us tomorrow morning.',
    spec: '200 g glass jar · Double-tempered ghost chilli · Handle with respect',
  },
};

const PAIRINGS = {
  egg: 'Crispy lace edges, runny yolk, one reckless red spoonful.',
  noodles: 'Two-minute Maggi promoted to a questionable midnight luxury.',
  dosa: 'Paper-crisp ghee dosa with a bright crimson trail inside.',
  momos: 'Steamed street momos upgraded straight past the red chutney.',
  rice: 'Hot plain rice, one spoon of Mirch, suddenly you forgot the dal.',
};

const STORAGE_KEY = 'mirch_bag_v1';
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  tier: 'mirch',
  qty: 1,
  bag: loadBag(),
  promoApplied: false,
  lastFocus: null,
};

function loadBag() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((i) => i && PRODUCTS[i.id] && i.qty > 0) : [];
  } catch {
    return [];
  }
}

function saveBag() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bag));
  } catch {
    // ignore quota errors
  }
}

function formatINR(num) {
  return '\u20B9' + Math.round(num).toLocaleString('en-IN');
}

function showToast(message) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.textContent = message;
  region.appendChild(el);
  window.setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    window.setTimeout(() => el.remove(), 260);
  }, 2400);
}

// ---- Initialize 3D Stage (with clean WebGL fallback) ----
let scene = null;
const canvas = document.getElementById('mirch-canvas');
const fallback = document.getElementById('webgl-fallback');

function updateCutUI(count, quip) {
  const cEl = document.getElementById('cut-count');
  const qEl = document.getElementById('cut-quip');
  if (cEl) cEl.textContent = String(count);
  if (qEl && quip) qEl.textContent = quip;
}

function updateHeatUI(heat, stage, temp) {
  const fill = document.getElementById('heat-fill');
  const stEl = document.getElementById('heat-stage');
  const tEl = document.getElementById('heat-temp');
  const bar = document.getElementById('heat-progressbar');
  if (fill) fill.style.transform = `scaleX(${Math.max(0, Math.min(1, heat))})`;
  if (stEl) stEl.textContent = stage;
  if (tEl) tEl.textContent = `${temp}\u00B0C`;
  if (bar) bar.setAttribute('aria-valuenow', String(Math.round(heat * 100)));
}

try {
  scene = new MirchScene(canvas, {
    onCut: updateCutUI,
    onHeat: updateHeatUI,
    onSelectTier: (tierKey) => setSelectedTier(tierKey, true),
  });
} catch (err) {
  console.warn('WebGL stage unavailable:', err);
  if (fallback) fallback.hidden = false;
  if (canvas) canvas.style.display = 'none';
}

// ---- Smooth Scroll (Lenis + GSAP ScrollTrigger) ----
let lenis = null;
const progressFill = document.getElementById('progress-fill');
const scrollCue = document.getElementById('scroll-cue');
const chapters = [...document.querySelectorAll('section.chapter')];
const navLinks = [...document.querySelectorAll('.nav-pill a[data-chapter]')];
const dotButtons = [...document.querySelectorAll('.chapter-dots button[data-dot]')];

function computeSceneProgress(scrollY) {
  const centers = chapters.map((ch) => {
    const stickySpan = Math.max(0, ch.offsetHeight - window.innerHeight);
    return ch.offsetTop + stickySpan * 0.45;
  });
  if (centers.length < 2) return 0;
  if (scrollY <= centers[0]) return 0;
  const last = centers.length - 1;
  if (scrollY >= centers[last]) return 1;
  for (let i = 0; i < last; i++) {
    if (scrollY >= centers[i] && scrollY <= centers[i + 1]) {
      const local = (scrollY - centers[i]) / Math.max(1, centers[i + 1] - centers[i]);
      return (i + local) / last;
    }
  }
  return 0;
}

function updateScrollUI() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const rawP = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  const sceneP = computeSceneProgress(window.scrollY);
  if (scene) scene.setScrollProgress(sceneP);
  const p = rawP;
  if (progressFill) progressFill.style.transform = `scaleX(${p})`;
  if (scrollCue) scrollCue.classList.toggle('is-hidden', p > 0.06);

  // Active chapter detection
  const vhMid = window.innerHeight * 0.42;
  let activeSec = chapters[0];
  for (const ch of chapters) {
    const r = ch.getBoundingClientRect();
    if (r.top <= vhMid && r.bottom >= vhMid * 0.4) {
      activeSec = ch;
    }
  }
  if (activeSec) {
    const theme = activeSec.dataset.theme || 'lagoon';
    document.body.className = `theme-${theme}`;
    const id = activeSec.id;
    navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.chapter === id));
    dotButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.dot === id));
  }
}

if (!prefersReduced && typeof window.Lenis === 'function') {
  lenis = new window.Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.4,
  });

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    lenis.on('scroll', () => {
      window.ScrollTrigger.update();
      updateScrollUI();
    });
    window.gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    window.gsap.ticker.lagSmoothing(0);
  } else {
    lenis.on('scroll', updateScrollUI);
    const rafLoop = (t) => {
      lenis.raf(t);
      requestAnimationFrame(rafLoop);
    };
    requestAnimationFrame(rafLoop);
  }
} else {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        updateScrollUI();
        ticking = false;
      });
    }
  }, { passive: true });
}

window.addEventListener('resize', updateScrollUI);
updateScrollUI();

// Hero entrance choreography via GSAP
if (window.gsap && !prefersReduced) {
  window.gsap.from('.hero-copy > *', {
    y: 28,
    opacity: 0,
    duration: 0.85,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });
}

// Scroll-jump helper
function jumpTo(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset: 0, duration: 1.1 });
  } else {
    el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }
}

document.querySelectorAll('[data-jump]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    jumpTo(el.getAttribute('data-jump'));
  });
});

// ---- Chapter 1: Tray Bang ----
document.getElementById('tap-tray-btn')?.addEventListener('click', () => {
  if (scene) scene.triggerTrayBang();
  showToast('Careful. They wake up fast.');
});

// ---- Chapter 2: Slice Controls ----
document.getElementById('slice-all-btn')?.addEventListener('click', () => {
  if (scene) {
    scene.sliceNextChilli();
  } else {
    const cur = Number(document.getElementById('cut-count')?.textContent || 0) + 1;
    updateCutUI(cur, 'Clean rings.');
  }
});
document.getElementById('reset-board-btn')?.addEventListener('click', () => {
  if (scene) scene.resetBoard();
});

// ---- Chapter 3: Hold the Flame ----
const holdBtn = document.getElementById('hold-heat-btn');
const holdLabel = document.getElementById('hold-heat-label');

function startHeat() {
  if (!holdBtn) return;
  holdBtn.classList.add('is-heating');
  holdBtn.setAttribute('aria-pressed', 'true');
  if (holdLabel) holdLabel.textContent = 'Simmering...';
  if (scene) scene.setHeating(true);
}

function stopHeat() {
  if (!holdBtn || !holdBtn.classList.contains('is-heating')) return;
  holdBtn.classList.remove('is-heating');
  holdBtn.setAttribute('aria-pressed', 'false');
  if (holdLabel) holdLabel.textContent = 'Hold the flame';
  if (scene) {
    scene.setHeating(false);
    if (scene.heat >= 0.58 && scene.heat <= 0.8) {
      showToast('Gold! Right off the flame.');
    } else if (scene.heat > 0.8) {
      showToast('Uh oh. Smoke alarm energy.');
    }
  }
}

if (holdBtn) {
  holdBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { holdBtn.setPointerCapture?.(e.pointerId); } catch {}
    startHeat();
  });
  holdBtn.addEventListener('pointerup', stopHeat);
  holdBtn.addEventListener('pointercancel', stopHeat);
  holdBtn.addEventListener('pointerleave', stopHeat);
  holdBtn.addEventListener('keydown', (e) => {
    if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
      e.preventDefault();
      startHeat();
    }
  });
  holdBtn.addEventListener('keyup', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') stopHeat();
  });
}

document.getElementById('reset-pan-btn')?.addEventListener('click', () => {
  if (scene) scene.resetPan();
  else updateHeatUI(0, 'Pale', 72);
  showToast('Fresh garlic in cold oil.');
});

// ---- Chapter 4: Variant Selection & Commerce ----
const tierTabs = [...document.querySelectorAll('.variant-tab[data-tier]')];
const noteEl = document.getElementById('tier-note');
const specEl = document.getElementById('tier-spec');
const qtyValEl = document.getElementById('qty-value');
const addLabelEl = document.getElementById('add-to-bag-label');

function syncBuyLabel() {
  const p = PRODUCTS[state.tier];
  if (qtyValEl) qtyValEl.textContent = String(state.qty);
  if (addLabelEl && p) addLabelEl.textContent = `Add to bag \u00B7 ${formatINR(p.price * state.qty)}`;
}

function setSelectedTier(tierKey, announce = false) {
  if (!PRODUCTS[tierKey]) return;
  state.tier = tierKey;
  const p = PRODUCTS[tierKey];
  tierTabs.forEach((tab) => {
    const active = tab.dataset.tier === tierKey;
    tab.classList.toggle('is-selected', active);
    tab.setAttribute('aria-checked', String(active));
  });
  if (noteEl) noteEl.textContent = p.note;
  if (specEl) specEl.textContent = p.spec;
  if (scene) scene.selectTier(tierKey);
  syncBuyLabel();
  if (announce) showToast(`${p.name} selected (${p.shu})`);
}

tierTabs.forEach((tab) => {
  tab.addEventListener('click', () => setSelectedTier(tab.dataset.tier));
});

document.getElementById('qty-minus')?.addEventListener('click', () => {
  state.qty = Math.max(1, state.qty - 1);
  syncBuyLabel();
});
document.getElementById('qty-plus')?.addEventListener('click', () => {
  state.qty = Math.min(12, state.qty + 1);
  syncBuyLabel();
});

document.getElementById('add-to-bag-btn')?.addEventListener('click', () => {
  const p = PRODUCTS[state.tier];
  const existing = state.bag.find((i) => i.id === p.id);
  if (existing) {
    existing.qty = Math.min(20, existing.qty + state.qty);
  } else {
    state.bag.push({ id: p.id, qty: state.qty });
  }
  saveBag();
  renderBag();
  if (scene) scene.triggerBagHop();
  showToast(`Added ${state.qty}\u00D7 ${p.name} to bag`);
});

// ---- Chapter 5: Food Pairings ----
const pairChips = [...document.querySelectorAll('.pair-chip[data-pair]')];
const pairCaption = document.getElementById('pair-caption');
pairChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const key = chip.dataset.pair;
    pairChips.forEach((c) => {
      const active = c === chip;
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-selected', String(active));
    });
    if (pairCaption) pairCaption.textContent = PAIRINGS[key] || '';
    if (scene) scene.setPairing(key);
  });
});

// ---- Chapter 6: Finale Actions ----
document.getElementById('finale-again-btn')?.addEventListener('click', () => {
  if (scene) scene.triggerTrayBang();
  jumpTo('#s1');
});
document.getElementById('finale-chaas-btn')?.addEventListener('click', () => {
  if (scene) scene.triggerMilkSplash();
  showToast('Smart choice. Chilled chaas inbound.');
  jumpTo('#s5');
});

// ---- Slide-in Bag Drawer ----
const drawer = document.getElementById('bag-drawer');
const backdrop = document.getElementById('drawer-backdrop');
const bagOpenBtn = document.getElementById('bag-open-btn');
const bagCloseBtn = document.getElementById('bag-close-btn');
const bagCountEl = document.getElementById('bag-count');
const bagItemsEl = document.getElementById('bag-items');
const subEl = document.getElementById('bag-subtotal');
const discRowEl = document.getElementById('bag-discount-row');
const discEl = document.getElementById('bag-discount');
const totalEl = document.getElementById('bag-total');
const promoForm = document.getElementById('promo-form');
const promoInput = document.getElementById('promo-input');
const promoStatus = document.getElementById('promo-status');

function renderBag() {
  const totalCount = state.bag.reduce((sum, i) => sum + i.qty, 0);
  if (bagCountEl) bagCountEl.textContent = String(totalCount);
  if (!bagItemsEl) return;

  bagItemsEl.textContent = '';
  if (state.bag.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'bag-empty';
    empty.textContent = 'Your bag is still calm. Pick a jar of Mitha, Mirch, or Tabahi.';
    bagItemsEl.appendChild(empty);
  } else {
    state.bag.forEach((item) => {
      const p = PRODUCTS[item.id];
      if (!p) return;
      const row = document.createElement('div');
      row.className = 'bag-item';

      const swatch = document.createElement('span');
      swatch.className = 'tier-swatch';
      swatch.style.background = p.swatch;

      const meta = document.createElement('div');
      meta.className = 'bag-item-meta';
      const title = document.createElement('strong');
      title.textContent = p.name;
      const info = document.createElement('span');
      info.textContent = `${p.shu} \u00B7 ${formatINR(p.price)} each`;
      meta.append(title, info);

      const acts = document.createElement('div');
      acts.className = 'bag-item-actions';

      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'mini-qty';
      minus.textContent = '\u2212';
      minus.setAttribute('aria-label', `Remove one ${p.name}`);
      minus.addEventListener('click', () => {
        item.qty -= 1;
        if (item.qty <= 0) state.bag = state.bag.filter((x) => x.id !== item.id);
        saveBag();
        renderBag();
      });

      const q = document.createElement('span');
      q.className = 'mono-num';
      q.style.minWidth = '20px';
      q.style.textAlign = 'center';
      q.textContent = String(item.qty);

      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'mini-qty';
      plus.textContent = '+';
      plus.setAttribute('aria-label', `Add one ${p.name}`);
      plus.addEventListener('click', () => {
        item.qty = Math.min(20, item.qty + 1);
        saveBag();
        renderBag();
      });

      acts.append(minus, q, plus);
      row.append(swatch, meta, acts);
      bagItemsEl.appendChild(row);
    });
  }

  const subtotal = state.bag.reduce((sum, i) => sum + (PRODUCTS[i.id]?.price || 0) * i.qty, 0);
  const discount = state.promoApplied ? Math.round(subtotal * 0.2) : 0;
  if (subEl) subEl.textContent = formatINR(subtotal);
  if (discRowEl) discRowEl.hidden = discount <= 0;
  if (discEl) discEl.textContent = `\u2212${formatINR(discount)}`;
  if (totalEl) totalEl.textContent = formatINR(Math.max(0, subtotal - discount));
}

function openBag() {
  if (!drawer || !backdrop) return;
  state.lastFocus = document.activeElement;
  backdrop.hidden = false;
  drawer.hidden = false;
  bagOpenBtn?.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    drawer.classList.add('is-open');
    bagCloseBtn?.focus();
  });
}

function closeBag() {
  if (!drawer || !backdrop || drawer.hidden) return;
  backdrop.classList.remove('is-open');
  drawer.classList.remove('is-open');
  bagOpenBtn?.setAttribute('aria-expanded', 'false');
  window.setTimeout(() => {
    backdrop.hidden = true;
    drawer.hidden = true;
    state.lastFocus?.focus?.();
  }, 360);
}

bagOpenBtn?.addEventListener('click', openBag);
bagCloseBtn?.addEventListener('click', closeBag);
backdrop?.addEventListener('click', closeBag);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && drawer && !drawer.hidden) closeBag();
});

promoForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const code = (promoInput?.value || '').trim().toUpperCase();
  if (code === 'SAVE20') {
    state.promoApplied = true;
    if (promoStatus) {
      promoStatus.className = 'promo-status';
      promoStatus.textContent = 'SAVE20 applied — 20% off!';
    }
  } else {
    state.promoApplied = false;
    if (promoStatus) {
      promoStatus.className = 'promo-status is-error';
      promoStatus.textContent = 'Invalid code. Try SAVE20.';
    }
  }
  renderBag();
});

document.getElementById('checkout-btn')?.addEventListener('click', () => {
  if (state.bag.length === 0) {
    showToast('Add a jar first before checking out.');
    return;
  }
  const totalTxt = totalEl?.textContent || '';
  state.bag = [];
  state.promoApplied = false;
  saveBag();
  renderBag();
  if (promoInput) promoInput.value = '';
  if (promoStatus) promoStatus.textContent = '';
  closeBag();
  showToast(`Demo order placed (${totalTxt}). Stay brave!`);
});

renderBag();
syncBuyLabel();