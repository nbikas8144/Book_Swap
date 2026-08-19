// ============================================
// API Helper Module
// Shared fetch utilities, auth token & role management
// ============================================

const API_BASE = 'http://localhost:5000/api';

// ============================================
// Token & User Management
// ============================================

function saveAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

function getToken() { return localStorage.getItem('token'); }

function getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

function getUserRole() {
    const user = getUser();
    return user ? user.role : null;
}

function isLoggedIn() { return !!getToken(); }

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// ============================================
// Fetch Helpers
// ============================================

async function apiGet(endpoint, auth = false) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
        const token = getToken();
        if (!token) { showToast('Please log in.', 'error'); window.location.href = 'login-buyer.html'; return; }
        headers['Authorization'] = `Bearer ${token}`;
    }
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, { headers });
        const data = await response.json();
        if (response.status === 401 || response.status === 403) {
            if (response.status === 401) { logout(); return; }
        }
        return data;
    } catch (error) {
        console.error('API GET error:', error);
        showToast('Network error. Check your connection.', 'error');
        return null;
    }
}

async function apiPost(endpoint, body, auth = false) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
        const token = getToken();
        if (!token) { showToast('Please log in.', 'error'); window.location.href = 'login-buyer.html'; return; }
        headers['Authorization'] = `Bearer ${token}`;
    }
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, { method: 'POST', headers, body: JSON.stringify(body) });
        const data = await response.json();
        if (response.status === 401) { logout(); return; }
        return data;
    } catch (error) {
        console.error('API POST error:', error);
        showToast('Network error. Check your connection.', 'error');
        return null;
    }
}

async function apiPatch(endpoint, body, auth = true) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
        const token = getToken();
        if (!token) { showToast('Please log in.', 'error'); return; }
        headers['Authorization'] = `Bearer ${token}`;
    }
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, { method: 'PATCH', headers, body: JSON.stringify(body) });
        const data = await response.json();
        if (response.status === 401) { logout(); return; }
        return data;
    } catch (error) {
        console.error('API PATCH error:', error);
        showToast('Network error.', 'error');
        return null;
    }
}

async function apiDelete(endpoint) {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (!token) { showToast('Please log in.', 'error'); return; }
    headers['Authorization'] = `Bearer ${token}`;
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, { method: 'DELETE', headers });
        const data = await response.json();
        if (response.status === 401) { logout(); return; }
        return data;
    } catch (error) {
        console.error('API DELETE error:', error);
        showToast('Network error.', 'error');
        return null;
    }
}

// ============================================
// Toast Notification System
// ============================================

function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type] || ''}</span> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// Role-Aware Navbar Renderer
// ============================================

function renderNavbar(activePage = '') {
    const user = getUser();
    const loggedIn = isLoggedIn();
    const role = getUserRole();
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    // Common links
    let links = `
        <a href="index.html" class="${activePage === 'home' ? 'active' : ''}">Home</a>
        <a href="books.html" class="${activePage === 'books' ? 'active' : ''}">Browse Books</a>
    `;

    // Role-specific links
    if (loggedIn && (role === 'seller' || role === 'admin')) {
        links += `
            <a href="add-book.html" class="${activePage === 'add-book' ? 'active' : ''}">Add Book</a>
            <a href="my-books.html" class="${activePage === 'my-books' ? 'active' : ''}">My Books</a>
            <a href="exchange-requests.html" class="${activePage === 'exchange' ? 'active' : ''}">Requests</a>
        `;
    } else if (loggedIn && role === 'buyer') {
        links += `
            <a href="exchange-requests.html" class="${activePage === 'exchange' ? 'active' : ''}">My Requests</a>
        `;
    }

    // Admin dashboard link
    if (loggedIn && role === 'admin') {
        links += `<a href="admin.html" class="${activePage === 'admin' ? 'active' : ''}" style="color:var(--accent-pink)">🛡️ Admin</a>`;
    }

    // Auth section
    let authSection = '';
    if (loggedIn && user) {
        // Role badge colors
        const roleBadgeColors = { admin: 'var(--accent-pink)', seller: 'var(--accent-teal)', buyer: 'var(--accent-blue)' };
        const roleColor = roleBadgeColors[role] || 'var(--text-secondary)';
        authSection = `
            <span class="user-greeting">
                <strong style="color:${roleColor}">${user.name}</strong>
                <span class="status-badge ${role}" style="margin-left:6px;font-size:0.65rem">${role}</span>
            </span>
            <button class="btn btn-secondary btn-sm" onclick="logout()">Logout</button>
        `;
    } else {
        authSection = `
            <a href="login-buyer.html" class="btn btn-secondary btn-sm">Login</a>
            <a href="register.html" class="btn btn-primary btn-sm">Register</a>
        `;
    }

    navbar.innerHTML = `
        <a href="index.html" class="navbar-brand">
            <span class="logo-icon">📚</span>
            <span>BookSwap</span>
        </a>
        <nav class="navbar-links">${links}</nav>
        <div class="navbar-auth">${authSection}</div>
    `;
}

// ============================================
// Auth Helpers
// ============================================

function requireAuth() {
    if (!isLoggedIn()) {
        showToast('Please log in to access this page.', 'error');
        window.location.href = 'login-buyer.html';
        return false;
    }
    return true;
}

function requireRole(...roles) {
    if (!requireAuth()) return false;
    const role = getUserRole();
    if (!roles.includes(role)) {
        showToast(`This page requires ${roles.join(' or ')} access.`, 'error');
        window.location.href = 'index.html';
        return false;
    }
    return true;
}
