// =========================================================
// E-CART EXTRAS MODULE
// Suit Theme Switcher + Recently Viewed + Reviews + Address Book
// =========================================================
(function () {
    const SUIT_KEY = 'spideySuit';
    function applySuit(suit, notify = false) {
        const valid = ['classic', 'miles', 'iron'].includes(suit) ? suit : 'classic';
        document.body.dataset.suit = valid;
        localStorage.setItem(SUIT_KEY, valid);
        document.querySelectorAll('.suit-swatch').forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.suit === valid);
        });
        window.SpiderVerseFX?.setSuitTheme?.(valid);
        if (notify && typeof window.showToast === 'function') {
            const labels = { classic: 'Classic Red & Blue', miles: 'Miles Venom Black & Red', iron: 'Iron Spider Gold & Crimson' };
            window.showToast('Suit Equipped', labels[valid], 'info');
        }
    }

    function initSuitSwitcher() {
        const saved = localStorage.getItem(SUIT_KEY) || 'classic';
        applySuit(saved, false);
        document.addEventListener('click', (e) => {
            const sw = e.target.closest('.suit-swatch');
            if (!sw) return;
            applySuit(sw.dataset.suit, true);
        });
        // Re-sync 3D lights once module boots
        setTimeout(() => window.SpiderVerseFX?.setSuitTheme?.(localStorage.getItem(SUIT_KEY) || 'classic'), 900);
    }

    window.ECartExtras = { applySuit };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSuitSwitcher);
    else initSuitSwitcher();
})();
