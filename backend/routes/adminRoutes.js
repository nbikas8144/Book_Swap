// ============================================
// Admin Routes
// All routes require admin role
// ============================================

const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const {
    getDashboardStats,
    getAllUsers,
    deleteUser,
    getAllBooksAdmin,
    deleteBook
} = require('../controllers/adminController');

// All admin routes require auth + admin role
router.use(authenticateToken, authorizeRole('admin'));

// GET /api/admin/stats — Dashboard statistics
router.get('/stats', getDashboardStats);

// GET /api/admin/users — List all users
router.get('/users', getAllUsers);

// DELETE /api/admin/users/:id — Delete a user
router.delete('/users/:id', deleteUser);

// GET /api/admin/books — List all books
router.get('/books', getAllBooksAdmin);

// DELETE /api/admin/books/:id — Delete a book
router.delete('/books/:id', deleteBook);

module.exports = router;
