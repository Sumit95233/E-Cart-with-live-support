// =========================================================
// FLUID MOTION ENGINE
// Official Motion 11 (Framer Motion vanilla JS engine) +
// Lenis Smooth Inertia Scroll + Fluid Blur Transitions +
// Cinematic Login Welcome & Exit / Logout Choreography
// =========================================================

import { animate, stagger, inView, scroll } from 'https://cdn.jsdelivr.net/npm/motion@11.15.0/+esm';

const reducedPref = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
let lenis = null;

function isMotionOn() {
    return !reducedPref && !document.body.classList.contains('fx-reduced');
}

// 1. Lenis Smooth Inertia Scroll
function initLenis() {
    if (!window.Lenis || reducedPref) return;
    try {
        lenis = new window.Lenis({
            duration: 1.12,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 0.95,
            touchMultiplier: 1.4
        });
        function raf(time) {
            lenis?.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    } catch (e) {
        console.warn('Lenis init skipped:', e);
    }
}

// 2. Scroll Progress Laser Bar + Header Glass Condensation
function initScrollFX() {
    const bar = document.getElementById('spidey-scroll-progress');
    if (bar) {
        try {
            scroll(animate(bar, { scaleX: [0, 1] }, { ease: 'linear' }));
        } catch {
            window.addEventListener('scroll', () => {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
            }, { passive: true });
        }
    }

    const header = document.querySelector('header');
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking || !header) return;
        ticking = true;
        requestAnimationFrame(() => {
            header.classList.toggle('is-scrolled', window.scrollY > 28);
            ticking = false;
        });
    }, { passive: true });
}

// 3. Fluid Blur Section Reveal (Framer Motion physics!)
function fluidBlurIn(el, delay = 0) {
    if (!el) return;
    if (!isMotionOn()) {
        el.style.opacity = '1';
        el.style.filter = 'none';
        el.style.transform = 'none';
        return;
    }
    animate(
        el,
        {
            opacity: [0, 1],
            filter: ['blur(14px)', 'blur(0px)'],
            transform: ['translateY(22px) scale(0.97)', 'translateY(0px) scale(1)']
        },
        { duration: 0.58, delay, easing: [0.22, 1, 0.36, 1] }
    );
}

// 4. Staggered Fluid Blur for Product & Category Grids
function fluidStaggerCards(container, selector = '.product-card, .spidey-category-card') {
    if (!container) return;
    const cards = Array.from(container.querySelectorAll(selector));
    if (!cards.length) return;
    if (!isMotionOn()) {
        cards.forEach((c) => { c.style.opacity = '1'; c.style.filter = 'none'; });
        return;
    }
    // Animate first visible batch immediately; remaining cards reveal cleanly with inView!
    const immediate = cards.slice(0, 8);
    animate(
        immediate,
        {
            opacity: [0, 1],
            filter: ['blur(10px)', 'blur(0px)'],
            y: [26, 0],
            scale: [0.95, 1]
        },
        { duration: 0.52, delay: stagger(0.055), easing: [0.22, 1, 0.36, 1] }
    );
    cards.slice(8).forEach((card) => {
        card.style.opacity = '0';
        card.style.filter = 'blur(8px)';
        inView(card, () => {
            animate(
                card,
                { opacity: [0, 1], filter: ['blur(8px)', 'blur(0px)'], y: [22, 0], scale: [0.96, 1] },
                { duration: 0.45, easing: [0.22, 1, 0.36, 1] }
            );
        }, { amount: 0.08 });
    });
}

// 5. Cinematic Login Welcome Overlay
function playLoginCinema(username, onComplete) {
    const overlay = document.getElementById('spidey-cinema-overlay');
    if (!overlay) {
        if (typeof onComplete === 'function') onComplete();
        return;
    }
    const title = overlay.querySelector('#cinema-title');
    const sub = overlay.querySelector('#cinema-sub');
    const badge = overlay.querySelector('#cinema-badge');
    const icon = overlay.querySelector('#cinema-icon');
    const bar = overlay.querySelector('#cinema-progress-bar');

    if (badge) badge.textContent = 'ACCESS GRANTED // EARTH-616';
    if (title) title.textContent = `Welcome, ${username || 'Hero'}!`;
    if (sub) sub.textContent = 'Syncing your cart, wishlist & Spider-Sense live support...';
    if (icon) icon.innerHTML = '<i class="fas fa-spider text-red-400"></i>';
    if (bar) {
        bar.classList.remove('is-fill');
        void bar.offsetWidth;
    }

    overlay.classList.add('is-visible');
    window.SpiderVerseFX?.burstConfetti('login');
    requestAnimationFrame(() => bar?.classList.add('is-fill'));

    setTimeout(() => {
        if (typeof onComplete === 'function') onComplete();
    }, 520);

    setTimeout(() => {
        overlay.classList.remove('is-visible');
        setTimeout(() => bar?.classList.remove('is-fill'), 360);
    }, 1150);
}

