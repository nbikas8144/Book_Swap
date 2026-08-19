// ============================================
// Auth Controller
// Handles user registration and login
// Supports roles: admin, seller, buyer
// ============================================

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
require('dotenv').config();

/**
 * Register a new user
 * POST /api/auth/register
 * Body: { name, email, password, role }
 * role can be 'seller' or 'buyer' (admin cannot self-register)
 */
async function register(req, res) {
    try {
        const { name, email, password, role } = req.body;

        // --- Validation ---
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email, and password.'
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address.'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long.'
            });
        }

        // Validate role — only 'seller' and 'buyer' allowed for self-registration
        const validRoles = ['seller', 'buyer'];
        const userRole = validRoles.includes(role) ? role : 'buyer';

        // --- Check if user already exists ---
        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.'
            });
        }

        // --- Hash the password ---
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // --- Insert new user into database ---
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, userRole]
        );

        // --- Generate JWT token (includes role) ---
        const token = jwt.sign(
            { id: result.insertId, name, email, role: userRole },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'Registration successful!',
            token,
            user: { id: result.insertId, name, email, role: userRole }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration. Please try again.'
        });
    }
}

/**
 * Login an existing user
 * POST /api/auth/login
 * Body: { email, password, role }
 * The role must match the user's actual role in the database
 */
async function login(req, res) {
    try {
        const { email, password, role } = req.body;

        // --- Validation ---
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password.'
            });
        }

        if (!role || !['admin', 'seller', 'buyer'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Please select a valid role (admin, seller, or buyer).'
            });
        }

        // --- Find user by email ---
        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const user = users[0];

        // --- Check if role matches ---
        if (user.role !== role) {
            return res.status(403).json({
                success: false,
                message: `This account is not registered as a ${role}. Your account role is "${user.role}".`
            });
        }

        // --- Verify password ---
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        // --- Generate JWT token (includes role) ---
        const token = jwt.sign(
            { id: user.id, name: user.name, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            message: 'Login successful!',
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login. Please try again.'
        });
    }
}

module.exports = { register, login };
