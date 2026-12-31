// =========================================================
// E-CART FLAGSHIP DESIGN & SCROLL UX ENGINE
// Lookbook Runway, Sticky Filter Dock, View Density Switch,
// Fly-to-Bag Arc, Quick-Bag Pill & Velocity Marquee
// =========================================================
(function () {
    function copyPromo(code) {
        const done = () => window.showToast?.(`${code} copied — paste at checkout!`, 'success');
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(code).then(done).catch(() => {
                fallbackCopy(code); done();
            });
        } else {
            fallbackCopy(code); done();
        }
    }
    function fallbackCopy(txt) {
        const ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch {}
        ta.remove();
    }

    document.addEventListener('click', (e) => {
        const pill = e.target.closest('[data-copy-code]');
        if (!pill) return;
        e.preventDefault();
        copyPromo(pill.dataset.copyCode);
        pill.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.92)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });
})();

(function initLookbookAndParallax() {
    const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
    const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    function collectTopPicks() {
        const seen = new Set();
        const items = [];
        document.querySelectorAll('#mixed-products-container .product-card, .product-card').forEach(card => {
            try {
                const p = JSON.parse(card.dataset.product);
                if (!p || !p.id || seen.has(p.id)) return;
                seen.add(p.id);
                const cat = String(p.id).split('-')[0] || 'drop';
                items.push({ ...p, cat, card });
            } catch {}
        });
        // Pick top-rated balanced mix across categories (2 per category, max 8)
        const buckets = {};
        items.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.price || 0) - (a.price || 0));
        const chosen = [];
        for (const it of items) {
            buckets[it.cat] = buckets[it.cat] || 0;
            if (buckets[it.cat] < 2) {
                buckets[it.cat]++;
                chosen.push(it);
            }
            if (chosen.length >= 8) break;
        }
        return chosen;
    }

    function mountRunway() {
        const cats = document.getElementById('categories-section');
        if (!cats || document.getElementById('lookbook-runway')) return;
        const sec = document.createElement('section');
        sec.id = 'lookbook-runway';
        sec.className = 'hidden';
        sec.innerHTML = `
            <div class="runway-header">
                <div>
                    <span class="runway-eyebrow"><i class="fas fa-fire text-amber-300"></i> Curated Drops // 2026</span>
                    <h2 class="spidey-section-title text-2xl sm:text-4xl font-bold">Scroll The Lookbook</h2>
                </div>
                <div class="runway-controls">
                    <button type="button" class="runway-arrow-btn" data-dir="-1" aria-label="Scroll lookbook left"><i class="fas fa-arrow-left text-xs"></i></button>
                    <button type="button" class="runway-arrow-btn" data-dir="1" aria-label="Scroll lookbook right"><i class="fas fa-arrow-right text-xs"></i></button>
                </div>
            </div>
            <div id="runway-track" class="runway-track" role="region" aria-label="Trending lookbook products"></div>
            <div class="runway-progress-track"><div id="runway-progress-fill" class="runway-progress-fill"></div></div>`;
        cats.insertAdjacentElement('afterend', sec);

        const track = sec.querySelector('#runway-track');
        const fill = sec.querySelector('#runway-progress-fill');

        function populate() {
            const picks = collectTopPicks();
            if (picks.length < 4) return false;
            track.innerHTML = picks.map((p, i) => `
                <article class="lookbook-bezel">
                    <div class="lookbook-core">
                        <span class="lookbook-index">0${i + 1}</span>
                        <div class="lookbook-stage" data-inspect-id="${esc(p.id)}" role="button" tabindex="0" aria-label="Inspect ${esc(p.name)}">
                            <img src="${esc(p.image)}" loading="lazy" alt="${esc(p.name)}">
                        </div>
                        <span class="lookbook-cat">${esc(p.cat)} &bull; <i class="fas fa-star text-amber-400"></i> ${(Number(p.rating) || 4.6).toFixed(1)}</span>
                        <h3 class="lookbook-name">${esc(p.name)}</h3>
                        <p class="font-hero text-xl text-cyan-300 font-bold mb-3">${fmt.format(Math.round(p.price))}</p>
                        <div class="lookbook-actions">
                            <button type="button" class="add-to-cart-btn spidey-btn-primary flex-grow py-2 px-3 text-xs rounded-full flex items-center justify-center gap-1.5" data-id="${esc(p.id)}" data-name="${esc(p.name)}" data-price="${Number(p.price).toFixed(2)}" data-image="${esc(p.image)}">
                                <i class="fas fa-plus text-[10px]"></i> Bag
                            </button>
                            <button type="button" class="lookbook-inspect-btn" data-inspect-id="${esc(p.id)}">
                                <span>View</span><span class="btn-orb"><i class="fas fa-arrow-up-right-from-square"></i></span>
                            </button>
                        </div>
                    </div>
                </article>`).join('');
            return true;
        }

        function syncVisibility() {
            const show = !cats.classList.contains('hidden');
            sec.classList.toggle('hidden', !show);
            if (show && !track.children.length) populate();
            if (show) updateProgress();
        }

        function updateProgress() {
            const max = Math.max(1, track.scrollWidth - track.clientWidth);
            const pct = Math.min(100, Math.max(18, (track.scrollLeft / max) * 82 + 18));
            if (fill) fill.style.width = `${pct}%`;
        }

        track.addEventListener('scroll', updateProgress, { passive: true });
        sec.querySelectorAll('.runway-arrow-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                track.scrollBy({ left: Number(btn.dataset.dir) * 340, behavior: 'smooth' });
            });
        });
        sec.addEventListener('click', (e) => {
            const trig = e.target.closest('[data-inspect-id]');
            if (!trig) return;
            const id = trig.dataset.inspectId;
            const match = Array.from(document.querySelectorAll('.product-card')).find(c => {
                try { return JSON.parse(c.dataset.product).id === id; } catch { return false; }
            });
            match?.querySelector('.product-stage')?.click();
        });

        // Mouse drag-to-scroll convenience on desktop
        let down = false, startX = 0, startL = 0;
        track.addEventListener('pointerdown', (e) => {
            if (e.target.closest('button')) return;
            down = true; startX = e.clientX; startL = track.scrollLeft;
        });
        window.addEventListener('pointermove', (e) => {
            if (!down) return;
            track.scrollLeft = startL - (e.clientX - startX);
        }, { passive: true });
        window.addEventListener('pointerup', () => { down = false; });

        new MutationObserver(syncVisibility).observe(cats, { attributes: true, attributeFilter: ['class'] });
        const mixed = document.getElementById('mixed-products-container');
        if (mixed) new MutationObserver(() => { if (!track.children.length) populate(); }).observe(mixed, { childList: true });
        syncVisibility();

        // Scroll-linked subtle parallax on category watermark icons
        if (window.gsap && window.ScrollTrigger && !document.body.classList.contains('fx-reduced')) {
            document.querySelectorAll('.spidey-category-icon').forEach((ic, idx) => {
                window.gsap.to(ic, {
                    y: idx % 2 === 0 ? -24 : 24,
                    rotate: idx % 2 === 0 ? -12 : 12,
                    ease: 'none',
                    scrollTrigger: { trigger: cats, start: 'top bottom', end: 'bottom top', scrub: 0.7 }
                });
            });
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(mountRunway, 120));
    else setTimeout(mountRunway, 120);
})();

