/* =========================================================
   E-CART MODERN STORE ENGINE — ZERO-LAG NATIVE JS
   No WebGL, no scroll-jacking, no animation library bloat
   ========================================================= */
(function () {
  const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Toast Notifications ---------- */
  function showToast(title, msg = '', type = 'info') {
    if (msg === 'success' || msg === 'error' || msg === 'info') {
      type = msg; msg = '';
    }
    const stack = document.getElementById('ec-toast-stack');
    if (!stack) return;
    const icon = type === 'success' ? 'fa-circle-check' : (type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info');
    const el = document.createElement('div');
    el.className = `ec-toast ${type}`;
    el.innerHTML = `<i class="fas ${icon} mt-0.5"></i><div><p class="font-semibold leading-tight">${esc(title)}</p>${msg ? `<p class="text-xs text-slate-300 mt-0.5">${esc(msg)}</p>` : ''}</div>`;
    stack.appendChild(el);
    document.body.classList.add('has-toast');
    requestAnimationFrame(() => el.classList.add('is-open'));
    setTimeout(() => {
      el.classList.remove('is-open');
      setTimeout(() => {
        el.remove();
        if (!stack.children.length) document.body.classList.remove('has-toast');
      }, 220);
    }, 3000);
  }
  window.showToast = showToast;

  /* ---------- Copy Promo Codes ---------- */
  function copyText(txt, label) {
    const done = () => showToast('Code Copied', `${txt} ready to apply at checkout.`, 'success');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(() => { fallbackCopy(txt); done(); });
    } else {
      fallbackCopy(txt); done();
    }
    void label;
  }
  function fallbackCopy(t) {
    const ta = document.createElement('textarea');
    ta.value = t; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch {}
    ta.remove();
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy-code]');
    if (btn) { e.preventDefault(); copyText(btn.dataset.copyCode); }
  });

  /* ---------- Auth Tabs, Eye Toggles & Password Strength ---------- */
  function initAuthUI() {
    const tabs = document.querySelectorAll('.auth-tab-btn');
    const forms = {
      login: document.getElementById('login-form'),
      register: document.getElementById('register-form'),
      forgot: document.getElementById('forgot-password-form')
    };
    const title = document.getElementById('auth-title');
    const sub = document.getElementById('auth-subtitle-mini');
    const meta = {
      login: ['Sign in', 'Access your bag, wishlist, and orders.'],
      register: ['Create account', 'Start shopping with instant checkout and tracking.'],
      forgot: ['Reset password', 'Enter your email to receive a reset link.']
    };
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.dataset.authTab;
        tabs.forEach((t, i) => {
          const on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', String(on));
          if (on) {
            const thumb = document.getElementById('auth-seg-thumb');
            if (thumb) thumb.style.transform = `translateX(${i * 100}%)`;
          }
        });
        Object.entries(forms).forEach(([k, f]) => f?.classList.toggle('hidden', k !== mode));
        if (title && meta[mode]) title.textContent = meta[mode][0];
        if (sub && meta[mode]) sub.textContent = meta[mode][1];
      });
    });

    document.querySelectorAll('.ec-eye-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById(btn.dataset.target);
        if (!inp) return;
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        const ic = btn.querySelector('i');
        if (ic) ic.className = show ? 'fas fa-eye-slash' : 'fas fa-eye';
      });
    });

    const pw = document.getElementById('register-password');
    const fill = document.getElementById('pw-strength-fill');
    const lbl = document.getElementById('pw-strength-label');
    pw?.addEventListener('input', () => {
      const v = pw.value;
      let score = 0;
      if (v.length >= 6) score++;
      if (v.length >= 10) score++;
      if (/[A-Z]/.test(v) && /[0-9]/.test(v)) score++;
      if (/[^A-Za-z0-9]/.test(v)) score++;
      const colors = ['#1e293b', '#f87171', '#fbbf24', '#38bdf8', '#4ade80'];
      const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
      if (fill) { fill.style.width = `${score * 25}%`; fill.style.background = colors[score]; }
      if (lbl) lbl.textContent = labels[score] ? `Password strength: ${labels[score]}` : '';
    });
  }

  /* ---------- Header Scroll Shadow & Back-to-Top ---------- */
  function initScrollHelpers() {
    const hdr = document.querySelector('.ec-header');
    const topBtn = document.createElement('button');
    topBtn.type = 'button'; topBtn.id = 'scroll-top-btn';
    topBtn.setAttribute('aria-label', 'Back to top');
    topBtn.innerHTML = '<i class="fas fa-arrow-up text-sm"></i>';
    document.body.appendChild(topBtn);
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        hdr?.classList.toggle('is-scrolled', y > 16);
        topBtn.classList.toggle('is-visible', y > 480 && !document.body.classList.contains('is-auth-mode'));
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Slide-Over Shopping Bag Drawer ---------- */
  function initBagDrawer() {
    const drawer = document.getElementById('cart-dropdown');
    if (!drawer) return;
    const GOAL = 1500;

    let backdrop = document.getElementById('cart-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'cart-backdrop'; backdrop.className = 'hidden';
      document.body.appendChild(backdrop);
    }
    document.body.appendChild(drawer);

    const heading = drawer.querySelector('h3');
    if (heading && !drawer.querySelector('#bag-close-btn')) {
      const cb = document.createElement('button');
      cb.type = 'button'; cb.id = 'bag-close-btn'; cb.className = 'bag-close-btn';
      cb.setAttribute('aria-label', 'Close bag');
      cb.innerHTML = '<i class="fas fa-xmark"></i>';
      heading.appendChild(cb);
      cb.addEventListener('click', () => drawer.classList.add('hidden'));
    }

    if (heading && !drawer.querySelector('#bag-unlock-meter')) {
      const meter = document.createElement('div');
      meter.id = 'bag-unlock-meter'; meter.className = 'bag-unlock-meter';
      meter.innerHTML = '<p id="bag-unlock-label" class="text-xs text-slate-700 font-medium"></p><div class="bag-unlock-track"><div id="bag-unlock-fill" class="bag-unlock-fill"></div></div>';
      heading.insertAdjacentElement('afterend', meter);
    }

    let xBox = document.getElementById('cart-cross-sell');
    if (!xBox) {
      xBox = document.createElement('div');
      xBox.id = 'cart-cross-sell'; xBox.className = 'cross-sell-box hidden';
      drawer.appendChild(xBox);
    }

    function refreshBagExtras() {
      let cart = [];
      try { cart = JSON.parse(localStorage.getItem('ecartCart') || '[]'); } catch {}
      const subtotal = cart.reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 1), 0);
      const fill = document.getElementById('bag-unlock-fill');
      const lbl = document.getElementById('bag-unlock-label');
      if (fill) fill.style.width = `${Math.min(100, (subtotal / GOAL) * 100)}%`;
      if (lbl) {
        lbl.innerHTML = subtotal >= GOAL
          ? '<i class="fas fa-circle-check text-[#38bdf8] mr-1"></i><strong>FLAT500</strong> (₹500 OFF) unlocked! Apply at checkout.'
          : `Add <strong>${INR.format(Math.round(GOAL - subtotal))}</strong> more to unlock <strong>FLAT500</strong> (₹500 OFF).`;
      }
      const inCart = new Set(cart.map((i) => i.id));
      const picks = readCatalog().filter((p) => !inCart.has(p.id) && p.price <= 5000).slice(0, 2);
      if (!picks.length) { xBox.classList.add('hidden'); return; }
      xBox.classList.remove('hidden');
      xBox.innerHTML = '<p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">You May Also Like</p>' +
        picks.map((p) => `<div class="cross-sell-row">
          <img src="${esc(p.image)}" alt="${esc(p.name)}">
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold text-slate-900 truncate">${esc(p.name)}</p>
            <p class="text-xs font-bold text-slate-600">${INR.format(Math.round(p.price))}</p>
          </div>
          <button type="button" class="add-to-cart-btn ec-btn-secondary !py-1 !px-2.5 !text-xs" data-id="${esc(p.id)}" data-name="${esc(p.name)}" data-price="${Number(p.price).toFixed(2)}" data-image="${esc(p.image)}">+ Add</button>
        </div>`).join('');
    }

    backdrop.addEventListener('click', () => drawer.classList.add('hidden'));
    const syncState = () => {
      const open = !drawer.classList.contains('hidden');
      backdrop.classList.toggle('hidden', !open);
      document.body.classList.toggle('bag-drawer-open', open);
      if (open) {
        document.getElementById('ec-support-drawer')?.classList.add('hidden');
        refreshBagExtras();
      }
    };
    new MutationObserver(syncState).observe(drawer, { attributes: true, attributeFilter: ['class'] });
    const items = document.getElementById('cart-items');
    if (items) new MutationObserver(refreshBagExtras).observe(items, { childList: true });
    document.getElementById('cart-button')?.addEventListener('click', () => setTimeout(refreshBagExtras, 30));
  }

  /* ---------- Catalog Helper ---------- */
  function readCatalog() {
    const seen = new Set();
    const out = [];
    document.querySelectorAll('#mixed-products-container .product-card, .product-card').forEach((card) => {
      try {
        const p = JSON.parse(card.dataset.product);
        if (!p?.id || seen.has(p.id)) return;
        seen.add(p.id);
        out.push(p);
      } catch {}
    });
    return out;
  }

  /* ---------- Deal Countdown & Spotlight ---------- */
  function initDealsAndSpotlight() {
    const clk = document.getElementById('deal-countdown');
    if (clk) {
      let secs = 2 * 3600 + 42 * 60 + 18;
      setInterval(() => {
        secs = secs > 0 ? secs - 1 : 3600 * 3;
        const h = String(Math.floor(secs / 3600)).padStart(2, '0');
        const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
        const s = String(secs % 60).padStart(2, '0');
        clk.textContent = `${h}:${m}:${s}`;
      }, 1000);
    }
    const grid = document.getElementById('spotlight-grid');
    if (!grid) return;
    const populate = () => {
      const all = readCatalog();
      if (all.length < 6) return;
      const picks = [
        { tag: 'Flagship Pick', p: all.find((x) => /iphone/i.test(x.name)) || all[0] },
        { tag: 'Best Seller', p: all.find((x) => /balance|nike|shoe/i.test(x.name)) || all[1] },
        { tag: 'Top Rated', p: all.find((x) => /sony|headphone/i.test(x.name)) || all[2] }
      ];
      grid.innerHTML = picks.map(({ tag, p }) => `<button type="button" class="spotlight-card" data-open-id="${esc(p.id)}">
        <img src="${esc(p.image)}" alt="${esc(p.name)}">
        <div class="min-w-0">
          <span class="spotlight-tag">${tag}</span>
          <p class="spotlight-name truncate">${esc(p.name)}</p>
          <p class="spotlight-price">${INR.format(Math.round(p.price))}</p>
        </div>
      </button>`).join('');
      grid.querySelectorAll('[data-open-id]').forEach((b) => {
        b.addEventListener('click', () => openCardById(b.dataset.openId));
      });
    };
    setTimeout(populate, 150);
  }

  function openCardById(id) {
    const match = Array.from(document.querySelectorAll('.product-card')).find((c) => {
      try { return JSON.parse(c.dataset.product).id === id; } catch { return false; }
    });
    match?.querySelector('.product-stage')?.click();
  }

  /* ---------- Trending Lookbook Carousel ---------- */
  function initLookbook() {
    const cats = document.getElementById('categories-section');
    const sec = document.getElementById('lookbook-runway');
    const track = document.getElementById('runway-track');
    const fill = document.getElementById('runway-progress-fill');
    if (!cats || !sec || !track) return;

    const populate = () => {
      const items = readCatalog().sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.price || 0) - (a.price || 0)).slice(0, 8);
      if (items.length < 4) return;
      track.innerHTML = items.map((p, i) => `<article class="lookbook-card">
        <div class="lookbook-stage" data-inspect-id="${esc(p.id)}" role="button" tabindex="0">
          <span class="lookbook-index">0${i + 1}</span>
          <img src="${esc(p.image)}" loading="lazy" alt="${esc(p.name)}">
        </div>
        <div class="lookbook-meta"><i class="fas fa-star text-amber-500"></i><span>${(Number(p.rating) || 4.6).toFixed(1)}</span><span>&bull;</span><span>Trending</span></div>
        <h3 class="lookbook-name">${esc(p.name)}</h3>
        <p class="lookbook-price">${INR.format(Math.round(p.price))}</p>
        <div class="flex gap-2 mt-auto">
          <button type="button" class="add-to-cart-btn ec-btn-primary flex-1 !py-2 !text-xs" data-id="${esc(p.id)}" data-name="${esc(p.name)}" data-price="${Number(p.price).toFixed(2)}" data-image="${esc(p.image)}"><i class="fas fa-plus text-[10px]"></i> Add</button>
          <button type="button" class="ec-btn-secondary !py-2 !px-3 !text-xs" data-inspect-id="${esc(p.id)}">View</button>
        </div>
      </article>`).join('');
    };

    const sync = () => {
      const show = !cats.classList.contains('hidden');
      sec.classList.toggle('hidden', !show);
      if (show && !track.children.length) populate();
    };
    const updateBar = () => {
      const max = Math.max(1, track.scrollWidth - track.clientWidth);
      if (fill) fill.style.width = `${Math.min(100, Math.max(20, (track.scrollLeft / max) * 80 + 20))}%`;
    };
    track.addEventListener('scroll', updateBar, { passive: true });
    sec.querySelectorAll('.runway-arrow-btn').forEach((btn) => {
      btn.addEventListener('click', () => track.scrollBy({ left: Number(btn.dataset.dir) * 300, behavior: 'smooth' }));
    });
    sec.addEventListener('click', (e) => {
      const t = e.target.closest('[data-inspect-id]');
      if (t) openCardById(t.dataset.inspectId);
    });
    new MutationObserver(sync).observe(cats, { attributes: true, attributeFilter: ['class'] });
    sync();
    setTimeout(populate, 200);
  }

  /* ---------- View Density Switch (4 / 3 / List) ---------- */
  function initDensityToggle() {
    const listing = document.getElementById('product-listing-section');
    const grp = document.getElementById('view-density-group');
    if (!listing || !grp) return;
    const saved = localStorage.getItem('ecartViewMode') || '4';
    listing.dataset.viewMode = saved;
    grp.querySelectorAll('.density-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.mode === saved));
    grp.addEventListener('click', (e) => {
      const btn = e.target.closest('.density-btn');
      if (!btn) return;
      const mode = btn.dataset.mode;
      listing.dataset.viewMode = mode;
      localStorage.setItem('ecartViewMode', mode);
      grp.querySelectorAll('.density-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  }

  /* ---------- Quick-View Hover Zoom ---------- */
  function initQuickViewZoom() {
    const stage = document.querySelector('#product-detail-modal .modal-image-stage');
    const img = document.getElementById('product-modal-image');
    if (!stage || !img) return;
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      img.classList.add('is-zoomed');
    });
    stage.addEventListener('pointerleave', () => {
      img.classList.remove('is-zoomed');
      img.style.transformOrigin = '50% 50%';
    });
  }

  /* ---------- Side-by-Side Compare ---------- */
  let compareList = [];
  try { compareList = JSON.parse(localStorage.getItem('ecartCompare') || '[]'); } catch {}
  function saveCompare() { localStorage.setItem('ecartCompare', JSON.stringify(compareList)); }
  function initCompare() {
    const dock = document.createElement('div');
    dock.id = 'compare-dock'; dock.className = 'hidden';
    document.body.appendChild(dock);

    const modal = document.createElement('div');
    modal.id = 'compare-modal';
    modal.className = 'modal ec-modal-backdrop fixed inset-0 flex items-center justify-center p-4 z-[120] hidden';
    modal.innerHTML = `<div class="ec-modal-content p-6 max-w-4xl w-full max-h-[88dvh] overflow-auto relative">
      <button type="button" id="close-compare-modal" class="absolute top-4 right-4 text-slate-400 hover:text-slate-900 text-xl"><i class="fas fa-xmark"></i></button>
      <h3 class="text-xl font-bold text-slate-900 mb-4">Compare Products</h3>
      <div id="compare-table-wrap"></div>
    </div>`;
    document.body.appendChild(modal);

    const closeModal = () => { modal.classList.add('hidden'); document.body.classList.remove('no-scroll'); renderDock(); };
    modal.querySelector('#close-compare-modal').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    function renderDock() {
      dock.classList.toggle('hidden', !compareList.length || !modal.classList.contains('hidden'));
      if (!compareList.length) return;
      dock.innerHTML = `${compareList.map((p) => `<img src="${esc(p.image)}" alt="${esc(p.name)}" class="compare-dock-thumb">`).join('')}
        <span class="text-xs font-semibold">${compareList.length}/3</span>
        <button type="button" id="open-compare-btn" class="ec-btn-accent !py-1.5 !px-3.5 !text-xs">Compare</button>
        <button type="button" id="clear-compare-btn" class="text-slate-300 hover:text-white px-1" aria-label="Clear compare"><i class="fas fa-xmark"></i></button>`;
      dock.querySelector('#open-compare-btn').addEventListener('click', openCompare);
      dock.querySelector('#clear-compare-btn').addEventListener('click', () => { compareList = []; saveCompare(); renderDock(); syncBtns(); });
    }

    function openCompare() {
      if (!compareList.length) return;
      const minPrice = Math.min(...compareList.map((p) => Number(p.price)));
      const maxRating = Math.max(...compareList.map((p) => Number(p.rating || 0)));
      modal.querySelector('#compare-table-wrap').innerHTML = `<div class="overflow-x-auto"><table class="w-full text-sm border-collapse">
        <thead><tr class="border-b border-slate-200"><th class="text-left p-3 text-slate-500">Feature</th>
          ${compareList.map((p) => `<th class="p-3 text-center min-w-[180px]"><img src="${esc(p.image)}" class="h-24 mx-auto object-contain mb-2" alt="${esc(p.name)}"><p class="font-bold text-slate-900">${esc(p.name)}</p></th>`).join('')}
        </tr></thead>
        <tbody>
          <tr class="border-b border-slate-100"><td class="p-3 font-medium text-slate-500">Price</td>${compareList.map((p) => `<td class="p-3 text-center font-bold">${INR.format(Math.round(p.price))}${Number(p.price) === minPrice ? ' <span class="ml-1 text-[10px] px-2 py-0.5 rounded-full bg-[#0f2e24] text-[#4ade80] border border-[#166534]">LOWEST</span>' : ''}</td>`).join('')}</tr>
          <tr class="border-b border-slate-100"><td class="p-3 font-medium text-slate-500">Rating</td>${compareList.map((p) => `<td class="p-3 text-center">${(Number(p.rating) || 4.5).toFixed(1)} ★${Number(p.rating || 0) === maxRating ? ' <span class="ml-1 text-[10px] px-2 py-0.5 rounded-full bg-[#102542] text-[#38bdf8] border border-[#1d4ed8]">TOP</span>' : ''}</td>`).join('')}</tr>
          <tr><td class="p-3 font-medium text-slate-500">Action</td>${compareList.map((p) => `<td class="p-3 text-center"><button type="button" class="add-to-cart-btn ec-btn-primary !py-1.5 !px-3 !text-xs" data-id="${esc(p.id)}" data-name="${esc(p.name)}" data-price="${Number(p.price).toFixed(2)}" data-image="${esc(p.image)}">Add to Bag</button></td>`).join('')}</tr>
        </tbody>
      </table></div>`;
      modal.classList.remove('hidden'); dock.classList.add('hidden'); document.body.classList.add('no-scroll');
    }

    function syncBtns() {
      const ids = new Set(compareList.map((p) => p.id));
      document.querySelectorAll('.compare-toggle-btn').forEach((b) => b.classList.toggle('is-active', ids.has(b.dataset.id)));
    }

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.compare-toggle-btn');
      if (!btn) return;
      e.stopPropagation();
      const card = btn.closest('.product-card');
      if (!card) return;
      const p = JSON.parse(card.dataset.product);
      const idx = compareList.findIndex((x) => x.id === p.id);
      if (idx >= 0) { compareList.splice(idx, 1); showToast('Removed from Compare', p.name, 'info'); }
      else if (compareList.length >= 3) { showToast('Compare Limit', 'You can compare up to 3 products at once.', 'error'); return; }
      else { compareList.push(p); showToast('Added to Compare', `${compareList.length}/3 selected`, 'success'); }
      saveCompare(); syncBtns(); renderDock();
    });

    window.ECartCompare = { syncButtons: syncBtns, open: openCompare };
    renderDock();
  }

  /* ---------- Command Palette (Ctrl+K) & Shortcuts (?) ---------- */
  function initCommandPalette() {
    const m = document.createElement('div');
    m.id = 'cmdk-modal'; m.className = 'hidden';
    m.innerHTML = `<div class="cmdk-box">
      <div class="flex items-center gap-3 px-4 py-3 border-b border-slate-200">
        <i class="fas fa-magnifying-glass text-slate-400"></i>
        <input id="cmdk-input" type="text" placeholder="Search products or jump to a section..." class="flex-1 bg-transparent border-0 outline-none text-sm text-slate-900">
        <kbd class="kbd-key">Esc</kbd>
      </div>
      <div id="cmdk-results" class="p-2 max-h-80 overflow-y-auto"></div>
    </div>`;
    document.body.appendChild(m);
    const inp = m.querySelector('#cmdk-input');
    const res = m.querySelector('#cmdk-results');

    const shortcuts = [
      { label: 'Home & Collections', icon: 'fa-house', run: () => document.getElementById('nav-home-link')?.click() },
      { label: 'My Orders', icon: 'fa-box', run: () => document.getElementById('orders-nav-link')?.click() },
      { label: 'Customer Support', icon: 'fa-headset', run: () => document.getElementById('customer-support-nav-link')?.click() },
      { label: 'Open Shopping Bag', icon: 'fa-bag-shopping', run: () => document.getElementById('cart-button')?.click() },
      { label: 'Open Live Chat', icon: 'fa-comments', run: () => document.getElementById('floating-chat-button')?.click() }
    ];

    const render = (q) => {
      const ql = q.trim().toLowerCase();
      const prods = readCatalog().filter((p) => !ql || p.name.toLowerCase().includes(ql) || (p.description || '').toLowerCase().includes(ql)).slice(0, 6);
      const navs = shortcuts.filter((s) => !ql || s.label.toLowerCase().includes(ql));
      res.innerHTML =
        (prods.length ? '<p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 pt-2 pb-1">Products</p>' +
          prods.map((p) => `<button type="button" class="cmdk-item" data-pid="${esc(p.id)}"><img src="${esc(p.image)}" class="w-9 h-9 rounded-lg border border-slate-200 bg-white object-contain p-0.5"><div class="flex-1 min-w-0"><p class="text-sm font-semibold truncate">${esc(p.name)}</p><p class="text-xs text-slate-500">${INR.format(Math.round(p.price))}</p></div></button>`).join('') : '') +
        (navs.length ? '<p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 pt-2 pb-1">Quick Actions</p>' +
          navs.map((s, i) => `<button type="button" class="cmdk-item" data-si="${i}"><i class="fas ${s.icon} w-5 text-slate-500"></i><span class="text-sm font-medium">${s.label}</span></button>`).join('') : '') ||
        '<p class="text-sm text-slate-500 text-center py-6">No matching items found.</p>';

      res.querySelectorAll('[data-pid]').forEach((b) => b.addEventListener('click', () => { close(); openCardById(b.dataset.pid); }));
      res.querySelectorAll('[data-si]').forEach((b) => b.addEventListener('click', () => { close(); navs[Number(b.dataset.si)].run(); }));
    };

    const open = () => { m.classList.remove('hidden'); inp.value = ''; render(''); setTimeout(() => inp.focus(), 20); };
    const close = () => m.classList.add('hidden');
    document.querySelectorAll('.cmdk-trigger').forEach((b) => b.addEventListener('click', open));
    m.addEventListener('click', (e) => { if (e.target === m) close(); });
    inp.addEventListener('input', () => render(inp.value));

    const kbdModal = document.createElement('div');
    kbdModal.id = 'shortcuts-modal';
    kbdModal.className = 'modal ec-modal-backdrop fixed inset-0 flex items-center justify-center p-4 z-50 hidden';
    kbdModal.innerHTML = `<div class="ec-modal-content p-6 max-w-md w-full relative">
      <button type="button" id="close-kbd-modal" class="absolute top-4 right-4 text-slate-400 hover:text-slate-900 text-lg"><i class="fas fa-xmark"></i></button>
      <h3 class="text-lg font-bold text-slate-900 mb-4">Keyboard Shortcuts</h3>
      <div class="kbd-grid">
        <div class="kbd-row"><span>Quick Search</span><kbd class="kbd-key">Ctrl + K</kbd></div>
        <div class="kbd-row"><span>Catalog Search</span><kbd class="kbd-key">/</kbd></div>
        <div class="kbd-row"><span>Compare Drawer</span><kbd class="kbd-key">C</kbd></div>
        <div class="kbd-row"><span>Live Support</span><kbd class="kbd-key">L</kbd></div>
        <div class="kbd-row"><span>Shortcuts Help</span><kbd class="kbd-key">?</kbd></div>
        <div class="kbd-row"><span>Close Overlay</span><kbd class="kbd-key">Esc</kbd></div>
      </div>
    </div>`;
    document.body.appendChild(kbdModal);
    kbdModal.querySelector('#close-kbd-modal').addEventListener('click', () => kbdModal.classList.add('hidden'));
    kbdModal.addEventListener('click', (e) => { if (e.target === kbdModal) kbdModal.classList.add('hidden'); });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); m.classList.contains('hidden') ? open() : close(); return; }
      if (e.key === 'Escape') {
        close(); kbdModal.classList.add('hidden');
        document.getElementById('cart-dropdown')?.classList.add('hidden');
        document.getElementById('ec-support-drawer')?.classList.add('hidden');
        document.getElementById('account-popover')?.classList.add('hidden');
        document.getElementById('close-modal-button')?.click();
        document.getElementById('close-product-modal-button')?.click();
        document.getElementById('close-address-modal-btn')?.click();
        document.getElementById('close-compare-modal')?.click();
        document.getElementById('exit-cancel-btn')?.click();
        document.getElementById('message-modal-close-btn')?.click();
        return;
      }
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
      if (e.key === '?') kbdModal.classList.toggle('hidden');
      else if (e.key.toLowerCase() === 'c') window.ECartCompare?.open?.();
      else if (e.key.toLowerCase() === 'l') document.getElementById('floating-chat-button')?.click();
    });
  }

  /* ---------- Mobile Quick-Bag Bar ---------- */
  function initMobileQuickBag() {
    const bar = document.createElement('div');
    bar.id = 'mobile-quick-bag';
    bar.innerHTML = `<span class="text-xs font-semibold text-slate-300" id="mqb-meta">0 items</span><span class="text-sm font-bold text-white" id="mqb-total">₹0</span><button type="button" id="mqb-open-btn" class="ec-btn-accent !py-1.5 !px-3.5 !text-xs">View Bag →</button>`;
    document.body.appendChild(bar);
    bar.querySelector('#mqb-open-btn').addEventListener('click', () => document.getElementById('cart-button')?.click());

    const sync = () => {
      let cart = [];
      try { cart = JSON.parse(localStorage.getItem('ecartCart') || '[]'); } catch {}
      const count = cart.reduce((s, i) => s + Number(i.quantity || 1), 0);
      const total = cart.reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 1), 0);
      bar.querySelector('#mqb-meta').textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
      bar.querySelector('#mqb-total').textContent = INR.format(Math.round(total));
      const vis = count > 0 && window.scrollY > 260 && !document.body.classList.contains('is-auth-mode') && !document.body.classList.contains('bag-drawer-open');
      bar.classList.toggle('is-visible', vis);
      document.body.classList.toggle('has-quick-bag', vis);
    };
    window.addEventListener('scroll', sync, { passive: true });
    document.addEventListener('click', () => setTimeout(sync, 80));
    sync();
  }


  /* ---------- Full-Bleed Auth Campaign Story Switcher ---------- */
  function initCampaignSlider() {
    const visual = document.querySelector('.campaign-visual');
    const slides = document.querySelectorAll('.campaign-slide');
    const tabs = document.querySelectorAll('.campaign-tab');
    const eyebrow = document.getElementById('campaign-eyebrow');
    const headline = document.getElementById('campaign-headline');
    const caption = document.getElementById('campaign-caption');
    if (!visual || !slides.length || !tabs.length) return;

    const stories = [
      {
        eye: '01 / Leather Footwear',
        title: 'Crafted essentials,<br><em>refined</em> for everyday.',
        copy: 'Full-grain leather footwear, heritage textiles, artisan carry & flagship electronics — shipped free across India.'
      },
      {
        eye: '02 / Heritage Textiles',
        title: 'Woven richness,<br><em>timeless</em> texture.',
        copy: 'Intricate paisley weaves, embroidered kurtas & tailored silhouettes built for effortless poise.'
      },
      {
        eye: '03 / Artisanal Carry',
        title: 'Details made to<br><em>stand apart.</em>',
        copy: 'Hand-beaded clutches, minimal timepieces & elevated accessories crafted for lasting presence.'
      }
    ];

    let idx = 0, paused = false, timer = null;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const setSlide = (n) => {
      idx = n % stories.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      tabs.forEach((t, i) => {
        const on = i === idx;
        t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', String(on));
        t.setAttribute('aria-selected', String(on));
      });
      if (eyebrow) eyebrow.textContent = stories[idx].eye;
      if (headline) headline.innerHTML = stories[idx].title;
      if (caption) caption.textContent = stories[idx].copy;
    };

    tabs.forEach((t) => t.addEventListener('click', () => {
      setSlide(Number(t.dataset.story));
      paused = true;
    }));
    visual.addEventListener('mouseenter', () => { paused = true; });
    visual.addEventListener('mouseleave', () => { paused = false; });

    if (!reduced) {
      timer = setInterval(() => {
        if (!paused && document.body.classList.contains('is-auth-mode')) setSlide(idx + 1);
      }, 6000);
    }
    void timer;
  }


  /* ---------- Login Cursor Spotlight (lightweight rAF CSS vars) ---------- */
  function initAuthSpotlight() {
    const stage = document.getElementById('auth-stage');
    if (!stage || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, px = 62, py = 38;
    stage.addEventListener('pointermove', (e) => {
      if (!document.body.classList.contains('is-auth-mode')) return;
      const r = stage.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 100;
      py = ((e.clientY - r.top) / r.height) * 100;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        stage.style.setProperty('--mx', `${px.toFixed(1)}%`);
        stage.style.setProperty('--my', `${py.toFixed(1)}%`);
        raf = 0;
      });
    }, { passive: true });
  }

  const boot = () => {
    initAuthUI();
    initAuthSpotlight();
    initCampaignSlider();
    initScrollHelpers();
    initBagDrawer();
    initDealsAndSpotlight();
    initLookbook();
    initDensityToggle();
    initQuickViewZoom();
    initCompare();
    initCommandPalette();
    initMobileQuickBag();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();