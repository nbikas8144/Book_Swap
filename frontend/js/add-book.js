// ============================================
// Add Book Page Logic
// Handles the add-book form submission
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    renderNavbar('add-book');

    // Only sellers and admins can add books
    if (!requireRole('seller', 'admin')) return;

    const form = document.getElementById('addBookForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get form values
        const title = document.getElementById('title').value.trim();
        const author = document.getElementById('author').value.trim();
        const price = document.getElementById('price').value;
        const type = document.getElementById('type').value;
        const description = document.getElementById('description').value.trim();

        // Validation
        if (!title || !author || !price || !type) {
            showToast('Please fill in all required fields.', 'error');
            return;
        }

        if (isNaN(price) || Number(price) < 0) {
            showToast('Please enter a valid price.', 'error');
            return;
        }

        // Disable button
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Adding...';

        // Call API
        const result = await apiPost('/books', {
            title, author, price: Number(price), type, description
        }, true);

        if (result && result.success) {
            showToast('Book added successfully!', 'success');
            // Redirect to books page
            setTimeout(() => {
                window.location.href = 'books.html';
            }, 1000);
        } else {
            showToast(result?.message || 'Failed to add book.', 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Add Book';
        }
    });
});
