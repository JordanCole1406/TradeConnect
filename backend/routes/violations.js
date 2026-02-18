const express = require('express');
const Violation = require('../models/Violation');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminOnly');

const router = express.Router();

// ─── GET /api/violations/user/:userId ─────────────────────────────────────
// Admin: paginated violation history for a specific user
router.get('/user/:userId', protect, adminOnly, async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [violations, total] = await Promise.all([
            Violation.find({ userId: req.params.userId })
                .populate('relatedJobId', 'title category')
                .populate('reviewedBy', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Violation.countDocuments({ userId: req.params.userId })
        ]);

        res.json({
            violations,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit))
        });
    } catch (err) {
        console.error('[Violations] User history error:', err.message);
        res.status(500).json({ message: 'Failed to load violation history' });
    }
});

// ─── POST /api/violations/report ──────────────────────────────────────────
// Admin: manually log a violation against a user
router.post('/report', protect, adminOnly, async (req, res) => {
    try {
        const { userId, violationType, severity, description, relatedMessageId, relatedJobId } = req.body;

        if (!userId) return res.status(400).json({ message: 'userId is required' });
        if (!['off_platform_payment', 'contact_sharing', 'suspicious_message', 'terms_violation', 'repeated_flagging', 'other'].includes(violationType)) {
            return res.status(400).json({ message: 'Invalid violation type' });
        }
        if (!['low', 'medium', 'high', 'critical'].includes(severity)) {
            return res.status(400).json({ message: 'Invalid severity level' });
        }

        const violation = await Violation.create({
            userId,
            violationType,
            severity,
            description: description || '',
            relatedMessageId: relatedMessageId || null,
            relatedJobId: relatedJobId || null,
            adminId: req.user._id
        });

        res.status(201).json({ violation });
    } catch (err) {
        console.error('[Violations] Report error:', err.message);
        res.status(500).json({ message: 'Failed to log violation' });
    }
});

// ─── POST /api/violations/appeal ──────────────────────────────────────────
// User: appeal one of their own violations
router.post('/appeal', protect, async (req, res) => {
    try {
        const { violationId, appealText } = req.body;

        if (!violationId) return res.status(400).json({ message: 'violationId is required' });
        if (!appealText || !appealText.trim()) {
            return res.status(400).json({ message: 'Appeal text is required' });
        }
        if (appealText.length > 1000) {
            return res.status(400).json({ message: 'Appeal cannot exceed 1000 characters' });
        }

        const violation = await Violation.findOne({ _id: violationId, userId: req.user._id });
        if (!violation) return res.status(404).json({ message: 'Violation not found' });
        if (violation.appealStatus === 'pending') {
            return res.status(400).json({ message: 'An appeal is already pending review' });
        }
        if (violation.appealStatus === 'approved') {
            return res.status(400).json({ message: 'This violation has already been resolved' });
        }

        violation.appealText = appealText.trim();
        violation.appealSubmittedAt = new Date();
        violation.appealStatus = 'pending';
        await violation.save();

        res.json({ message: 'Appeal submitted. Our team will review within 2-3 business days.' });
    } catch (err) {
        console.error('[Violations] Appeal error:', err.message);
        res.status(500).json({ message: 'Failed to submit appeal' });
    }
});

// ─── PUT /api/violations/:id/review ───────────────────────────────────────
// Admin: approve or reject a violation appeal
router.put('/:id/review', protect, adminOnly, async (req, res) => {
    try {
        const { action, resolutionNotes } = req.body;
        if (!['approve', 'reject'].includes(action)) {
            return res.status(400).json({ message: 'Action must be approve or reject' });
        }

        const violation = await Violation.findById(req.params.id);
        if (!violation) return res.status(404).json({ message: 'Violation not found' });

        violation.appealStatus = action === 'approve' ? 'approved' : 'rejected';
        violation.adminNotes = resolutionNotes || '';
        violation.reviewedBy = req.user._id;
        violation.reviewedAt = new Date();
        if (action === 'approve') {
            violation.resolved = true;
            violation.resolutionNotes = resolutionNotes || 'Appeal approved by admin';
        }
        await violation.save();

        res.json({ message: `Appeal ${action === 'approve' ? 'approved' : 'rejected'} successfully` });
    } catch (err) {
        console.error('[Violations] Review error:', err.message);
        res.status(500).json({ message: 'Failed to review appeal' });
    }
});

module.exports = router;
