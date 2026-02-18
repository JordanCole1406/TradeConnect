const express = require('express');
const User = require('../models/User');
const TermsAcceptance = require('../models/TermsAcceptance');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Bump this string whenever T&C content changes — forces all users to re-accept
const CURRENT_TERMS_VERSION = '2.0';

// ─── GET /api/terms/status ─────────────────────────────────────────────────
router.get('/status', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('termsAcceptedVersion');
        const accepted = user && user.termsAcceptedVersion === CURRENT_TERMS_VERSION;
        res.json({
            accepted,
            currentVersion: CURRENT_TERMS_VERSION,
            userVersion: user ? user.termsAcceptedVersion : ''
        });
    } catch (err) {
        console.error('[Terms] Status error:', err.message);
        res.status(500).json({ message: 'Failed to check terms status' });
    }
});

// ─── PUT /api/terms/accept ─────────────────────────────────────────────────
router.put('/accept', protect, async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, {
            termsAcceptedVersion: CURRENT_TERMS_VERSION
        });

        await TermsAcceptance.create({
            userId: req.user._id,
            termsVersion: CURRENT_TERMS_VERSION,
            ipAddress: req.ip || req.connection.remoteAddress || '',
            userAgent: req.headers['user-agent'] || ''
        });

        res.json({ accepted: true, version: CURRENT_TERMS_VERSION });
    } catch (err) {
        console.error('[Terms] Accept error:', err.message);
        res.status(500).json({ message: 'Failed to accept terms' });
    }
});

module.exports = { router, CURRENT_TERMS_VERSION };
