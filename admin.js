(function () {
  const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let state = { tab: 'orders', q: '', data: null };
  let toastTimer = null;

  const toast = (msg, isErr = false) => {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('err', isErr);
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  };

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts
    });
    let body = {};
    try { body = await res.json(); } catch {}
    return { ok: res.ok, status: res.status, body };
  }

  function showGate(msg = '') {
    document.getElementById('gate').classList.remove('hidden');
    document.getElementById('dash').classList.add('hidden');
    document.getElementById('refresh-btn').classList.add('hidden');
    document.getElementById('logout-btn').classList.add('hidden');
    document.getElementById('admin-user-lbl').textContent = '';
    if (msg) document.getElementById('gate-msg').textContent = msg;
  }

  function renderKpis(st) {
    document.getElementById('kpi-grid').innerHTML = [
      ['Revenue', INR.format(st.revenue || 0), 'accent'],
      ['Orders', st.orders, ''],
      ['Processing', st.processing, ''],
      ['Delivered', st.delivered, 'ok'],
      ['Open Tickets', st.openTickets, ''],
      ['Active Products', st.activeProducts, ''],
      ['Users', st.users, ''],
      ['Reviews', st.reviews, '']
    ].map(([k, v, cls]) => `<div class="kpi ${cls}"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('');
  }

  function renderTab() {
    const wrap = document.getElementById('tab-content');
    const q = state.q.trim().toLowerCase();
    const d = state.data;
    if (!d || !wrap) return;

    if (state.tab === 'orders') {
      const rows = (d.orders || []).filter((o) => !q || `${o.id} ${o.trackingNumber} ${o.status} ${o.address}`.toLowerCase().includes(q));
      if (!rows.length) { wrap.innerHTML = '<div class="empty">No orders found.</div>'; return; }
      wrap.innerHTML = `<table><thead><tr><th>Order</th><th>Items</th><th>Total</th><th>Method</th><th>Address</th><th>Status</th></tr></thead><tbody>` +
        rows.map((o) => `<tr>
          <td class="mono"><strong style="color:#38bdf8">#${esc(o.id)}</strong><br><span style="color:#94a3b8">${esc(o.trackingNumber)}</span></td>
          <td class="mono">${esc(o.itemCount)}</td>
          <td class="mono">${esc(INR.format(o.total))}${o.coupon ? `<br><span style="color:#4ade80">${esc(o.coupon)}</span>` : ''}</td>
          <td class="mono">${esc(String(o.paymentMethod || '').toUpperCase())}</td>
          <td>${esc(o.address)}</td>
          <td><select class="sel" data-order-id="${esc(o.id)}">
            ${['Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select></td>
        </tr>`).join('') + `</tbody></table>`;
      wrap.querySelectorAll('[data-order-id]').forEach((sel) => sel.addEventListener('change', async () => {
        const id = sel.dataset.orderId, status = sel.value;
        const r = await api('/api/admin/orders', { method: 'PATCH', body: JSON.stringify({ id, status }) });
        if (r.ok) { toast(`Order #${id} → ${status}`); load(); }
        else toast(r.body.error || 'Update failed', true);
      }));
      return;
    }

    if (state.tab === 'tickets') {
      const rows = (d.tickets || []).filter((t) => !q || `${t.id} ${t.name} ${t.email} ${t.message} ${t.status}`.toLowerCase().includes(q));
      if (!rows.length) { wrap.innerHTML = '<div class="empty">No support tickets found.</div>'; return; }
      wrap.innerHTML = `<table><thead><tr><th>Ticket</th><th>Customer</th><th>Message</th><th>Status</th></tr></thead><tbody>` +
        rows.map((t) => `<tr>
          <td class="mono" style="color:#38bdf8">#${esc(t.id)}</td>
          <td><strong>${esc(t.name)}</strong><br><span class="mono" style="color:#94a3b8">${esc(t.email)}</span></td>
          <td>${esc(t.message)}</td>
          <td><select class="sel" data-ticket-id="${esc(t.id)}">
            ${['Open', 'In Progress', 'Resolved'].map((s) => `<option value="${s}" ${t.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select></td>
        </tr>`).join('') + `</tbody></table>`;
      wrap.querySelectorAll('[data-ticket-id]').forEach((sel) => sel.addEventListener('change', async () => {
        const id = sel.dataset.ticketId, status = sel.value;
        const r = await api('/api/admin/tickets', { method: 'PATCH', body: JSON.stringify({ id, status }) });
        if (r.ok) { toast(`Ticket #${id} → ${status}`); load(); }
        else toast(r.body.error || 'Update failed', true);
      }));
      return;
    }

    const rows = (d.products || []).filter((p) => !q || `${p.id} ${p.name} ${p.category}`.toLowerCase().includes(q));
    if (!rows.length) { wrap.innerHTML = '<div class="empty">No products found.</div>'; return; }
    wrap.innerHTML = `<table><thead><tr><th>Product</th><th>Category</th><th>Price (₹)</th><th>Status</th><th>Action</th></tr></thead><tbody>` +
      rows.map((p) => `<tr>
        <td><strong>${esc(p.name)}</strong><br><span class="mono" style="color:#94a3b8">${esc(p.id)}</span></td>
        <td class="mono">${esc(p.category)}</td>
        <td><input class="price-in" type="number" min="1" max="500000" step="1" value="${esc(p.price)}" data-price-for="${esc(p.id)}"></td>
        <td><span class="badge ${p.active ? 'b-ok' : 'b-off'}">${p.active ? 'ACTIVE' : 'HIDDEN'}</span></td>
        <td style="white-space:nowrap">
          <button type="button" class="btn" style="height:30px;padding:0 .65rem;font-size:.75rem" data-save-prod="${esc(p.id)}">Save</button>
          <button type="button" class="btn" style="height:30px;padding:0 .65rem;font-size:.75rem" data-toggle-prod="${esc(p.id)}" data-active="${p.active ? '1' : '0'}">${p.active ? 'Hide' : 'Show'}</button>
        </td>
      </tr>`).join('') + `</tbody></table>`;
    wrap.querySelectorAll('[data-save-prod]').forEach((btn) => btn.addEventListener('click', async () => {
      const id = btn.dataset.saveProd;
      const input = wrap.querySelector(`[data-price-for="${CSS.escape(id)}"]`);
      const r = await api('/api/admin/products', { method: 'PATCH', body: JSON.stringify({ id, price: Number(input?.value) }) });
      if (r.ok) { toast(`Updated price for ${r.body.product.name}`); load(); }
      else toast(r.body.error || 'Update failed', true);
    }));
    wrap.querySelectorAll('[data-toggle-prod]').forEach((btn) => btn.addEventListener('click', async () => {
      const id = btn.dataset.toggleProd;
      const nextActive = btn.dataset.active !== '1';
      const r = await api('/api/admin/products', { method: 'PATCH', body: JSON.stringify({ id, active: nextActive }) });
      if (r.ok) { toast(`${r.body.product.name} → ${nextActive ? 'ACTIVE' : 'HIDDEN'}`); load(); }
      else toast(r.body.error || 'Update failed', true);
    }));
  }

  async function load() {
    const r = await api('/api/admin/overview');
    if (r.status === 401) { showGate(); return; }
    if (r.status === 403) { showGate('Signed-in account does not have admin privileges. Promote via CLI script below.'); return; }
    if (!r.ok) { showGate(r.body.error || 'Failed to load admin overview.'); return; }
    state.data = r.body;
    document.getElementById('gate').classList.add('hidden');
    document.getElementById('dash').classList.remove('hidden');
    document.getElementById('refresh-btn').classList.remove('hidden');
    document.getElementById('logout-btn').classList.remove('hidden');
    document.getElementById('admin-user-lbl').textContent = r.body.admin?.email || '';
    renderKpis(r.body.stats || {});
    renderTab();
  }

  document.getElementById('admin-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('gate-msg');
    msg.textContent = '';
    const r = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: document.getElementById('a-user').value.trim(), password: document.getElementById('a-pass').value })
    });
    if (!r.ok) { msg.textContent = r.body.error || 'Sign in failed.'; return; }
    load();
  });
  document.getElementById('refresh-btn').addEventListener('click', load);
  document.getElementById('logout-btn').addEventListener('click', async () => { await api('/api/auth/logout', { method: 'POST' }); showGate(); });
  document.getElementById('search-in').addEventListener('input', (e) => { state.q = e.target.value; renderTab(); });
  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
    state.tab = t.dataset.tab;
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('is-active', x === t));
    renderTab();
  }));
  load();
})();