(function initViewDensityAndVelocity() {
    function mountDensityToggle() {
        const listing = document.getElementById('product-listing-section');
        const countEl = document.getElementById('catalog-result-count');
        if (!listing || !countEl || document.getElementById('view-density-group')) return;

        const saved = localStorage.getItem('ecartViewMode') || '4';
        listing.dataset.viewMode = saved;

        const grp = document.createElement('div');
        grp.id = 'view-density-group';
        grp.className = 'view-density-group';
        grp.setAttribute('role', 'group');
        grp.setAttribute('aria-label', 'Product grid layout');
        grp.innerHTML = `
            <button type="button" class="density-btn ${saved === '4' ? 'is-active' : ''}" data-mode="4" title="4-column grid" aria-label="4-column grid"><i class="fas fa-grip"></i></button>
            <button type="button" class="density-btn ${saved === '3' ? 'is-active' : ''}" data-mode="3" title="3-column showcase" aria-label="3-column showcase"><i class="fas fa-table-cells-large"></i></button>
            <button type="button" class="density-btn ${saved === 'list' ? 'is-active' : ''}" data-mode="list" title="Editorial list view" aria-label="Editorial list view"><i class="fas fa-list"></i></button>`;
        countEl.insertAdjacentElement('beforebegin', grp);

        grp.addEventListener('click', (e) => {
            const btn = e.target.closest('.density-btn');
            if (!btn) return;
            const mode = btn.dataset.mode;
            listing.dataset.viewMode = mode;
            setTimeout(() => window.dispatchEvent(new Event('scroll')), 80);
            localStorage.setItem('ecartViewMode', mode);
            grp.querySelectorAll('.density-btn').forEach(b => b.classList.toggle('is-active', b === btn));
            window.showToast?.(`Switched to ${mode === 'list' ? 'Editorial List' : mode + '-Column Grid'} view`, 'info');
        });
    }

    function initVelocityMarquee() {
        const band = document.getElementById('spidey-marquee-band');
        if (!band) return;
        let lastY = window.scrollY, timer = null, ticking = false;
        window.addEventListener('scroll', () => {
            if (ticking || document.body.classList.contains('fx-reduced')) return;
            ticking = true;
            requestAnimationFrame(() => {
                const dy = window.scrollY - lastY;
                lastY = window.scrollY;
                const skew = Math.max(-5, Math.min(5, dy * -0.08));
                band.style.setProperty('--marquee-skew', `${skew.toFixed(2)}deg`);
                clearTimeout(timer);
                timer = setTimeout(() => band.style.setProperty('--marquee-skew', '0deg'), 130);
                ticking = false;
            });
        }, { passive: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { mountDensityToggle(); initVelocityMarquee(); });
    } else {
        mountDensityToggle(); initVelocityMarquee();
    }
})();

(function initFlyToBagAndQuickBar() {
    const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

    function spawnFlyArc(btn) {
        if (document.body.classList.contains('fx-reduced') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        const imgSrc = btn.dataset.image;
        const target = document.getElementById('cart-button');
        if (!imgSrc || !target) return;

        const srcRect = (btn.closest('.product-card, .lookbook-core, .modal-content')?.querySelector('img') || btn).getBoundingClientRect();
        const dstRect = target.getBoundingClientRect();
        if (!srcRect.width || !dstRect.width) return;

        const ghost = document.createElement('img');
        ghost.src = imgSrc;
        ghost.className = 'fly-bag-ghost';
        ghost.style.left = `${srcRect.left + srcRect.width / 2 - 29}px`;
        ghost.style.top = `${srcRect.top + srcRect.height / 2 - 29}px`;
        document.body.appendChild(ghost);

        const dx = (dstRect.left + dstRect.width / 2) - (srcRect.left + srcRect.width / 2);
        const dy = (dstRect.top + dstRect.height / 2) - (srcRect.top + srcRect.height / 2);
        const anim = ghost.animate([
            { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)', opacity: 1 },
            { transform: `translate3d(${dx * 0.45}px, ${Math.min(dy * 0.35, -70)}px, 0) scale(0.78) rotate(-14deg)`, opacity: 0.96, offset: 0.48 },
            { transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.22) rotate(12deg)`, opacity: 0.25 }
        ], { duration: 640, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

        anim.onfinish = () => {
            ghost.remove();
            const badge = document.getElementById('cart-count');
            if (badge) {
                badge.classList.remove('bag-pulse');
                void badge.offsetWidth;
                badge.classList.add('bag-pulse');
            }
        };
    }

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-btn');
        if (!btn || !btn.dataset.id || !btn.dataset.image) return;
        spawnFlyArc(btn);
    }, true);

    function mountMobileQuickBag() {
        if (document.getElementById('mobile-quick-bag')) return;
        const bar = document.createElement('div');
        bar.id = 'mobile-quick-bag';
        bar.innerHTML = `<span class="text-xs font-bold text-cyan-300" id="mqb-meta">0 items</span><span class="text-sm font-hero text-white font-bold" id="mqb-total">₹0</span><button type="button" id="mqb-open-btn" class="spidey-btn-primary px-3.5 py-1.5 rounded-full text-[11px] font-bold">View Bag <i class="fas fa-arrow-right ml-1"></i></button>`;
        document.body.appendChild(bar);
        bar.querySelector('#mqb-open-btn').addEventListener('click', () => document.getElementById('cart-button')?.click());

        const sync = () => {
            let cart = [];
            try { cart = JSON.parse(localStorage.getItem('ecartCart') || '[]'); } catch {}
            const count = cart.reduce((s, i) => s + Number(i.quantity || 1), 0);
            const total = cart.reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 1), 0);
            bar.querySelector('#mqb-meta').textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
            bar.querySelector('#mqb-total').textContent = fmt.format(Math.round(total));
            const visible = count > 0 && window.scrollY > 280 && !document.body.classList.contains('is-auth-mode') && !document.body.classList.contains('bag-drawer-open');
            bar.classList.toggle('is-visible', visible);
            document.body.classList.toggle('has-quick-bag', visible);
        };
        window.addEventListener('scroll', sync, { passive: true });
        document.addEventListener('click', () => setTimeout(sync, 80));
        const itemsEl = document.getElementById('cart-items');
        if (itemsEl) new MutationObserver(sync).observe(itemsEl, { childList: true, subtree: true });
        sync();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountMobileQuickBag);
    else mountMobileQuickBag();
})();
