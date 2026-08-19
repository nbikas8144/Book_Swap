// ============================================
// Exchange Routes
// Handles exchange request endpoints
// ============================================

const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const {
    sendRequest,
    getIncomingRequests,
    getOutgoingRequests,
    acceptRequest,
    rejectRequest
} = require('../controllers/exchangeController');

// All exchange routes require authentication
// POST /api/exchange — Send an exchange request (any logged-in user)
router.post('/', authenticateToken, sendRequest);

// GET /api/exchange/incoming — Get requests received (sellers & admins)
router.get('/incoming', authenticateToken, authorizeRole('seller', 'admin'), getIncomingRequests);

// GET /api/exchange/outgoing — Get requests sent by user (any logged-in user)
router.get('/outgoing', authenticateToken, getOutgoingRequests);

// PATCH /api/exchange/:id/accept — Accept request (sellers & admins)
router.patch('/:id/accept', authenticateToken, authorizeRole('seller', 'admin'), acceptRequest);

// PATCH /api/exchange/:id/reject — Reject request (sellers & admins)
router.patch('/:id/reject', authenticateToken, authorizeRole('seller', 'admin'), rejectRequest);

module.exports = router;
