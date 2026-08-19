// ============================================
// Admin Dashboard Logic
// Loads stats, manages users and books
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    renderNavbar('admin');
    if (!requireRole('admin')) return;
    loadStats();
    switchAdminTab('users');
});

// Load dashboard statistics
async function loadStats() {
    const grid = document.getElementById('statsGrid');
    const result = await apiGet('/admin/stats', true);

    if (!result || !result.success) {
        grid.innerHTML = '<p style="color:var(--text-muted)">Could not load stats.</p>';
        return;
    }

    const s = result.stats;
    grid.innerHTML = `
        <div class="stat-card">
            <div class="stat-icon">👥</div>
            <div class="stat-value">${s.totalUsers}</div>
            <div class="stat-label">Total Users</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">📚</div>
            <div class="stat-value">${s.totalBooks}</div>
            <div class="stat-label">Total Books</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">🏪</div>
            <div class="stat-value">${s.totalSellers}</div>
            <div class="stat-label">Sellers</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">🛒</div>
            <div class="stat-value">${s.totalBuyers}</div>
            <div class="stat-label">Buyers</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">🔄</div>
            <div class="stat-value">${s.totalRequests}</div>
            <div class="stat-label">Total Requests</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">⏳</div>
            <div class="stat-value">${s.pendingRequests}</div>
            <div class="stat-label">Pending</div>
        </div>
    `;
}

// Tab switching
function switchAdminTab(tab) {
    document.getElementById('tabUsers').classList.toggle('active', tab === 'users');
    document.getElementById('tabBooks').classList.toggle('active', tab === 'books');
    if (tab === 'users') loadUsers();
    else loadBooks();
}

// Load users list
async function loadUsers() {
    const container = document.getElementById('adminDataContainer');
    container.innerHTML = '<div class="spinner"></div>';

    const result = await apiGet('/admin/users', true);

    if (!result || !result.success) {
        container.innerHTML = '<p style="color:var(--text-muted)">Error loading users.</p>';
        return;
    }

    if (result.users.length === 0) {
        container.innerHTML = '<div class="empty-state"><h3>No users found</h3></div>';
        return;
    }

    container.innerHTML = result.users.map(u => `
        <div class="card request-card fade-in" style="margin-bottom:var(--space-md)">
            <div class="request-info">
                <h3>${esc(u.name)}</h3>
                <p>${esc(u.email)}</p>
                <p style="font-size:0.75rem;color:var(--text-muted)">Joined: ${new Date(u.created_at).toLocaleDateString()}</p>
            </div>
            <div class="request-actions">
                <span class="status-badge ${u.role}">${u.role}</span>
                ${u.role !== 'admin' ? `<button class="btn btn-danger btn-sm" onclick="deleteUser(${u.id})">Delete</button>` : '<span class="btn btn-sm" style="opacity:0.4;cursor:default">Protected</span>'}
            </div>
        </div>
    `).join('');
}

// Load books list
async function loadBooks() {
    const container = document.getElementById('adminDataContainer');
    container.innerHTML = '<div class="spinner"></div>';

    const result = await apiGet('/admin/books', true);

    if (!result || !result.success) {
        container.innerHTML = '<p style="color:var(--text-muted)">Error loading books.</p>';
        return;
    }

    if (result.books.length === 0) {
        container.innerHTML = '<div class="empty-state"><h3>No books listed yet</h3></div>';
        return;
    }

    container.innerHTML = result.books.map(b => `
        <div class="card request-card fade-in" style="margin-bottom:var(--space-md)">
            <div class="request-info">
                <h3>${esc(b.title)}</h3>
                <p>by ${esc(b.author)} · ₹${Number(b.price).toLocaleString()} · Listed by ${esc(b.owner_name)}</p>
            </div>
            <div class="request-actions">
                <span class="book-type ${b.type}">${b.type}</span>
                <span class="status-badge ${b.status}">${b.status}</span>
                <button class="btn btn-danger btn-sm" onclick="deleteBookAdmin(${b.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    const result = await apiDelete(`/admin/users/${id}`);
    if (result && result.success) {
        showToast(result.message, 'success');
        loadUsers();
        loadStats();
    } else {
        showToast(result?.message || 'Failed to delete user.', 'error');
    }
}

async function deleteBookAdmin(id) {
    if (!confirm('Are you sure you want to delete this book?')) return;
    const result = await apiDelete(`/admin/books/${id}`);
    if (result && result.success) {
        showToast(result.message, 'success');
        loadBooks();
        loadStats();
    } else {
        showToast(result?.message || 'Failed to delete book.', 'error');
    }
}

function esc(text) {
    if (!text) return '';
    const d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
}
