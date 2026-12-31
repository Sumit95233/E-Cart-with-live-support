// =========================================================
// E-CART FLAGSHIP SCROLL UX & SLIDE-OVER BAG CONTROLLER
// =========================================================
(function () {
    const GOAL = 1500;
    const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

    function initSlideOverBag() {
        const drawer = document.getElementById('cart-dropdown');
        if (!drawer) return;

        // Mount frosted backdrop cleanly outside header stacking traps
        let backdrop = document.getElementById('cart-backdrop');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'cart-backdrop';
            backdrop.className = 'hidden';
            document.body.appendChild(backdrop);
        }
        // Move drawer to body so fixed right edge never clips inside transformed/sticky headers!
        document.body.appendChild(drawer);

        // Add close button to drawer header if missing
        const heading = drawer.querySelector('h3');
        if (heading && !drawer.querySelector('#bag-close-btn')) {
            const cb = document.createElement('button');
            cb.type = 'button';
            cb.id = 'bag-close-btn';
            cb.className = 'bag-close-btn';
            cb.setAttribute('aria-label', 'Close shopping bag');
            cb.innerHTML = '<i class="fas fa-xmark"></i>';
            heading.appendChild(cb);
            cb.addEventListener('click', () => drawer.classList.add('hidden'));
        }

        // Insert FIRST500 unlock meter right after heading
        if (heading && !drawer.querySelector('#bag-unlock-meter')) {
            const meter = document.createElement('div');
            meter.id = 'bag-unlock-meter';
            meter.className = 'bag-unlock-meter';
            meter.innerHTML = `<p id="bag-unlock-label" class="text-xs text-slate-200 font-medium"></p><div class="bag-unlock-track"><div id="bag-unlock-fill" class="bag-unlock-fill"></div></div>`;
            heading.insertAdjacentElement('afterend', meter);
        }

        function refreshMeter() {
            let cart = [];
            try { cart = JSON.parse(localStorage.getItem('ecartCart') || '[]'); } catch {}
            const subtotal = cart.reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 1), 0);
            const pct = Math.min(100, (subtotal / GOAL) * 100);
            const lbl = document.getElementById('bag-unlock-label');
            const fill = document.getElementById('bag-unlock-fill');
            if (fill) fill.style.width = `${pct}%`;
            if (lbl) {
                if (subtotal >= GOAL) {
                    lbl.innerHTML = '<i class="fas fa-circle-check text-emerald-400 mr-1.5"></i><strong>FIRST500</strong> (₹500 OFF) unlocked! Apply at checkout.';
                } else {
                    const rem = GOAL - subtotal;
                    lbl.innerHTML = `Add <strong class="text-cyan-300">${fmt.format(Math.round(rem))}</strong> more to unlock <strong>FIRST500</strong> (₹500 OFF)!`;
                }
            }
        }

        backdrop.addEventListener('click', () => drawer.classList.add('hidden'));

        const mo = new MutationObserver(() => {
            const open = !drawer.classList.contains('hidden');
            backdrop.classList.toggle('hidden', !open);
            document.body.classList.toggle('bag-drawer-open', open);
            document.body.classList.toggle('no-scroll', open || !document.getElementById('checkout-modal')?.classList.contains('hidden'));
            if (open) refreshMeter();
        });
        mo.observe(drawer, { attributes: true, attributeFilter: ['class'] });

        const items = document.getElementById('cart-items');
        if (items) new MutationObserver(refreshMeter).observe(items, { childList: true, subtree: true });
        refreshMeter();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSlideOverBag);
    else initSlideOverBag();
})();

