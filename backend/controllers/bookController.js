// ============================================
// Book Controller
// Handles all book-related operations
// ============================================

const db = require('../config/db');

/**
 * Get all available books (with optional search & filter)
 * GET /api/books?search=keyword&type=sell|exchange
 */
async function getAllBooks(req, res) {
    try {
        const { search, type } = req.query;

        // Build the SQL query dynamically based on filters
        let query = `
            SELECT b.*, u.name AS owner_name 
            FROM books b 
            JOIN users u ON b.user_id = u.id 
            WHERE b.status = 'available'
        `;
        const params = [];

        // Add search filter (search in title or author)
        if (search) {
            query += ' AND (b.title LIKE ? OR b.author LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        // Add type filter (sell or exchange)
        if (type && (type === 'sell' || type === 'exchange')) {
            query += ' AND b.type = ?';
            params.push(type);
        }

        // Order by newest first
        query += ' ORDER BY b.created_at DESC';

        const [books] = await db.query(query, params);

        res.json({
            success: true,
            count: books.length,
            books
        });

    } catch (error) {
        console.error('Get books error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching books.'
        });
    }
}

/**
 * Get a single book by ID
 * GET /api/books/:id
 */
async function getBookById(req, res) {
    try {
        const { id } = req.params;

        const [books] = await db.query(
            `SELECT b.*, u.name AS owner_name, u.email AS owner_email 
             FROM books b 
             JOIN users u ON b.user_id = u.id 
             WHERE b.id = ?`,
            [id]
        );

        if (books.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Book not found.'
            });
        }

        res.json({
            success: true,
            book: books[0]
        });

    } catch (error) {
        console.error('Get book error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching book details.'
        });
    }
}

/**
 * Add a new book (requires authentication)
 * POST /api/books
 * Body: { title, author, price, type, description }
 */
async function addBook(req, res) {
    try {
        const { title, author, price, type, description } = req.body;
        const userId = req.user.id; // From JWT middleware

        // --- Validation ---
        if (!title || !author || !price || !type) {
            return res.status(400).json({
                success: false,
                message: 'Please provide title, author, price, and type.'
            });
        }

        // Validate type
        if (!['sell', 'exchange'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Type must be either "sell" or "exchange".'
            });
        }

        // Validate price
        if (isNaN(price) || Number(price) < 0) {
            return res.status(400).json({
                success: false,
                message: 'Price must be a valid positive number.'
            });
        }

        // --- Insert book into database ---
        const [result] = await db.query(
            `INSERT INTO books (user_id, title, author, price, type, description) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, title, author, price, type, description || null]
        );

        res.status(201).json({
            success: true,
            message: 'Book added successfully!',
            bookId: result.insertId
        });

    } catch (error) {
        console.error('Add book error:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding book.'
        });
    }
}

/**
 * Get books listed by the current user
 * GET /api/books/my-books
 */
async function getMyBooks(req, res) {
    try {
        const userId = req.user.id;

        const [books] = await db.query(
            `SELECT * FROM books WHERE user_id = ? ORDER BY created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            count: books.length,
            books
        });

    } catch (error) {
        console.error('Get my books error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching your books.'
        });
    }
}

/**
 * Update a book's status (mark as sold or exchanged)
 * PATCH /api/books/:id/status
 * Body: { status: 'sold' | 'exchanged' }
 */
async function updateBookStatus(req, res) {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = req.user.id;

        // Validate status
        if (!['sold', 'exchanged', 'available'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be "available", "sold", or "exchanged".'
            });
        }

        // Check if the book belongs to the current user
        const [books] = await db.query(
            'SELECT * FROM books WHERE id = ? AND user_id = ?',
            [id, userId]
        );

        if (books.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Book not found or you do not own this book.'
            });
        }

        // Update the status
        await db.query(
            'UPDATE books SET status = ? WHERE id = ?',
            [status, id]
        );

        res.json({
            success: true,
            message: `Book marked as ${status}!`
        });

    } catch (error) {
        console.error('Update book status error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating book status.'
        });
    }
}

module.exports = { getAllBooks, getBookById, addBook, getMyBooks, updateBookStatus };
