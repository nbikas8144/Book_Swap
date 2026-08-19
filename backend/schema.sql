-- ============================================
-- Book Selling & Exchange Platform
-- MySQL Database Schema
-- ============================================

-- Create the database
CREATE DATABASE IF NOT EXISTS book_exchange_db;
USE book_exchange_db;

-- ============================================
-- Users Table
-- Stores registered user information
-- role: 'admin', 'seller', or 'buyer'
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,           -- bcrypt hashed password
    role ENUM('admin', 'seller', 'buyer') DEFAULT 'buyer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Books Table
-- Stores books listed for sale or exchange
-- Only sellers and admins can add books
-- ============================================
CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,                     -- who listed the book
    title VARCHAR(200) NOT NULL,
    author VARCHAR(150) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    type ENUM('sell', 'exchange') NOT NULL,   -- sell or exchange
    status ENUM('available', 'sold', 'exchanged') DEFAULT 'available',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- Exchange Requests Table
-- Tracks exchange requests between users
-- ============================================
CREATE TABLE IF NOT EXISTS exchange_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,                     -- which book is being requested
    requester_id INT NOT NULL,                -- who is requesting the exchange
    owner_id INT NOT NULL,                    -- who owns the book
    message TEXT,                             -- optional message from requester
    status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- Default Admin Account
-- Email: admin@bookswap.com
-- Password: admin123  (bcrypt hashed)
-- ============================================
-- INSERT INTO users (name, email, password, role) VALUES
-- ('Admin', 'admin@bookswap.com', '<bcrypt_hash>', 'admin');
