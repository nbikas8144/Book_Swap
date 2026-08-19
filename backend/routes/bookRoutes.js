// ============================================
// Book Routes
// Handles all book-related endpoints
// ============================================

const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const {
    getAllBooks,
    getBookById,
    addBook,
    getMyBooks,
    updateBookStatus
} = require('../controllers/bookController');

// GET /api/books/my-books — Get current user's books (sellers & admins only)
router.get('/my-books', authenticateToken, authorizeRole('seller', 'admin'), getMyBooks);

// GET /api/books — Get all available books (public)
router.get('/', getAllBooks);

// GET /api/books/:id — Get a single book by ID (public)
router.get('/:id', getBookById);

// POST /api/books — Add a new book (sellers & admins only)
router.post('/', authenticateToken, authorizeRole('seller', 'admin'), addBook);

// PATCH /api/books/:id/status — Update book status (sellers & admins only)
router.patch('/:id/status', authenticateToken, authorizeRole('seller', 'admin'), updateBookStatus);

module.exports = router;
