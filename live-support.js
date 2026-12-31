// =========================================================
// E-CART // SPIDER-SENSE LIVE SUPPORT WIDGET & ENGINE
// Instant smart assistant + Order lookup + Optional BYO
// Gemini API key (stored strictly in local browser storage)
// =========================================================
(function () {
    const HISTORY_KEY = 'ecartSupportHistory';
    const KEY_STORAGE = 'ecartGeminiApiKey';

    function esc(s) {
        return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function getOrders() {
        try { return JSON.parse(localStorage.getItem('ecartUserOrders') || '[]'); } catch { return []; }
    }

    function smartReply(userMsg, ordersOverride) {
        const msg = String(userMsg || '').trim();
        const q = msg.toLowerCase();
        const orders = Array.isArray(ordersOverride) ? ordersOverride : getOrders();

        // Explicit order ID lookup (#ECART12345)
        const idMatch = msg.match(/ecart\d+/i);
        if (idMatch) {
            const found = orders.find(o => o.id.toLowerCase() === idMatch[0].toLowerCase());
            if (found) {
                return `Order #${found.id} is currently **${found.status}**. Tracking: ${found.trackingNumber} | Total: ₹${Number(found.total).toFixed(2)} | Est. Delivery: ${found.estimatedDelivery}.`;
            }
            return `I couldn't find order #${idMatch[0].toUpperCase()} in this browser session. Open "Orders" to view all active orders.`;
        }

        if (/track|order|status|where.*package|my order/.test(q)) {
            if (!orders.length) {
                return "You haven't placed any orders yet! Add items to your cart and try promo code SPIDEY20 at checkout for 20% off.";
            }
            const latest = orders[0];
            return `Your latest order #${latest.id} is **${latest.status}** (Tracking: ${latest.trackingNumber}, Total: ₹${Number(latest.total).toFixed(2)}, ETA: ${latest.estimatedDelivery}). You have ${orders.length} total order(s) — open "Orders" to track or simulate updates!`;
        }
        if (/coupon|promo|discount|code|offer|deal/.test(q)) {
            return "Active promo codes you can apply at checkout:\n• SPIDEY20 — 20% OFF sitewide\n• WEB10 — 10% OFF any order\n• FIRST500 — ₹500 OFF on orders ₹1,500+";
        }
        if (/return|refund|replace|exchange|damaged/.test(q)) {
            return "We offer a hassle-free 30-day return & replacement window on unused items in original packaging. Refunds are processed within 3–5 business days after pickup.";
        }
        if (/deliver|shipping|eta|time|fast|express|free/.test(q)) {
            return "Standard delivery is FREE and takes 3–7 business days. Express shipping (1–2 business days) is available across major metro cities.";
        }
        if (/pay|upi|cod|card|cash|qr/.test(q)) {
            return "We accept Cash on Delivery (COD), UPI (ID or QR scan), and Credit/Debit Cards inside our secure 2-step checkout modal.";
        }
        if (/call|phone|human|agent|email|contact|ticket/.test(q)) {
            return "You can reach our live team at +91 7992316671 or drop a message in the Support page contact form (support@ecart-store.demo).";
        }
        if (/hi|hello|hey|namaste|yo|bro/.test(q)) {
            return "Hey there! Welcome to Spider-Sense Live Support. Ask me to track an order, share promo codes, explain returns/delivery, or tap a quick chip below!";
        }
        if (/bye|goodbye|thanks|thank you|ok thanks/.test(q)) {
            return "Thanks for swinging by E-Cart! We're always here whenever you need help. Have an awesome day!";
        }
        if (/key|gemini|ai/.test(q)) {
            return "You can tap the gear icon (⚙) in the top-right of this chat widget to optionally plug in your own Gemini API key (stored only in your browser's localStorage — never sent to our repo).";
        }
        return "Got it! I can help you with:\n• Order tracking (send #ECART... or tap 'Track my order')\n• Promo codes (SPIDEY20 / WEB10 / FIRST500)\n• Delivery ETA, 30-day returns & UPI/COD payments\nFor live AI answers, click the ⚙ icon to connect your own Gemini key.";
    }

    async function getReply(text) {
        const key = (localStorage.getItem(KEY_STORAGE) || '').trim();
        if (!key) {
            await new Promise(r => setTimeout(r, 420));
            return smartReply(text);
        }
        try {
            const orders = getOrders();
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        role: 'user',
                        parts: [{ text: `You are E-Cart Spider-Sense live customer support. Be concise, friendly, and helpful. User orders: ${JSON.stringify(orders)}. Promo codes: SPIDEY20 (20% off), WEB10 (10% off), FIRST500 (₹500 off >=₹1500). User asks: ${text}` }]
                    }]
                })
            });
            if (!res.ok) return `${smartReply(text)}\n(Note: Gemini API returned HTTP ${res.status}, so I answered with built-in support.)`;
            const data = await res.json();
            return data?.candidates?.[0]?.content?.parts?.[0]?.text || smartReply(text);
        } catch {
            return smartReply(text);
        }
    }

    window.ECartSupport = { reply: smartReply, getReply };

    function mountWidget() {
        const fab = document.getElementById('floating-chat-button');
        if (!fab || document.getElementById('spidey-support-drawer')) return;

        const drawer = document.createElement('aside');
        drawer.id = 'spidey-support-drawer';
        drawer.className = 'spidey-support-drawer hidden';
        drawer.setAttribute('aria-label', 'Live Support Chat');
        drawer.innerHTML = `
            <div class="support-drawer-header">
                <div class="flex items-center gap-2.5">
                    <span class="support-avatar"><i class="fas fa-headset"></i></span>
                    <div>
                        <p class="font-hero text-sm text-white leading-tight">Spider-Sense Support</p>
                        <p class="text-[11px] text-emerald-400 flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span> Live &bull; Instant Reply</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5">
                    <button type="button" id="support-ai-toggle" class="support-icon-btn" title="Connect Gemini API Key"><i class="fas fa-gear"></i></button>
                    <button type="button" id="support-clear-btn" class="support-icon-btn" title="Clear chat"><i class="fas fa-trash-can"></i></button>
                    <button type="button" id="support-close-btn" class="support-icon-btn" title="Close chat"><i class="fas fa-xmark"></i></button>
                </div>
            </div>
            <div id="support-ai-panel" class="hidden px-3 py-2.5 bg-black/50 border-b border-white/10 text-xs">
                <p class="text-slate-300 mb-1.5 font-semibold">Optional: Connect your own Gemini API key (local only)</p>
                <form id="support-ai-form" class="flex gap-1.5">
                    <input type="password" id="support-ai-key-input" autocomplete="off" class="spidey-input text-xs py-1.5" placeholder="Optional API key (local only)">
                    <button type="submit" id="support-ai-key-save" class="spidey-btn-blue px-3 rounded-lg text-xs font-bold">Save</button>
                </form>
                <p id="support-ai-status" class="text-[11px] text-cyan-300 mt-1"></p>
            </div>
            <div id="support-messages" class="support-messages"></div>
            <div class="support-chips">
                <button type="button" data-q="Track my order">Track order</button>
                <button type="button" data-q="Promo codes">Promo codes</button>
                <button type="button" data-q="Delivery ETA">Delivery ETA</button>
                <button type="button" data-q="Return policy">Returns</button>
                <button type="button" data-q="Payment methods">Payments</button>
            </div>
            <form id="support-form" class="support-input-bar">
                <input type="text" id="support-input" class="spidey-input text-sm py-2" placeholder="Ask anything..." autocomplete="off">
                <button type="submit" class="spidey-btn-primary px-3.5 py-2 text-xs rounded-xl"><i class="fas fa-paper-plane"></i></button>
            </form>
        `;
        document.body.appendChild(drawer);

        const msgsEl = drawer.querySelector('#support-messages');
        const inputEl = drawer.querySelector('#support-input');
        const formEl = drawer.querySelector('#support-form');
        const aiPanel = drawer.querySelector('#support-ai-panel');
        const aiKeyInput = drawer.querySelector('#support-ai-key-input');
        const aiStatus = drawer.querySelector('#support-ai-status');

        let history = [];
        try { history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { history = []; }
        if (!history.length) {
            history.push({ role: 'agent', text: "Hey! I'm Spider-Sense Support. Ask me to track an order, grab promo codes (SPIDEY20), or check returns & delivery!" });
        }

        function renderMessages() {
            msgsEl.innerHTML = history.map(m => {
                const body = esc(m.text).replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                if (m.role === 'user') {
                    return `<div class="flex justify-end"><p class="support-bubble-user">${body}</p></div>`;
                }
                return `<div class="flex justify-start"><p class="support-bubble-agent">${body}</p></div>`;
            }).join('');
            msgsEl.scrollTop = msgsEl.scrollHeight;
            localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-40)));
        }
        renderMessages();

        async function sendText(text) {
            const clean = String(text || '').trim();
            if (!clean) return;
            history.push({ role: 'user', text: clean });
            renderMessages();
            inputEl.value = '';
            const typing = document.createElement('div');
            typing.className = 'flex justify-start';
            typing.innerHTML = '<p class="support-bubble-agent text-slate-400 italic">Typing...</p>';
            msgsEl.appendChild(typing);
            msgsEl.scrollTop = msgsEl.scrollHeight;

            const reply = await getReply(clean);
            typing.remove();
            history.push({ role: 'agent', text: reply });
            renderMessages();
        }

        formEl.addEventListener('submit', (e) => { e.preventDefault(); sendText(inputEl.value); });
        drawer.querySelectorAll('.support-chips button').forEach(btn => {
            btn.addEventListener('click', () => sendText(btn.dataset.q));
        });
        drawer.querySelector('#support-close-btn').addEventListener('click', () => drawer.classList.add('hidden'));
        drawer.querySelector('#support-clear-btn').addEventListener('click', () => {
            history = [{ role: 'agent', text: 'Chat cleared! How can I help you today?' }];
            renderMessages();
        });
        drawer.querySelector('#support-ai-toggle').addEventListener('click', () => {
            aiPanel.classList.toggle('hidden');
            const existing = localStorage.getItem(KEY_STORAGE) || '';
            aiKeyInput.value = existing;
            aiStatus.textContent = existing ? 'Gemini AI mode active (local key saved).' : 'Using built-in instant support mode.';
        });
        drawer.querySelector('#support-ai-form').addEventListener('submit', (e) => { e.preventDefault();
            const val = aiKeyInput.value.trim();
            if (val) {
                localStorage.setItem(KEY_STORAGE, val);
                aiStatus.textContent = 'Saved! Live Gemini AI responses enabled.';
            } else {
                localStorage.removeItem(KEY_STORAGE);
                aiStatus.textContent = 'Key cleared. Using built-in support engine.';
            }
        });

        // Override FAB click cleanly in capture phase so it toggles the drawer in-place
        fab.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            document.getElementById('cart-dropdown')?.classList.add('hidden');
            drawer.classList.toggle('hidden');
            if (!drawer.classList.contains('hidden')) {
                setTimeout(() => inputEl.focus(), 100);
                msgsEl.scrollTop = msgsEl.scrollHeight;
            }
        }, true);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountWidget);
    else mountWidget();
})();