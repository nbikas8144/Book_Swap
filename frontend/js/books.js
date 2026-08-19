// ============================================
// Books Page Logic
// Fetches and displays all available books
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Render navbar
    renderNavbar('books');

    // Load books on page load
    loadBooks();

    // --- Search & Filter Listeners ---
    const searchInput = document.getElementById('searchInput');
    const typeFilter = document.getElementById('typeFilter');

    // Debounce search input (wait 400ms after user stops typing)
    let searchTimeout;
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(loadBooks, 400);
        });
    }

    // Filter by type change
    if (typeFilter) {
        typeFilter.addEventListener('change', loadBooks);
    }
});

/**
 * Load and display books from the API
 */
async function loadBooks() {
    const grid = document.getElementById('booksGrid');
    if (!grid) return;

    // Show loading spinner
    grid.innerHTML = '<div class="spinner"></div>';

    // Get filter values
    const search = document.getElementById('searchInput')?.value.trim() || '';
    const type = document.getElementById('typeFilter')?.value || '';

    // Build query string
    let query = '/books?';
    if (search) query += `search=${encodeURIComponent(search)}&`;
    if (type) query += `type=${type}&`;

    // Fetch books from API
    const result = await apiGet(query);

    if (!result || !result.success) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1">
                <div class="empty-icon">⚠️</div>
                <h3>Error Loading Books</h3>
                <p>Could not fetch books. Please make sure the server is running.</p>
            </div>
        `;
        return;
    }

    // If no books found
    if (result.books.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1">
                <div class="empty-icon">📚</div>
                <h3>No Books Found</h3>
                <p>${search ? 'No books match your search. Try different keywords.' : 'No books available yet. Be the first to add one!'}</p>
                ${isLoggedIn() ? '<a href="add-book.html" class="btn btn-primary">Add a Book</a>' : ''}
            </div>
        `;
        return;
    }

    // Render book cards
    grid.innerHTML = result.books.map(book => `
        <div class="card book-card fade-in" onclick="window.location.href='book-detail.html?id=${book.id}'">
            <span class="book-type ${book.type}">${book.type === 'sell' ? '💰 For Sale' : '🔄 For Exchange'}</span>
            <h3 class="book-title">${escapeHtml(book.title)}</h3>
            <p class="book-author">by ${escapeHtml(book.author)}</p>
            <div class="book-price">₹${Number(book.price).toLocaleString()}</div>
            <div class="book-owner">
                <div class="owner-avatar">${book.owner_name ? book.owner_name.charAt(0).toUpperCase() : '?'}</div>
                <span>Listed by ${escapeHtml(book.owner_name)}</span>
            </div>
        </div>
    `).join('');
}

/**
 * Escape HTML to prevent XSS attacks
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
