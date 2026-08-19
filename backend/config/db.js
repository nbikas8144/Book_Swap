// ============================================
// MySQL Database Connection Configuration
// Uses mysql2 with promise-based API
// ============================================

const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a connection pool for better performance
// A pool manages multiple connections and reuses them
const pool = mysql.createPool({
    host: process.env.DB_HOST,       // Database host (localhost)
    user: process.env.DB_USER,       // Database username (root)
    password: process.env.DB_PASSWORD, // Database password
    database: process.env.DB_NAME,   // Database name (book_exchange_db)
    waitForConnections: true,        // Wait if all connections are busy
    connectionLimit: 10,             // Maximum number of connections in pool
    queueLimit: 0                    // Unlimited queue (0 = no limit)
});

// Test the database connection on startup
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ MySQL Database connected successfully!');
        connection.release(); // Release connection back to pool
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        process.exit(1); // Stop the server if DB connection fails
    }
}

testConnection();

module.exports = pool;
