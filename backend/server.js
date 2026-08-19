// ============================================
// Server Entry Point
// Book Selling & Exchange Platform Backend
// ============================================

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import route files
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const exchangeRoutes = require('./routes/exchangeRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Initialize Express app
const app = express();

// ============================================
// Middleware
// ============================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the frontend files as static assets
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ============================================
// API Routes
// ============================================
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/exchange', exchangeRoutes);
app.use('/api/admin', adminRoutes);

// ============================================
// Health Check
// ============================================
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Book Exchange API is running!', timestamp: new Date().toISOString() });
});

// 404 Handler for unknown API routes
app.use('/api/*', (req, res) => {
    res.status(404).json({ success: false, message: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.stack);
    res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
});

// ============================================
// Start the Server
// ============================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`
    📚 Book Exchange Platform Server
    ================================
    🚀 Server running on: http://localhost:${PORT}
    📡 API Base URL:       http://localhost:${PORT}/api
    🌐 Frontend:           http://localhost:${PORT}
    ================================
    `);
});
