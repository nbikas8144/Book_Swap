// ============================================
// Exchange Requests Page Logic
// Shows incoming and outgoing exchange requests
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    renderNavbar('exchange');
    if (!requireAuth()) return;

    // Default to incoming tab
    switchTab('incoming');

    // Tab button click handlers
    document.getElementById('tabIncoming')?.addEventListener('click', () => switchTab('incoming'));
    document.getElementById('tabOutgoing')?.addEventListener('click', () => switchTab('outgoing'));
});

function switchTab(tab) {
    // Update tab button styles
    document.getElementById('tabIncoming').classList.toggle('active', tab === 'incoming');
    document.getElementById('tabOutgoing').classList.toggle('active', tab === 'outgoing');

    // Load the appropriate data
    if (tab === 'incoming') {
        loadIncoming();
    } else {
        loadOutgoing();
    }
}

async function loadIncoming() {
    const container = document.getElementById('requestsContainer');
    container.innerHTML = '<div class="spinner"></div>';

    const result = await apiGet('/exchange/incoming', true);

    if (!result || !result.success) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Error</h3><p>Could not load requests.</p></div>';
        return;
    }

    if (result.requests.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><h3>No Incoming Requests</h3><p>You have no exchange requests for your books yet.</p></div>';
        return;
    }

    container.innerHTML = result.requests.map(r => `
        <div class="card request-card fade-in" style="margin-bottom:var(--space-md)">
            <div class="request-info">
                <h3>${esc(r.book_title)}</h3>
                <p>📨 From: <strong>${esc(r.requester_name)}</strong> (${esc(r.requester_email)})</p>
                ${r.message ? `<p style="margin-top:4px;color:var(--text-primary)">💬 "${esc(r.message)}"</p>` : ''}
                <p style="margin-top:4px;font-size:0.75rem;color:var(--text-muted)">${new Date(r.created_at).toLocaleString()}</p>
            </div>
            <div class="request-actions">
                <span class="status-badge ${r.status}">${r.status}</span>
                ${r.status === 'pending' ? `
                    <button class="btn btn-success btn-sm" onclick="handleRequest(${r.id},'accept')">✅ Accept</button>
                    <button class="btn btn-danger btn-sm" onclick="handleRequest(${r.id},'reject')">❌ Reject</button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

async function loadOutgoing() {
    const container = document.getElementById('requestsContainer');
    container.innerHTML = '<div class="spinner"></div>';

    const result = await apiGet('/exchange/outgoing', true);

    if (!result || !result.success) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Error</h3><p>Could not load requests.</p></div>';
        return;
    }

    if (result.requests.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><h3>No Outgoing Requests</h3><p>You haven\'t sent any exchange requests yet.</p></div>';
        return;
    }

    container.innerHTML = result.requests.map(r => `
        <div class="card request-card fade-in" style="margin-bottom:var(--space-md)">
            <div class="request-info">
                <h3>${esc(r.book_title)}</h3>
                <p>📖 Owner: <strong>${esc(r.owner_name)}</strong></p>
                ${r.message ? `<p style="margin-top:4px;color:var(--text-primary)">💬 "${esc(r.message)}"</p>` : ''}
                <p style="margin-top:4px;font-size:0.75rem;color:var(--text-muted)">${new Date(r.created_at).toLocaleString()}</p>
            </div>
            <div class="request-actions">
                <span class="status-badge ${r.status}">${r.status}</span>
            </div>
        </div>
    `).join('');
}

async function handleRequest(requestId, action) {
    const result = await apiPatch(`/exchange/${requestId}/${action}`, {});
    if (result && result.success) {
        showToast(result.message, 'success');
        loadIncoming();
    } else {
        showToast(result?.message || `Failed to ${action} request.`, 'error');
    }
}

function esc(text) {
    if (!text) return '';
    const d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
}