(function initScrollWidgets() {
    function mount() {
        // 1. Back-to-Top Progress Ring Orb
        if (!document.getElementById('scroll-top-orb')) {
            const orb = document.createElement('button');
            orb.type = 'button';
            orb.id = 'scroll-top-orb';
            orb.title = 'Back to Top';
            orb.setAttribute('aria-label', 'Scroll back to top');
            orb.innerHTML = `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="3"/><circle id="scroll-top-ring" cx="24" cy="24" r="20" fill="none" stroke="#00e1ff" stroke-width="3" stroke-linecap="round"/></svg><i class="fas fa-arrow-up text-sm relative z-10"></i>`;
            document.body.appendChild(orb);
            orb.addEventListener('click', () => window.FluidMotion?.scrollToTop?.());

            const ring = orb.querySelector('#scroll-top-ring');
            const C = 125.66;
            let ticking = false;
            window.addEventListener('scroll', () => {
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(() => {
                    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
                    const ratio = Math.min(1, window.scrollY / max);
                    if (ring) ring.style.strokeDashoffset = String(C * (1 - ratio));
                    orb.classList.toggle('is-visible', window.scrollY > 420 && !document.body.classList.contains('is-auth-mode'));
                    ticking = false;
                });
            }, { passive: true });
        }

        // 2. Desktop Section Jump Rail
        if (!document.getElementById('section-jump-rail')) {
            const rail = document.createElement('nav');
            rail.id = 'section-jump-rail';
            rail.setAttribute('aria-label', 'Quick section navigation');
            const sections = [
                { id: 'hero-section', label: 'Hero' },
                { id: 'categories-section', label: 'Drops & Categories' },
                { id: 'lookbook-runway', label: 'Lookbook Runway' },
                { id: 'product-listing-section', label: 'Catalog' },
                { id: 'editorial-bento', label: 'Why E-Cart' }
            ];
            rail.innerHTML = sections.map((s, i) => `<button type="button" class="rail-dot ${i === 0 ? 'is-active' : ''}" data-target="${s.id}" title="${s.label}" aria-label="${s.label}"></button>`).join('');
            document.body.appendChild(rail);
            rail.addEventListener('click', (e) => {
                const d = e.target.closest('.rail-dot');
                if (!d) return;
                const el = document.getElementById(d.dataset.target);
                if (el && !el.classList.contains('hidden')) window.FluidMotion?.scrollToEl?.(el);
            });
            const io = new IntersectionObserver((entries) => {
                entries.forEach(en => {
                    if (en.isIntersecting) {
                        rail.querySelectorAll('.rail-dot').forEach(dot => {
                            dot.classList.toggle('is-active', dot.dataset.target === en.target.id);
                        });
                    }
                });
            }, { rootMargin: '-35% 0px -45% 0px' });
            sections.forEach(s => { const el = document.getElementById(s.id); if (el) io.observe(el); });
            let railTick = false;
            const syncRailByScroll = () => {
                railTick = false;
                const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
                const bento = document.getElementById('editorial-bento');
                let activeId = null;
                if (bento && !bento.classList.contains('hidden')) {
                    const r = bento.getBoundingClientRect();
                    if (window.scrollY >= max - 160 || r.top <= window.innerHeight * 0.62) {
                        activeId = 'editorial-bento';
                    }
                }
                if (!activeId) {
                    const probe = window.innerHeight * 0.38;
                    for (let i = sections.length - 1; i >= 0; i--) {
                        const el = document.getElementById(sections[i].id);
                        if (!el || el.classList.contains('hidden')) continue;
                        if (el.getBoundingClientRect().top <= probe) { activeId = sections[i].id; break; }
                    }
                }
                if (activeId) {
                    rail.querySelectorAll('.rail-dot').forEach(dot => {
                        dot.classList.toggle('is-active', dot.dataset.target === activeId);
                    });
                }
            };
            window.addEventListener('scroll', () => {
                if (railTick) return;
                railTick = true;
                requestAnimationFrame(syncRailByScroll);
            }, { passive: true });
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
})();

(function initBentoReveal() {
    function run() {
        const bento = document.getElementById('editorial-bento');
        if (!bento) return;
        const tiles = Array.from(bento.querySelectorAll('.bento-tile'));
        if (!tiles.length) return;
        const reduced = document.body.classList.contains('fx-reduced') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            tiles.forEach(t => { t.classList.remove('bento-pending'); t.classList.add('bento-revealed'); });
            return;
        }
        const revealAll = () => {
            tiles.forEach((t, i) => {
                if (t.classList.contains('bento-revealed')) return;
                setTimeout(() => {
                    t.classList.remove('bento-pending');
                    t.classList.add('bento-revealed');
                }, i * 85);
            });
        };
        const armIfBelowFold = () => {
            if (bento.classList.contains('hidden')) return;
            const rect = bento.getBoundingClientRect();
            if (rect.top > window.innerHeight * 0.96) {
                tiles.forEach(t => {
                    if (!t.classList.contains('bento-revealed')) t.classList.add('bento-pending');
                });
            } else {
                revealAll();
            }
        };
        const io = new IntersectionObserver((entries) => {
            if (entries.some(e => e.isIntersecting)) {
                revealAll();
                io.disconnect();
            }
        }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
        io.observe(bento);
        // Also reveal reliably on direct scroll jumps (e.g. jump rail or programmatic scroll)
        let pendingCheck = false;
        window.addEventListener('scroll', () => {
            if (pendingCheck || bento.classList.contains('hidden')) return;
            pendingCheck = true;
            requestAnimationFrame(() => {
                pendingCheck = false;
                if (bento.getBoundingClientRect().top <= window.innerHeight * 0.92) revealAll();
            });
        }, { passive: true });
        // Re-evaluate when section switches from hidden to visible (e.g. post-login)
        new MutationObserver(armIfBelowFold).observe(bento, { attributes: true, attributeFilter: ['class'] });
        armIfBelowFold();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
    else run();
})();

(function initBentoSpotlight() {
    const wire = () => {
        const grid = document.querySelector('#editorial-bento .editorial-bento-grid');
        if (!grid) return;
        grid.addEventListener('pointermove', (e) => {
            const tile = e.target.closest('.bento-tile');
            if (!tile) return;
            const r = tile.getBoundingClientRect();
            tile.style.setProperty('--bx', `${e.clientX - r.left}px`);
            tile.style.setProperty('--by', `${e.clientY - r.top}px`);
        }, { passive: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
    else wire();
})();