// 6. Cinematic Exit / Sign-Out Curtain
function playExitCinema(username, onComplete) {
    const overlay = document.getElementById('spidey-cinema-overlay');
    if (!overlay) {
        if (typeof onComplete === 'function') onComplete();
        return;
    }
    const title = overlay.querySelector('#cinema-title');
    const sub = overlay.querySelector('#cinema-sub');
    const badge = overlay.querySelector('#cinema-badge');
    const icon = overlay.querySelector('#cinema-icon');
    const bar = overlay.querySelector('#cinema-progress-bar');

    if (badge) badge.textContent = 'SESSION SECURED // SIGNING OUT';
    if (title) title.textContent = `See you soon, ${username || 'Hero'}!`;
    if (sub) sub.textContent = 'Your cart, wishlist & orders stay safely saved in this browser.';
    if (icon) icon.innerHTML = '<i class="fas fa-right-from-bracket text-cyan-300"></i>';
    if (bar) {
        bar.classList.remove('is-fill');
        void bar.offsetWidth;
    }

    overlay.classList.add('is-visible');
    requestAnimationFrame(() => bar?.classList.add('is-fill'));

    setTimeout(() => {
        if (typeof onComplete === 'function') onComplete();
    }, 620);

    setTimeout(() => {
        overlay.classList.remove('is-visible');
        setTimeout(() => bar?.classList.remove('is-fill'), 360);
    }, 1220);
}

// 7. Password Strength Meter for Register Form
function initPasswordStrength() {
    const pw = document.getElementById('register-password');
    const fill = document.getElementById('pw-strength-fill');
    const label = document.getElementById('pw-strength-label');
    if (!pw || !fill || !label) return;
    pw.addEventListener('input', () => {
        const v = pw.value;
        let score = 0;
        if (v.length >= 6) score++;
        if (v.length >= 10) score++;
        if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
        if (/\d/.test(v) || /[^A-Za-z0-9]/.test(v)) score++;
        const map = [
            { w: '0%', c: 'transparent', t: '' },
            { w: '25%', c: '#ff3e55', t: 'Weak password' },
            { w: '50%', c: '#fbbf24', t: 'Fair strength' },
            { w: '75%', c: '#1a6dff', t: 'Strong password' },
            { w: '100%', c: '#22f0a8', t: 'Spider-Proof strength!' }
        ];
        const s = map[v ? Math.max(1, score) : 0];
        fill.style.width = s.w;
        fill.style.background = s.c;
        label.textContent = s.t;
        label.style.color = s.c === 'transparent' ? '#9eb0d6' : s.c;
    });
}

// 8. Pause Lenis whenever a modal locks scroll
function observeScrollLocks() {
    const mo = new MutationObserver(() => {
        if (!lenis) return;
        if (document.body.classList.contains('no-scroll')) lenis.stop();
        else lenis.start();
    });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
}

window.FluidMotion = {
    fluidBlurIn,
    fluidStaggerCards,
    playLoginCinema,
    playExitCinema,
    scrollToTop: () => {
        if (lenis) lenis.scrollTo(0, { duration: 0.75 });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    scrollToEl: (el) => {
        if (!el) return;
        if (lenis) lenis.scrollTo(el, { offset: -76, duration: 0.85 });
        else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};


// 9. Global Escape-Key Dismissal for Modals, Drawers & Popovers
function initEscapeDismiss() {
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const clickClose = [
            ['#product-detail-modal:not(.hidden)', '#close-product-modal-button'],
            ['#checkout-modal:not(.hidden)', '#close-modal-button'],
            ['#address-modal:not(.hidden)', '#close-address-modal-btn'],
            ['#exit-modal:not(.hidden)', '#exit-cancel-btn'],
            ['#custom-message-modal:not(.hidden)', '#message-modal-close-btn']
        ];
        for (const [modalSel, btnSel] of clickClose) {
            if (document.querySelector(modalSel)) {
                document.querySelector(btnSel)?.click();
                return;
            }
        }
        document.getElementById('spidey-support-drawer')?.classList.add('hidden');
        document.getElementById('cart-dropdown')?.classList.add('hidden');
        document.getElementById('account-popover')?.classList.add('hidden');
    });
}

function boot() {
    initLenis();
    initEscapeDismiss();
    initScrollFX();
    initPasswordStrength();
    observeScrollLocks();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();