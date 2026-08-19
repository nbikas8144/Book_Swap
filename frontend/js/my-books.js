// ============================================
// My Books Page Logic
// Shows books listed by the current user
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    renderNavbar('my-books');
    if (!requireRole('seller', 'admin')) return;
    loadMyBooks();
});

async function loadMyBooks() {
    const container = document.getElementById('myBooksContainer');
    if (!container) return;

    container.innerHTML = '<div class="spinner"></div>';

    const result = await apiGet('/books/my-books', true);

    if (!result || !result.success) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Error</h3><p>Could not fetch your books.</p></div>';
        return;
    }

    if (result.books.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <h3>No Books Listed Yet</h3>
                <p>You haven't listed any books. Start by adding your first book!</p>
                <a href="add-book.html" class="btn btn-primary">Add Your First Book</a>
            </div>`;
        return;
    }

    container.innerHTML = result.books.map(book => `
        <div class="card my-books-list fade-in" style="margin-bottom:var(--space-md)">
            <div class="my-book-item">
                <div class="book-info">
                    <h3>${esc(book.title)}</h3>
                    <p>by ${esc(book.author)} · ₹${Number(book.price).toLocaleString()}</p>
                </div>
                <div class="book-actions">
                    <span class="book-type ${book.type}" style="margin:0">${book.type === 'sell' ? '💰 Sell' : '🔄 Exchange'}</span>
                    <span class="status-badge ${book.status}">${book.status}</span>
                    ${book.status === 'available' ? `
                        <button class="btn btn-success btn-sm" onclick="markStatus(${book.id}, '${book.type === 'sell' ? 'sold' : 'exchanged'}')">
                            Mark as ${book.type === 'sell' ? 'Sold' : 'Exchanged'}
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

// Mark a book as sold or exchanged
async function markStatus(bookId, status) {
    const result = await apiPatch(`/books/${bookId}/status`, { status });
    if (result && result.success) {
        showToast(result.message, 'success');
        loadMyBooks(); // Reload the list
    } else {
        showToast(result?.message || 'Failed to update status.', 'error');
    }
}

function esc(text) {
    if (!text) return '';
    const d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
}
