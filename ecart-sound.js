// =========================================================
// E-CART OPTIONAL WEB AUDIO HAPTIC SFX ENGINE
// Zero external MP3 files — clean browser-native synth tones
// Defaults to OFF until user taps the SFX toggle pill
// =========================================================
(function () {
    const KEY = 'ecartSFX';
    let enabled = localStorage.getItem(KEY) === 'on';
    let ctx = null;

    function getCtx() {
        if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
            ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
        return ctx;
    }

    function play(type = 'click') {
        if (!enabled) return;
        const c = getCtx();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.connect(gain);
        gain.connect(c.destination);
        if (type === 'cart') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(920, now + 0.09);
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
            osc.start(now); osc.stop(now + 0.14);
        } else if (type === 'chime') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(587.3, now);
            osc.frequency.setValueAtTime(880, now + 0.08);
            gain.gain.setValueAtTime(0.055, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.start(now); osc.stop(now + 0.28);
        } else {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(640, now);
            osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
            gain.gain.setValueAtTime(0.035, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
            osc.start(now); osc.stop(now + 0.055);
        }
    }

    function syncUI() {
        document.querySelectorAll('.sfx-toggle-btn').forEach(btn => {
            btn.classList.toggle('is-off', !enabled);
            btn.innerHTML = enabled ? '<i class="fas fa-volume-high"></i><span class="hidden sm:inline">SFX</span>' : '<i class="fas fa-volume-xmark"></i><span class="hidden sm:inline">SFX</span>';
            btn.title = enabled ? 'Disable UI Sound FX' : 'Enable UI Sound FX';
        });
    }

    function toggle() {
        enabled = !enabled;
        localStorage.setItem(KEY, enabled ? 'on' : 'off');
        syncUI();
        if (enabled) play('chime');
        window.showToast?.(enabled ? 'SFX Enabled' : 'SFX Muted', enabled ? 'Subtle UI haptic sounds are now ON.' : 'UI sounds muted.', 'info');
    }

    window.ECartSFX = { play, toggle, isEnabled: () => enabled };
    function init() {
        syncUI();
        document.querySelectorAll('.sfx-toggle-btn').forEach(b => b.addEventListener('click', toggle));
        document.addEventListener('click', e => {
            if (e.target.closest('.add-to-cart-btn')) play('cart');
            else if (e.target.closest('.confirm-payment-btn')) play('chime');
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
