// ============================================
// Admin Controller
// Admin-only operations: stats, users, books management
// ============================================

const db = require('../config/db');

/**
 * Get dashboard statistics
 * GET /api/admin/stats
 */
async function getDashboardStats(req, res) {
    try {
        const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) AS totalUsers FROM users');
        const [[{ totalBooks }]] = await db.query('SELECT COUNT(*) AS totalBooks FROM books');
        const [[{ totalRequests }]] = await db.query('SELECT COUNT(*) AS totalRequests FROM exchange_requests');
        const [[{ pendingRequests }]] = await db.query("SELECT COUNT(*) AS pendingRequests FROM exchange_requests WHERE status='pending'");
        const [[{ totalSellers }]] = await db.query("SELECT COUNT(*) AS totalSellers FROM users WHERE role='seller'");
        const [[{ totalBuyers }]] = await db.query("SELECT COUNT(*) AS totalBuyers FROM users WHERE role='buyer'");

        res.json({
            success: true,
            stats: { totalUsers, totalBooks, totalRequests, pendingRequests, totalSellers, totalBuyers }
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ success: false, message: 'Error fetching stats.' });
    }
}

/**
 * Get all users
 * GET /api/admin/users
 */
async function getAllUsers(req, res) {
    try {
        const [users] = await db.query(
            'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
        );
        res.json({ success: true, users });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ success: false, message: 'Error fetching users.' });
    }
}

/**
 * Delete a user (and their books/requests cascade)
 * DELETE /api/admin/users/:id
 */
async function deleteUser(req, res) {
    try {
        const { id } = req.params;

        // Prevent admin from deleting themselves
        if (parseInt(id) === req.user.id) {
            return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
        }

        const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        res.json({ success: true, message: 'User deleted successfully.' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ success: false, message: 'Error deleting user.' });
    }
}

/**
 * Get all books (for admin management)
 * GET /api/admin/books
 */
async function getAllBooksAdmin(req, res) {
    try {
        const [books] = await db.query(
            `SELECT b.*, u.name AS owner_name, u.email AS owner_email 
             FROM books b JOIN users u ON b.user_id = u.id 
             ORDER BY b.created_at DESC`
        );
        res.json({ success: true, books });
    } catch (error) {
        console.error('Get books admin error:', error);
        res.status(500).json({ success: false, message: 'Error fetching books.' });
    }
}

/**
 * Delete any book (admin power)
 * DELETE /api/admin/books/:id
 */
async function deleteBook(req, res) {
    try {
        const { id } = req.params;
        const [result] = await db.query('DELETE FROM books WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Book not found.' });
        }

        res.json({ success: true, message: 'Book deleted successfully.' });
    } catch (error) {
        console.error('Delete book error:', error);
        res.status(500).json({ success: false, message: 'Error deleting book.' });
    }
}

module.exports = { getDashboardStats, getAllUsers, deleteUser, getAllBooksAdmin, deleteBook };
