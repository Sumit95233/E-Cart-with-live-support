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
