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
