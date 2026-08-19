// ============================================
// Exchange Controller
// Handles exchange request operations
// ============================================

const db = require('../config/db');

/**
 * Send an exchange request for a book
 * POST /api/exchange
 * Body: { book_id, message }
 */
async function sendRequest(req, res) {
    try {
        const { book_id, message } = req.body;
        const requesterId = req.user.id;

        // --- Validation ---
        if (!book_id) {
            return res.status(400).json({
                success: false,
                message: 'Please provide the book_id.'
            });
        }

        // Check if the book exists and is available
        const [books] = await db.query(
            'SELECT * FROM books WHERE id = ? AND status = ?',
            [book_id, 'available']
        );

        if (books.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Book not found or is no longer available.'
            });
        }

        const book = books[0];

        // Can't request your own book
        if (book.user_id === requesterId) {
            return res.status(400).json({
                success: false,
                message: 'You cannot send an exchange request for your own book.'
            });
        }

        // Check if user already sent a request for this book
        const [existingRequests] = await db.query(
            `SELECT * FROM exchange_requests 
             WHERE book_id = ? AND requester_id = ? AND status = 'pending'`,
            [book_id, requesterId]
        );

        if (existingRequests.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'You have already sent a request for this book.'
            });
        }

        // --- Create the exchange request ---
        const [result] = await db.query(
            `INSERT INTO exchange_requests (book_id, requester_id, owner_id, message) 
             VALUES (?, ?, ?, ?)`,
            [book_id, requesterId, book.user_id, message || null]
        );

        res.status(201).json({
            success: true,
            message: 'Exchange request sent successfully!',
            requestId: result.insertId
        });

    } catch (error) {
        console.error('Send request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending exchange request.'
        });
    }
}

/**
 * Get all incoming exchange requests (requests for your books)
 * GET /api/exchange/incoming
 */
async function getIncomingRequests(req, res) {
    try {
        const userId = req.user.id;

        const [requests] = await db.query(
            `SELECT er.*, 
                    b.title AS book_title, b.author AS book_author, b.type AS book_type,
                    u.name AS requester_name, u.email AS requester_email
             FROM exchange_requests er
             JOIN books b ON er.book_id = b.id
             JOIN users u ON er.requester_id = u.id
             WHERE er.owner_id = ?
             ORDER BY er.created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error('Get incoming requests error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching incoming requests.'
        });
    }
}

/**
 * Get all outgoing exchange requests (requests you've sent)
 * GET /api/exchange/outgoing
 */
async function getOutgoingRequests(req, res) {
    try {
        const userId = req.user.id;

        const [requests] = await db.query(
            `SELECT er.*, 
                    b.title AS book_title, b.author AS book_author, b.type AS book_type,
                    u.name AS owner_name, u.email AS owner_email
             FROM exchange_requests er
             JOIN books b ON er.book_id = b.id
             JOIN users u ON er.owner_id = u.id
             WHERE er.requester_id = ?
             ORDER BY er.created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error('Get outgoing requests error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching outgoing requests.'
        });
    }
}

/**
 * Accept an exchange request
 * PATCH /api/exchange/:id/accept
 */
async function acceptRequest(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Find the request and verify ownership
        const [requests] = await db.query(
            'SELECT * FROM exchange_requests WHERE id = ? AND owner_id = ?',
            [id, userId]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Request not found or you are not the book owner.'
            });
        }

        const request = requests[0];

        if (request.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `This request has already been ${request.status}.`
            });
        }

        // Accept the request
        await db.query(
            "UPDATE exchange_requests SET status = 'accepted' WHERE id = ?",
            [id]
        );

        // Mark the book as exchanged
        await db.query(
            "UPDATE books SET status = 'exchanged' WHERE id = ?",
            [request.book_id]
        );

        // Reject all other pending requests for this book
        await db.query(
            "UPDATE exchange_requests SET status = 'rejected' WHERE book_id = ? AND id != ? AND status = 'pending'",
            [request.book_id, id]
        );

        res.json({
            success: true,
            message: 'Exchange request accepted! The book has been marked as exchanged.'
        });

    } catch (error) {
        console.error('Accept request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error accepting request.'
        });
    }
}

/**
 * Reject an exchange request
 * PATCH /api/exchange/:id/reject
 */
async function rejectRequest(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Find the request and verify ownership
        const [requests] = await db.query(
            'SELECT * FROM exchange_requests WHERE id = ? AND owner_id = ?',
            [id, userId]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Request not found or you are not the book owner.'
            });
        }

        if (requests[0].status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `This request has already been ${requests[0].status}.`
            });
        }

        // Reject the request
        await db.query(
            "UPDATE exchange_requests SET status = 'rejected' WHERE id = ?",
            [id]
        );

        res.json({
            success: true,
            message: 'Exchange request rejected.'
        });

    } catch (error) {
        console.error('Reject request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error rejecting request.'
        });
    }
}

module.exports = { sendRequest, getIncomingRequests, getOutgoingRequests, acceptRequest, rejectRequest };
