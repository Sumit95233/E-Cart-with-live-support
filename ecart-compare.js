// =========================================================
// E-CART SIDE-BY-SIDE PRODUCT COMPARE ENGINE (max 3 items)
// =========================================================
(function () {
    const KEY = 'ecartCompare';
    const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
    function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
    let list = [];
    try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { list = []; }

    function save() { localStorage.setItem(KEY, JSON.stringify(list)); syncButtons(); renderDock(); }

    function syncButtons() {
        const ids = new Set(list.map(x => x.id));
        document.querySelectorAll('.compare-toggle-btn').forEach(btn => {
            btn.classList.toggle('is-active', ids.has(btn.dataset.id));
        });
    }

    function ensureUI() {
        if (!document.getElementById('compare-dock')) {
            const dock = document.createElement('div');
            dock.id = 'compare-dock';
            dock.className = 'hidden';
            document.body.appendChild(dock);
        }
        if (!document.getElementById('compare-modal')) {
            const m = document.createElement('div');
            m.id = 'compare-modal';
            m.className = 'modal spidey-modal-backdrop fixed inset-0 flex items-center justify-center p-4 z-50 hidden';
            m.innerHTML = `<div class="modal-content spidey-modal-content p-6 max-w-4xl w-full max-h-[90dvh] overflow-auto relative">
                <button type="button" id="close-compare-modal" class="absolute top-4 right-4 text-slate-400 hover:text-red-400 text-2xl"><i class="fas fa-times-circle"></i></button>
                <h3 class="spidey-section-title text-2xl font-bold mb-4 text-center">Compare Products</h3>
                <div id="compare-matrix-body"></div>
            </div>`;
            document.body.appendChild(m);
            m.querySelector('#close-compare-modal').addEventListener('click', closeModal);
            m.addEventListener('click', e => { if (e.target === m) closeModal(); });
            document.addEventListener('keydown', e => { if (e.key === 'Escape' && !m.classList.contains('hidden')) closeModal(); });
        }
    }

    function openModal() {
        const m = document.getElementById('compare-modal');
        const body = document.getElementById('compare-matrix-body');
        if (!m || !body || !list.length) return;
        const minPrice = Math.min(...list.map(p => Number(p.price)));
        const maxRating = Math.max(...list.map(p => Number(p.rating || 0)));
        body.innerHTML = `<div class="overflow-x-auto"><table class="compare-table">
            <thead><tr><th>Product</th>${list.map(p => `<th>
                <div class="flex flex-col items-center gap-2">
                    <div class="w-24 h-24 rounded-xl bg-white p-2 flex items-center justify-center shadow"><img src="${p.image}" alt="${esc(p.name)}" class="max-w-full max-h-full object-contain"></div>
                    <span class="text-white text-xs sm:text-sm font-bold">${esc(p.name)}</span>
                    <button type="button" class="cmp-rm text-[10px] text-red-400 hover:underline" data-id="${p.id}">Remove</button>
                </div></th>`).join('')}</tr></thead>
            <tbody>
                <tr><td>Price</td>${list.map(p => `<td class="font-bold text-cyan-400">${fmt.format(Math.round(p.price))}${Number(p.price) === minPrice && list.length > 1 ? '<span class="compare-best-pill">LOWEST</span>' : ''}</td>`).join('')}</tr>
                <tr><td>Rating</td>${list.map(p => `<td class="text-amber-400 font-bold">★ ${Number(p.rating || 4.5).toFixed(1)}${Number(p.rating || 0) === maxRating && list.length > 1 ? '<span class="compare-best-pill">TOP</span>' : ''}</td>`).join('')}</tr>
                <tr><td>Reviews</td>${list.map(p => `<td class="text-slate-300">${p.reviewsCount || 0}</td>`).join('')}</tr>
                <tr><td>Highlights</td>${list.map(p => `<td class="text-slate-300 text-xs">${esc(p.description || '')}</td>`).join('')}</tr>
                <tr><td>Delivery</td>${list.map(() => `<td class="text-emerald-400 text-xs font-semibold">FREE • 24h Dispatch</td>`).join('')}</tr>
                <tr><td>Action</td>${list.map(p => `<td><button type="button" class="add-to-cart-btn spidey-btn-primary px-3 py-2 text-[11px]" data-id="${p.id}" data-name="${esc(p.name)}" data-price="${Number(p.price).toFixed(2)}" data-image="${p.image}"><i class="fas fa-cart-plus mr-1"></i>Add</button></td>`).join('')}</tr>
            </tbody>
        </table></div>`;
        body.querySelectorAll('.cmp-rm').forEach(b => b.addEventListener('click', () => {
            list = list.filter(x => x.id !== b.dataset.id); save();
            if (!list.length) closeModal(); else openModal();
        }));
        m.classList.remove('hidden');
        document.getElementById('compare-dock')?.classList.add('hidden');
        document.body.classList.add('no-scroll');
    }

    function closeModal() {
        document.getElementById('compare-modal')?.classList.add('hidden');
        renderDock();
        document.body.classList.remove('no-scroll');
    }

    function renderDock() {
        ensureUI();
        const dock = document.getElementById('compare-dock');
        if (!dock) return;
        dock.classList.toggle('hidden', !list.length);
        if (!list.length) return;
        dock.innerHTML = `${list.map(p => `<img src="${p.image}" alt="${esc(p.name)}" title="${esc(p.name)}" class="compare-dock-thumb">`).join('')}
            <span class="text-xs text-slate-300 font-semibold hidden sm:inline">${list.length}/3</span>
            <button type="button" id="open-compare-btn" class="spidey-btn-primary px-3.5 py-1.5 text-[11px] rounded-full">Compare</button>
            <button type="button" id="clear-compare-btn" class="text-slate-400 hover:text-red-400 text-xs px-1" title="Clear compare"><i class="fas fa-xmark"></i></button>`;
        dock.querySelector('#open-compare-btn').addEventListener('click', openModal);
        dock.querySelector('#clear-compare-btn').addEventListener('click', () => { list = []; save(); });
    }

    function attachListeners() {
        document.addEventListener('click', e => {
            const btn = e.target.closest('.compare-toggle-btn');
            if (!btn) return;
            e.stopPropagation();
            const card = btn.closest('.product-card');
            if (!card) return;
            let prod; try { prod = JSON.parse(card.dataset.product); } catch { return; }
            const idx = list.findIndex(x => x.id === prod.id);
            if (idx >= 0) {
                list.splice(idx, 1);
                window.showToast?.('Removed from Compare', prod.name, 'info');
            } else if (list.length >= 3) {
                window.showToast?.('Compare Full', 'Remove one item to compare up to 3 products.', 'error');
                return;
            } else {
                list.push(prod);
                window.showToast?.('Added to Compare', `${prod.name} (${list.length}/3)`, 'success');
                window.ECartSFX?.play?.('click');
            }
            save();
        });
        ensureUI();
        renderDock();
        syncButtons();
    }

    window.ECartCompare = { syncButtons, openModal };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attachListeners);
    else attachListeners();
})();
