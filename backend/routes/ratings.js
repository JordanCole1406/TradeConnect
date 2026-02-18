const express = require('express');
const RatingAlert = require('../models/RatingAlert');
const { protect } = require('../middleware/auth');
const { providerOnly } = require('../middleware/providerOnly');

const router = express.Router();

// ─── GET /api/ratings/status ──────────────────────────────────────────────────
router.get('/status', protect, providerOnly, async (req, res) => {
    try {
        const alert = await RatingAlert.findOne({ providerId: req.user._id });
        if (!alert) {
            return res.json({
                thresholdStatus: 'good',
                currentRating: 0,
                reviewCount: 0,
                gracePeriodEndsAt: null,
                isProbation: false,
                probationEndsAt: null,
                appealStatus: 'none'
            });
        }
        res.json({
            thresholdStatus: alert.thresholdStatus,
            currentRating: alert.currentRating,
            reviewCount: alert.reviewCount,
            gracePeriodEndsAt: alert.gracePeriodEndsAt,
            warningIssuedAt: alert.warningIssuedAt,
            suspendedAt: alert.suspendedAt,
            isProbation: alert.isProbation,
            probationEndsAt: alert.probationEndsAt,
            appealStatus: alert.appealStatus,
            appealSubmittedAt: alert.appealSubmittedAt
        });
    } catch (err) {
        console.error('[Ratings] Status error:', err.message);
        res.status(500).json({ message: 'Failed to load rating status' });
    }
});

// ─── POST /api/ratings/appeal ─────────────────────────────────────────────────
router.post('/appeal', protect, providerOnly, async (req, res) => {
    try {
        const alert = await RatingAlert.findOne({ providerId: req.user._id });

        if (!alert || alert.thresholdStatus === 'good') {
            return res.status(400).json({ message: 'No active warning or suspension to appeal' });
        }

        if (alert.appealStatus === 'pending') {
            return res.status(400).json({ message: 'An appeal is already pending review' });
        }

        if (alert.appealStatus === 'approved') {
            return res.status(400).json({ message: 'Your appeal has already been approved' });
        }

        const { appealText } = req.body;
        if (!appealText || !appealText.trim()) {
            return res.status(400).json({ message: 'Appeal explanation is required' });
        }
        if (appealText.trim().length > 1000) {
            return res.status(400).json({ message: 'Appeal cannot exceed 1000 characters' });
        }

        alert.appealText = appealText.trim();
        alert.appealSubmittedAt = new Date();
        alert.appealStatus = 'pending';
        await alert.save();

        res.json({ message: 'Appeal submitted. Our team will review within 2-3 business days.' });
    } catch (err) {
        console.error('[Ratings] Appeal error:', err.message);
        res.status(500).json({ message: 'Failed to submit appeal' });
    }
});

module.exports = router;
