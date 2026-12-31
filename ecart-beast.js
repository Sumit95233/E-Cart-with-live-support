// =========================================================
// E-CART BEAST MODE MODULE
// GSAP Magnetic CTAs + ScrollTrigger Hero Parallax +
// Animated Stat Counters + Promo Confetti + Smart Cross-Sell
// + Global Keyboard Shortcuts (?) & Shortcuts Cheat-Sheet
// =========================================================
(function () {
    const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
    function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
    const suits = ['classic', 'miles', 'iron'];

    function initMagneticButtons() {
        if (!window.gsap || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
        document.querySelectorAll('#shop-now-button, #floating-chat-button').forEach(btn => {
            const xTo = window.gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
            const yTo = window.gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
            btn.addEventListener('pointermove', e => {
                if (document.body.classList.contains('fx-reduced')) return;
                const r = btn.getBoundingClientRect();
                xTo(((e.clientX - r.left) / r.width - 0.5) * 14);
                yTo(((e.clientY - r.top) / r.height - 0.5) * 12);
            });
            btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
        });
    }

    function initHeroParallax() {
        if (!window.gsap || !window.ScrollTrigger) return;
        const portal = document.querySelector('.spidey-hero-portal');
        const hero = document.getElementById('hero-section');
        if (!portal || !hero) return;
        window.gsap.to(portal, {
            y: -48,
            rotateZ: 18,
            ease: 'none',
            scrollTrigger: {
                trigger: hero,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.6
            }
        });
    }

    function animateHeroCounters() {
        document.querySelectorAll('.hero-stat-pill strong').forEach(el => {
            const raw = el.textContent.trim();
            if (!window.gsap) return;
            const m = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
            if (!m) return;
            const target = parseFloat(m[1]), suffix = m[2], isFloat = m[1].includes('.');
            const obj = { v: 0 };
            window.gsap.to(obj, {
                v: target, duration: 1.25, ease: 'power3.out',
                onUpdate: () => { el.textContent = (isFloat ? obj.v.toFixed(1) : Math.round(obj.v)) + suffix; }
            });
        });
    }

    function firePromoCannons() {
        if (!window.confetti || document.body.classList.contains('fx-reduced')) return;
        const colors = ['#ff1e38', '#00e1ff', '#f5b800', '#22f0a8'];
        window.confetti({ particleCount: 42, angle: 60, spread: 52, origin: { x: 0.08, y: 0.7 }, colors });
        window.confetti({ particleCount: 42, angle: 120, spread: 52, origin: { x: 0.92, y: 0.7 }, colors });
    }

    function mountCrossSellInCart() {
        const dropdown = document.getElementById('cart-dropdown');
        if (!dropdown || document.getElementById('cart-cross-sell')) return;
        const box = document.createElement('div');
        box.id = 'cart-cross-sell';
        box.className = 'cross-sell-box hidden';
        dropdown.appendChild(box);

        function refresh() {
            let cart = [];
            try { cart = JSON.parse(localStorage.getItem('ecartCart') || '[]'); } catch {}
            const cards = Array.from(document.querySelectorAll('.product-card')).map(c => {
                try { return JSON.parse(c.dataset.product); } catch { return null; }
            }).filter(Boolean);
            const inCart = new Set(cart.map(i => i.id));
            const picks = cards.filter(p => !inCart.has(p.id) && p.price <= 5000).slice(0, 2);
            if (!picks.length) { box.classList.add('hidden'); return; }
            box.classList.remove('hidden');
            box.innerHTML = `<p class="text-[10px] font-bold uppercase tracking-widest text-cyan-300">Complete Your Look</p>` +
                picks.map(p => `<div class="cross-sell-row">
                    <img src="${p.image}" alt="${esc(p.name)}">
                    <div class="min-w-0 flex-grow">
                        <p class="text-[11px] font-semibold text-white truncate">${esc(p.name)}</p>
                        <p class="text-[10px] text-cyan-400 font-bold">${fmt.format(Math.round(p.price))}</p>
                    </div>
                    <button type="button" class="add-to-cart-btn spidey-btn-blue px-2.5 py-1 rounded-lg text-[10px] font-bold" data-id="${p.id}" data-name="${esc(p.name)}" data-price="${Number(p.price).toFixed(2)}" data-image="${p.image}">+ Add</button>
                </div>`).join('');
        }
        document.getElementById('cart-button')?.addEventListener('click', () => setTimeout(refresh, 40));
    }

    function mountShortcutsModal() {
        if (document.getElementById('shortcuts-modal')) return;
        const m = document.createElement('div');
        m.id = 'shortcuts-modal';
        m.className = 'modal spidey-modal-backdrop fixed inset-0 flex items-center justify-center p-4 z-50 hidden';
        m.innerHTML = `<div class="modal-content spidey-modal-content p-6 sm:p-7 max-w-xl w-full relative">
            <button type="button" id="close-shortcuts-modal" class="absolute top-4 right-4 text-slate-400 hover:text-red-400 text-2xl"><i class="fas fa-times-circle"></i></button>
            <h3 class="spidey-section-title text-2xl font-bold mb-1 text-center">Keyboard Shortcuts</h3>
            <p class="text-xs text-slate-400 text-center mb-5">Power-user navigation across E-Cart 3D</p>
            <div class="kbd-grid">
                <div class="kbd-row"><span>Command Palette</span><kbd class="kbd-key">Ctrl + K</kbd></div>
                <div class="kbd-row"><span>Focus Search</span><kbd class="kbd-key">/</kbd></div>
                <div class="kbd-row"><span>Cycle Suit Theme</span><kbd class="kbd-key">T</kbd></div>
                <div class="kbd-row"><span>Open Compare</span><kbd class="kbd-key">C</kbd></div>
                <div class="kbd-row"><span>Live Support Chat</span><kbd class="kbd-key">L</kbd></div>
                <div class="kbd-row"><span>Toggle 3D FX</span><kbd class="kbd-key">F</kbd></div>
                <div class="kbd-row"><span>Toggle Sound FX</span><kbd class="kbd-key">S</kbd></div>
                <div class="kbd-row"><span>Close Overlay</span><kbd class="kbd-key">Esc</kbd></div>
            </div>
        </div>`;
        document.body.appendChild(m);
        const close = () => { m.classList.add('hidden'); document.body.classList.remove('no-scroll'); };
        const open = () => { m.classList.remove('hidden'); document.body.classList.add('no-scroll'); };
        m.querySelector('#close-shortcuts-modal').addEventListener('click', close);
        m.addEventListener('click', e => { if (e.target === m) close(); });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && !m.classList.contains('hidden')) { close(); return; }
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
            if (e.key === '?') { e.preventDefault(); if (m.classList.contains('hidden')) open(); else close(); }
            else if (e.key.toLowerCase() === 't') {
                const cur = localStorage.getItem('spideySuit') || 'classic';
                const next = suits[(suits.indexOf(cur) + 1) % suits.length];
                window.ECartExtras?.applySuit?.(next, true);
            } else if (e.key.toLowerCase() === 'f') {
                window.SpiderVerseFX?.toggleFX?.();
            } else if (e.key.toLowerCase() === 's') {
                window.ECartSFX?.toggle?.();
            } else if (e.key.toLowerCase() === 'c' && localStorage.getItem('ecartCurrentUser')) {
                window.ECartCompare?.openModal?.();
            } else if (e.key.toLowerCase() === 'l' && localStorage.getItem('ecartCurrentUser')) {
                document.getElementById('floating-chat-button')?.click();
            }
        });
    }

    window.ECartBeast = { firePromoCannons, animateHeroCounters };

    function boot() {
        initMagneticButtons();
        initHeroParallax();
        animateHeroCounters();
        mountCrossSellInCart();
        mountShortcutsModal();
        document.getElementById('apply-promo-btn')?.addEventListener('click', () => {
            setTimeout(() => {
                const st = document.getElementById('promo-status');
                if (st && st.textContent.startsWith('Applied ')) firePromoCannons();
            }, 60);
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
