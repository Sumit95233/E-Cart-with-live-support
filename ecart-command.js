// =========================================================
// E-CART COMMAND PALETTE (Ctrl+K / Cmd+K)
// Instant universal search across actions, themes & products
// =========================================================
(function () {
    function esc(s) {
        return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
    const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

    function getProducts() {
        return Array.from(document.querySelectorAll('.product-card')).map(el => {
            try { return { el, data: JSON.parse(el.dataset.product) }; } catch { return null; }
        }).filter(Boolean);
    }

    function buildActions() {
        return [
            { group: 'Quick Actions', icon: 'fa-house', label: 'Go to Storefront Home', run: () => document.getElementById('nav-home-link')?.click() },
            { group: 'Quick Actions', icon: 'fa-box', label: 'Open My Orders & Invoices', run: () => document.getElementById('orders-nav-link')?.click() },
            { group: 'Quick Actions', icon: 'fa-headset', label: 'Open Live Support Chat', run: () => document.getElementById('floating-chat-button')?.click() },
            { group: 'Quick Actions', icon: 'fa-location-dot', label: 'Manage Address Book', run: () => document.getElementById('popover-addresses-btn')?.click() },
            { group: 'Quick Actions', icon: 'fa-heart', label: 'View Saved Wishlist', run: () => document.getElementById('popover-wishlist-btn')?.click() },
            { group: 'Quick Actions', icon: 'fa-cart-shopping', label: 'Open Cart Dropdown', run: () => document.getElementById('cart-button')?.click() },
            { group: 'Quick Actions', icon: 'fa-right-from-bracket', label: 'Exit / Sign Out', run: () => document.getElementById('logout-button')?.click() },
            { group: 'Suit Themes & FX', icon: 'fa-palette', label: 'Equip Classic Red & Blue Suit', run: () => window.ECartExtras?.applySuit?.('classic', true) },
            { group: 'Suit Themes & FX', icon: 'fa-palette', label: 'Equip Miles Morales Venom Suit', run: () => window.ECartExtras?.applySuit?.('miles', true) },
            { group: 'Suit Themes & FX', icon: 'fa-palette', label: 'Equip Iron Spider Gold Suit', run: () => window.ECartExtras?.applySuit?.('iron', true) },
            { group: 'Suit Themes & FX', icon: 'fa-bolt', label: 'Toggle 3D & Motion Effects', run: () => window.SpiderVerseFX?.toggleFX?.() },
            { group: 'Suit Themes & FX', icon: 'fa-volume-high', label: 'Toggle UI Sound Effects (SFX)', run: () => window.ECartSFX?.toggle?.() }
        ];
    }

    function mount() {
        if (document.getElementById('cmdk-overlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'cmdk-overlay';
        overlay.className = 'hidden';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Command Palette');
        overlay.innerHTML = `
            <div class="cmdk-panel">
                <div class="cmdk-input-row">
                    <i class="fas fa-magnifying-glass text-cyan-400"></i>
                    <input type="text" id="cmdk-input" placeholder="Search products, switch suits, or jump anywhere..." autocomplete="off">
                    <button type="button" id="cmdk-close" class="text-xs px-2 py-0.5 rounded bg-white/10 text-slate-300 hover:text-white">ESC</button>
                </div>
                <div id="cmdk-results" class="cmdk-results"></div>
                <div class="cmdk-footer">
                    <span>↑↓ Navigate &bull; Enter Open</span>
                    <span>E-Cart Quick Command</span>
                </div>
            </div>`;
        document.body.appendChild(overlay);

        const input = overlay.querySelector('#cmdk-input');
        const resultsEl = overlay.querySelector('#cmdk-results');
        let items = [];
        let activeIdx = 0;

        function render(q = '') {
            const term = q.trim().toLowerCase();
            const actions = buildActions().filter(a => !term || a.label.toLowerCase().includes(term) || a.group.toLowerCase().includes(term));
            const seen = new Set();
            const prods = getProducts().filter(p => {
                if (seen.has(p.data.id)) return false;
                seen.add(p.data.id);
                return !term || p.data.name.toLowerCase().includes(term) || (p.data.description || '').toLowerCase().includes(term);
            }).slice(0, term ? 10 : 6);

            items = [];
            let html = '';
            let lastGroup = '';
            actions.forEach(a => {
                if (a.group !== lastGroup) { html += `<div class="cmdk-group-label">${esc(a.group)}</div>`; lastGroup = a.group; }
                const idx = items.length;
                items.push(a.run);
                html += `<button type="button" class="cmdk-item" data-idx="${idx}"><i class="fas ${a.icon} text-cyan-400 w-5 text-center"></i><span>${esc(a.label)}</span></button>`;
            });
            if (prods.length) {
                html += `<div class="cmdk-group-label">Products (${prods.length})</div>`;
                prods.forEach(p => {
                    const idx = items.length;
                    items.push(() => { p.el.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => p.el.click(), 220); });
                    html += `<button type="button" class="cmdk-item" data-idx="${idx}"><img src="${p.data.image}" alt="${esc(p.data.name)}"><span class="truncate">${esc(p.data.name)}</span><span class="cmdk-meta">${fmt.format(Math.round(p.data.price))}</span></button>`;
                });
            }
            if (!items.length) html = '<p class="text-center text-sm text-slate-400 py-8">No matching commands or products.</p>';
            resultsEl.innerHTML = html;
            activeIdx = 0;
            paintActive();
        }

        function paintActive() {
            resultsEl.querySelectorAll('.cmdk-item').forEach((b, i) => {
                b.classList.toggle('is-selected', i === activeIdx);
                if (i === activeIdx) b.scrollIntoView({ block: 'nearest' });
            });
        }

        function open() {
            if (!localStorage.getItem('ecartCurrentUser')) return;
            overlay.classList.remove('hidden');
            input.value = '';
            render('');
            window.ECartSFX?.play?.('click');
            setTimeout(() => input.focus(), 40);
        }
        function close() { overlay.classList.add('hidden'); }

        window.ECartCommand = { open, close };
        input.addEventListener('input', e => render(e.target.value));
        overlay.querySelector('#cmdk-close').addEventListener('click', close);
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
        resultsEl.addEventListener('click', e => {
            const btn = e.target.closest('.cmdk-item');
            if (!btn) return;
            const fn = items[Number(btn.dataset.idx)];
            close();
            if (fn) { window.ECartSFX?.play?.('click'); fn(); }
        });
        document.addEventListener('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (overlay.classList.contains('hidden')) open(); else close();
                return;
            }
            if (overlay.classList.contains('hidden')) return;
            if (e.key === 'Escape') { e.preventDefault(); close(); }
            else if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) { activeIdx = (activeIdx + 1) % items.length; paintActive(); } }
            else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { activeIdx = (activeIdx - 1 + items.length) % items.length; paintActive(); } }
            else if (e.key === 'Enter' && items[activeIdx]) { e.preventDefault(); const fn = items[activeIdx]; close(); fn(); }
        });
        document.querySelectorAll('.cmdk-trigger').forEach(b => b.addEventListener('click', open));
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
})();
