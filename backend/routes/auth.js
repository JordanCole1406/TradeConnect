const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const TermsAcceptance = require('../models/TermsAcceptance');
const { protect } = require('../middleware/auth');
const { CURRENT_TERMS_VERSION } = require('./terms');

const router = express.Router();

// Generate JWT token
function generateToken(user) {
    return jwt.sign(
        { id: user._id, email: user.email, userType: user.userType },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
}

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
    try {
        const { email, password, confirmPassword, userType } = req.body;

        // Validate required fields
        if (!email || !password || !confirmPassword || !userType) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Validate email format
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: 'Invalid email format', field: 'email' });
        }

        // Validate password strength
        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters with 1 uppercase letter and 1 number',
                field: 'password'
            });
        }

        // Validate passwords match
        if (password !== confirmPassword) {
            return res.status(400).json({ message: 'Passwords do not match', field: 'confirmPassword' });
        }

        // Validate user type
        if (!['customer', 'provider'].includes(userType)) {
            return res.status(400).json({ message: 'User type must be customer or provider', field: 'userType' });
        }

        // Terms acceptance is required
        const { termsAccepted } = req.body;
        if (termsAccepted !== true) {
            return res.status(400).json({ message: 'You must accept the Terms & Conditions to create an account', field: 'termsAccepted' });
        }

        // Check for existing user
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({ message: 'An account with this email already exists', field: 'email' });
        }

        // Create user with terms version already accepted
        const user = await User.create({ email, password, userType, termsAcceptedVersion: CURRENT_TERMS_VERSION });

        // Record terms acceptance for audit trail
        await TermsAcceptance.create({
            userId: user._id,
            termsVersion: CURRENT_TERMS_VERSION,
            ipAddress: req.ip || req.connection.remoteAddress || '',
            userAgent: req.headers['user-agent'] || ''
        });

        // Generate token and respond
        const token = generateToken(user);
        res.status(201).json({
            token,
            user: {
                id: user._id,
                email: user.email,
                userType: user.userType,
                name: user.name,
                termsAcceptedVersion: user.termsAcceptedVersion,
                isSuspended: user.isSuspended,
                isRestricted: user.isRestricted
            }
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'An account with this email already exists', field: 'email' });
        }
        console.error('[Auth] Signup error:', err.message);
        res.status(500).json({ message: 'Server error during signup' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Find user and include password field
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check password
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Generate token and respond
        const token = generateToken(user);
        res.json({
            token,
            user: {
                id: user._id,
                email: user.email,
                userType: user.userType,
                name: user.name,
                termsAcceptedVersion: user.termsAcceptedVersion,
                isSuspended: user.isSuspended,
                isRestricted: user.isRestricted
            }
        });
    } catch (err) {
        console.error('[Auth] Login error:', err.message);
        res.status(500).json({ message: 'Server error during login' });
    }
});

// GET /api/auth/me (protected)
router.get('/me', protect, async (req, res) => {
    res.json({
        user: {
            id: req.user._id,
            email: req.user.email,
            userType: req.user.userType,
            name: req.user.name,
            termsAcceptedVersion: req.user.termsAcceptedVersion,
            isSuspended: req.user.isSuspended,
            isRestricted: req.user.isRestricted
        }
    });
});

module.exports = router;
