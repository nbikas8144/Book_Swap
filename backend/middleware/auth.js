// ============================================
// JWT Authentication Middleware
// Protects routes that require a logged-in user
// Also provides role-based authorization
// ============================================

const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Middleware to verify JWT token from the Authorization header.
 * Attaches decoded user info (id, name, email, role) to req.user
 */
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. No token provided. Please log in.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { id, name, email, role }
        next();
    } catch (error) {
        return res.status(403).json({
            success: false,
            message: 'Invalid or expired token. Please log in again.'
        });
    }
}

/**
 * Middleware factory to restrict access by role.
 * Usage: authorizeRole('admin', 'seller') — allows only admin and seller
 * Must be used AFTER authenticateToken middleware.
 */
function authorizeRole(...allowedRoles) {
    return (req, res, next) => {
        // req.user is set by authenticateToken
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. This action requires one of these roles: ${allowedRoles.join(', ')}.`
            });
        }
        next();
    };
}

module.exports = { authenticateToken, authorizeRole };
