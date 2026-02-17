const express = require('express');
const VerificationRequest = require('../models/VerificationRequest');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminOnly');

const router = express.Router();

// All routes require auth + admin role
router.use(protect, adminOnly);

// GET /api/admin/verifications
router.get('/verifications', async (req, res) => {
    try {
        const { status } = req.query;
        const filter = {};
        if (status && status !== 'all') {
            filter.status = status;
        }

        const verifications = await VerificationRequest.find(filter)
            .select('-idFrontData -idBackData -selfieData -proofOfAddressData')
            .populate('providerId', 'email name')
            .sort({ submittedAt: -1 });

        res.json({ verifications });
    } catch (err) {
        console.error('[Admin] List verifications error:', err.message);
        res.status(500).json({ message: 'Failed to load verifications' });
    }
});

// GET /api/admin/verification/:id
router.get('/verification/:id', async (req, res) => {
    try {
        const verification = await VerificationRequest.findById(req.params.id)
            .populate('providerId', 'email name');

        if (!verification) {
            return res.status(404).json({ message: 'Verification request not found' });
        }

        res.json({ verification });
    } catch (err) {
        console.error('[Admin] Get verification error:', err.message);
        res.status(500).json({ message: 'Failed to load verification' });
    }
});

// PUT /api/admin/verification/:id/approve
router.put('/verification/:id/approve', async (req, res) => {
    try {
        const verification = await VerificationRequest.findById(req.params.id);

        if (!verification) {
            return res.status(404).json({ message: 'Verification request not found' });
        }

        verification.status = 'Verified';
        verification.reviewedAt = new Date();
        verification.reviewedBy = req.user._id;
        verification.rejectionReason = '';
        await verification.save();

        // TODO: Send email notification to provider
        console.log(`[Admin] Verification approved for provider ${verification.providerId}`);

        res.json({
            message: 'Verification approved successfully',
            verification: {
                _id: verification._id,
                status: verification.status,
                reviewedAt: verification.reviewedAt
            }
        });
    } catch (err) {
        console.error('[Admin] Approve error:', err.message);
        res.status(500).json({ message: 'Failed to approve verification' });
    }
});

// PUT /api/admin/verification/:id/reject
router.put('/verification/:id/reject', async (req, res) => {
    try {
        const { rejectionReason } = req.body;

        if (!rejectionReason || !rejectionReason.trim()) {
            return res.status(400).json({ message: 'Rejection reason is required' });
        }

        const verification = await VerificationRequest.findById(req.params.id);

        if (!verification) {
            return res.status(404).json({ message: 'Verification request not found' });
        }

        verification.status = 'Rejected';
        verification.rejectionReason = rejectionReason.trim();
        verification.reviewedAt = new Date();
        verification.reviewedBy = req.user._id;
        await verification.save();

        // TODO: Send email notification to provider with rejection reason
        console.log(`[Admin] Verification rejected for provider ${verification.providerId}: ${rejectionReason}`);

        res.json({
            message: 'Verification rejected',
            verification: {
                _id: verification._id,
                status: verification.status,
                rejectionReason: verification.rejectionReason,
                reviewedAt: verification.reviewedAt
            }
        });
    } catch (err) {
        console.error('[Admin] Reject error:', err.message);
        res.status(500).json({ message: 'Failed to reject verification' });
    }
});

module.exports = router;
