// ============================================
// Book Detail Page Logic
// Shows book details and exchange request form
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    renderNavbar('books');
    loadBookDetail();
});

async function loadBookDetail() {
    const container = document.getElementById('bookDetailContainer');
    if (!container) return;

    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get('id');

    if (!bookId) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">❓</div><h3>No Book Selected</h3><p>Please select a book from the browse page.</p><a href="books.html" class="btn btn-primary">Browse Books</a></div>';
        return;
    }

    container.innerHTML = '<div class="spinner"></div>';
    const result = await apiGet(`/books/${bookId}`);

    if (!result || !result.success) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">😔</div><h3>Book Not Found</h3><a href="books.html" class="btn btn-primary">Browse Books</a></div>';
        return;
    }

    const book = result.book;
    const user = getUser();
    const isOwner = user && user.id === book.user_id;

    container.innerHTML = `
        <div class="book-detail fade-in">
            <div class="book-detail-cover"><div class="book-icon">📖</div></div>
            <div class="book-detail-info">
                <span class="book-type ${book.type}">${book.type === 'sell' ? '💰 For Sale' : '🔄 For Exchange'}</span>
                <span class="status-badge ${book.status}" style="margin-left:8px">${book.status}</span>
                <h1>${esc(book.title)}</h1>
                <p class="author">by ${esc(book.author)}</p>
                <div class="detail-row"><span class="detail-label">Price</span><span class="detail-value" style="font-size:1.3rem;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">₹${Number(book.price).toLocaleString()}</span></div>
                <div class="detail-row"><span class="detail-label">Listed by</span><span class="detail-value">${esc(book.owner_name)}</span></div>
                <div class="detail-row"><span class="detail-label">Contact</span><span class="detail-value">${esc(book.owner_email)}</span></div>
                <div class="detail-row"><span class="detail-label">Listed on</span><span class="detail-value">${new Date(book.created_at).toLocaleDateString('en-IN',{year:'numeric',month:'long',day:'numeric'})}</span></div>
                ${book.description ? `<div class="description"><h3>Description</h3><p>${esc(book.description)}</p></div>` : ''}
                ${renderActions(book, isOwner)}
            </div>
        </div>`;

    // Bind exchange form
    const form = document.getElementById('exchangeRequestForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const message = document.getElementById('exchangeMessage').value.trim();
            const btn = form.querySelector('button[type="submit"]');
            btn.disabled = true;
            btn.textContent = 'Sending...';
            const res = await apiPost('/exchange', { book_id: book.id, message }, true);
            if (res && res.success) {
                showToast(res.message, 'success');
                btn.textContent = '✅ Request Sent!';
            } else {
                showToast(res?.message || 'Failed to send request.', 'error');
                btn.disabled = false;
                btn.textContent = 'Send Request';
            }
        });
    }
}

function renderActions(book, isOwner) {
    if (book.status !== 'available') return '<div class="book-detail-actions"><p style="color:var(--text-muted)">This book is no longer available.</p></div>';
    if (isOwner) return '<div class="book-detail-actions"><p style="color:var(--text-muted)">This is your book. Manage it from <a href="my-books.html" style="color:var(--accent-teal)">My Books</a>.</p></div>';
    if (isLoggedIn()) {
        return `<div class="exchange-form"><h3>${book.type==='exchange'?'🔄 Send Exchange Request':'💬 Contact Seller'}</h3><form id="exchangeRequestForm"><div class="form-group"><label for="exchangeMessage">Your Message (optional)</label><textarea id="exchangeMessage" class="form-control" placeholder="Hi! I'm interested in this book..."></textarea></div><button type="submit" class="btn btn-primary btn-lg" style="width:100%">${book.type==='exchange'?'Send Exchange Request':'Send Interest'}</button></form></div>`;
    }
    return `<div class="book-detail-actions"><a href="login.html" class="btn btn-primary btn-lg">Login to ${book.type==='exchange'?'Request Exchange':'Contact Seller'}</a></div>`;
}

function esc(text) {
    if (!text) return '';
    const d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
}
