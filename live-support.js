/* =========================================================
   E-CART LIVE SUPPORT DRAWER & ASSISTANT
   Smart order lookup, promo info, FAQs & optional BYO Gemini
   ========================================================= */
(function () {
  const HISTORY_KEY = 'ecartSupportHistoryV2';
  const API_KEY = 'ecartGeminiApiKey';
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function getOrders() {
    try { return JSON.parse(localStorage.getItem('ecartUserOrders') || '[]'); } catch { return []; }
  }

  function smartReply(text) {
    const q = text.toLowerCase();
    const orders = getOrders();
    const idMatch = text.match(/#?(ECART[A-Z0-9]+)/i);
    if (idMatch) {
      const id = idMatch[1].toUpperCase();
      const found = orders.find((o) => String(o.id).toUpperCase() === id);
      if (found) return `Order #${found.id} is currently "${found.status}".\nTracking: ${found.trackingNumber}\nEstimated Delivery: ${found.estimatedDelivery}\nTotal: ₹${Number(found.total).toLocaleString('en-IN')}`;
      return `I couldn't find order #${id}. Open "My Orders" to check your order IDs.`;
    }
    if (/track|order|status|where/i.test(q)) {
      if (!orders.length) return "You haven't placed any orders yet. Add items to your bag and use code SAVE20 at checkout for 20% off.";
      const latest = orders[orders.length - 1];
      return `Your latest order #${latest.id} is "${latest.status}".\nTracking: ${latest.trackingNumber}\nETA: ${latest.estimatedDelivery}`;
    }
    if (/promo|coupon|discount|code|offer/i.test(q)) {
      return "Active promo codes:\n• SAVE20 — 20% off sitewide\n• WELCOME10 — 10% off any order\n• FLAT500 — ₹500 off on orders ₹1,500+";
    }
    if (/return|refund|exchange|cancel/i.test(q)) {
      return "We offer a 30-day hassle-free return and exchange policy for unused items in original packaging. Refunds process within 3–5 business days.";
    }
    if (/deliver|ship|eta|free/i.test(q)) {
      return "Standard delivery takes 3–5 business days (free on all orders during this promotion). Express delivery arrives in 1–2 business days.";
    }
    if (/pay|upi|cod|card|cash/i.test(q)) {
      return "You can pay using Cash on Delivery (COD), UPI (ID or QR scan), or Credit/Debit Cards inside our 2-step checkout.";
    }
    if (/hello|hi|hey|help/i.test(q)) {
      return "Hello! Welcome to E-Cart Support. Ask me to track an order, share active promo codes, or check delivery and return policies.";
    }
    return "I can help with:\n• Order tracking (send #ECART... or tap Track my order)\n• Active promo codes (SAVE20 / WELCOME10 / FLAT500)\n• Delivery ETA, 30-day returns & payment options\nTip: Click the gear icon above to connect your own Gemini API key for AI responses.";
  }

  async function askGemini(text) {
    const key = localStorage.getItem(API_KEY);
    if (!key) return null;
    try {
      const orders = getOrders().slice(-3).map((o) => ({ id: o.id, status: o.status, eta: o.estimatedDelivery, total: o.total }));
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `You are E-Cart live customer support. Be concise, polite, and clear. Recent user orders: ${JSON.stringify(orders)}. Active promos: SAVE20 (20% off), WELCOME10 (10% off), FLAT500 (₹500 off orders ₹1,500+). Customer asks: ${text}` }] }]
        })
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch { return null; }
  }

  function mount() {
    const fab = document.getElementById('floating-chat-button');
    if (!fab || document.getElementById('ec-support-drawer')) return;

    const drawer = document.createElement('aside');
    drawer.id = 'ec-support-drawer';
    drawer.className = 'ec-support-drawer hidden';
    drawer.setAttribute('aria-label', 'E-Cart Live Support');
    drawer.innerHTML = `
      <div class="ec-support-head">
        <div class="flex items-center gap-2.5">
          <span class="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"><i class="fas fa-headset text-sm"></i></span>
          <div>
            <p class="text-sm font-bold leading-tight">E-Cart Support</p>
            <p class="text-[11px] text-slate-300 flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Online &bull; Replies instantly</p>
          </div>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" id="support-settings-btn" class="w-8 h-8 rounded-full hover:bg-white/10 text-slate-200" title="AI settings"><i class="fas fa-gear text-xs"></i></button>
          <button type="button" id="support-clear-btn" class="w-8 h-8 rounded-full hover:bg-white/10 text-slate-200" title="Clear chat"><i class="fas fa-trash-can text-xs"></i></button>
          <button type="button" id="support-close-btn" class="w-8 h-8 rounded-full hover:bg-white/10 text-slate-200" aria-label="Close support"><i class="fas fa-xmark text-sm"></i></button>
        </div>
      </div>
      <form id="support-ai-form" class="hidden px-3 py-2.5 bg-[#131a26] border-b border-[#222c3c]">
        <label for="support-ai-key-input" class="block text-[11px] font-semibold text-[#94a3b8] mb-1">Optional Gemini API key (stored locally)</label>
        <div class="flex gap-1.5">
          <input type="password" id="support-ai-key-input" class="ec-input !py-1.5 !text-xs flex-1" placeholder="AIza..." autocomplete="off">
          <button type="submit" class="ec-btn-primary !py-1.5 !px-3 !text-xs">Save</button>
        </div>
      </form>
      <div id="support-msgs" class="ec-support-msgs"></div>
      <div class="flex flex-wrap gap-1.5 px-3 py-2 bg-[#0d121b] border-t border-[#222c3c]">
        <button type="button" class="support-chip" data-q="Track my order">Track order</button>
        <button type="button" class="support-chip" data-q="Active promo codes">Promo codes</button>
        <button type="button" class="support-chip" data-q="Return policy">Returns</button>
        <button type="button" class="support-chip" data-q="Delivery ETA">Delivery</button>
      </div>
      <form id="support-input-form" class="flex gap-2 p-2.5 bg-[#0d121b] border-t border-[#222c3c]">
        <input id="support-input" type="text" class="ec-input !py-2 !text-xs flex-1" placeholder="Ask about orders, offers, returns..." autocomplete="off">
        <button type="submit" class="ec-btn-primary !py-2 !px-3.5 !text-xs"><i class="fas fa-paper-plane"></i></button>
      </form>`;
    document.body.appendChild(drawer);

    const msgsEl = drawer.querySelector('#support-msgs');
    const aiForm = drawer.querySelector('#support-ai-form');
    const aiInput = drawer.querySelector('#support-ai-key-input');
    const input = drawer.querySelector('#support-input');

    let history = [];
    try { history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch {}
        if (!history.length) {
      history.push({ role: 'agent', text: "Hi! I'm E-Cart Support. Ask me to track an order, grab promo codes (SAVE20), or check returns & delivery." });
    }

    const render = () => {
      msgsEl.innerHTML = history.map((m) => `<div class="chat-bubble ${m.role === 'user' ? 'user' : 'agent'}">${esc(m.text)}</div>`).join('');
      msgsEl.scrollTop = msgsEl.scrollHeight;
    };
    const save = () => localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-40)));
    render();

    const send = async (text) => {
      const clean = text.trim();
      if (!clean) return;
      history.push({ role: 'user', text: clean });
      save(); render();
      input.value = '';
      const ai = await askGemini(clean);
      history.push({ role: 'agent', text: ai || smartReply(clean) });
      save(); render();
    };

    const toggle = () => {
      const willOpen = drawer.classList.contains('hidden');
      drawer.classList.toggle('hidden', !willOpen);
      if (willOpen) {
        document.getElementById('cart-dropdown')?.classList.add('hidden');
        setTimeout(() => input.focus(), 40);
      }
    };

    fab.addEventListener('click', toggle);
    drawer.querySelector('#support-close-btn').addEventListener('click', () => drawer.classList.add('hidden'));
    drawer.querySelector('#support-settings-btn').addEventListener('click', () => {
      aiInput.value = localStorage.getItem(API_KEY) || '';
      aiForm.classList.toggle('hidden');
    });
    aiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = aiInput.value.trim();
      if (v) { localStorage.setItem(API_KEY, v); window.showToast?.('AI Key Saved', 'Stored only in this browser.', 'success'); }
      else { localStorage.removeItem(API_KEY); window.showToast?.('AI Key Cleared', 'Using instant built-in assistant.', 'info'); }
      aiForm.classList.add('hidden');
    });
    drawer.querySelector('#support-clear-btn').addEventListener('click', () => {
      history = [{ role: 'agent', text: 'Chat cleared. How can I help you today?' }];
      save(); render();
    });
    drawer.querySelector('#support-input-form').addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });
    drawer.querySelectorAll('.support-chip').forEach((b) => b.addEventListener('click', () => send(b.dataset.q)));
    window.ECartSupport = { open: () => { drawer.classList.remove('hidden'); document.getElementById('cart-dropdown')?.classList.add('hidden'); } };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();