const express = require('express');
const EmergencyEvent = require('../models/EmergencyEvent');
const Job = require('../models/Job');
const Quote = require('../models/Quote');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Helper: look up job title and other party name for context
async function getJobDetails(jobId, userId, userType) {
    const details = { title: '', otherPartyName: '' };
    if (!jobId) return details;

    try {
        const job = await Job.findById(jobId);
        if (!job) return details;
        details.title = job.title || '';

        if (userType === 'customer') {
            const quote = await Quote.findOne({ jobId, status: 'Accepted' })
                .populate('providerId', 'name');
            if (quote && quote.providerId) {
                details.otherPartyName = quote.providerId.name || '';
            }
        } else {
            const customer = await User.findById(job.customerId).select('name');
            if (customer) details.otherPartyName = customer.name || '';
        }
    } catch (e) {
        // Non-critical — return partial details
    }
    return details;
}

// POST /api/emergency/trigger — Log that user initiated emergency call (tel:10111 clicked)
router.post('/trigger', protect, async (req, res) => {
    try {
        const { jobId, location } = req.body;

        const jobDetails = await getJobDetails(jobId, req.user._id, req.user.userType);

        const event = await EmergencyEvent.create({
            jobId: jobId || null,
            reporterId: req.user._id,
            reporterRole: req.user.userType,
            eventType: 'emergency_call',
            location: location && typeof location.lat === 'number' ? location : {},
            jobDetails,
            status: 'open'
        });

        res.json({ message: 'Emergency event logged', eventId: event._id });
    } catch (err) {
        console.error('[Emergency] Trigger error:', err.message);
        res.status(500).json({ message: 'Failed to log emergency event' });
    }
});

// POST /api/emergency/report — Safety issue report
router.post('/report', protect, async (req, res) => {
    try {
        const { jobId, issueType, description, location } = req.body;

        const VALID_ISSUE_TYPES = ['Harassment', 'Unsafe Location', 'Threatening Behavior', 'Other'];
        if (!issueType || !VALID_ISSUE_TYPES.includes(issueType)) {
            return res.status(400).json({ message: 'Valid issue type is required' });
        }

        if (!description || !description.trim()) {
            return res.status(400).json({ message: 'Description is required' });
        }

        if (description.trim().length > 2000) {
            return res.status(400).json({ message: 'Description cannot exceed 2000 characters' });
        }

        const jobDetails = await getJobDetails(jobId, req.user._id, req.user.userType);

        const event = await EmergencyEvent.create({
            jobId: jobId || null,
            reporterId: req.user._id,
            reporterRole: req.user.userType,
            eventType: 'safety_report',
            issueType,
            description: description.trim(),
            location: location && typeof location.lat === 'number' ? location : {},
            jobDetails,
            status: 'open'
        });

        res.json({
            message: 'Safety report submitted. Our team will review within 2 hours.',
            eventId: event._id
        });
    } catch (err) {
        console.error('[Emergency] Report error:', err.message);
        res.status(500).json({ message: 'Failed to submit safety report' });
    }
});

// POST /api/emergency/cancel-job — Safety cancellation: job cancelled, escrow held, admin flagged
router.post('/cancel-job', protect, async (req, res) => {
    try {
        const { jobId, reason, location } = req.body;

        if (!jobId) {
            return res.status(400).json({ message: 'jobId is required' });
        }

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Authorization: customer or assigned provider
        if (req.user.userType === 'customer') {
            if (job.customerId.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: 'Access denied' });
            }
        } else {
            const quote = await Quote.findOne({ jobId, providerId: req.user._id, status: 'Accepted' });
            if (!quote) {
                return res.status(403).json({ message: 'Access denied' });
            }
        }

        const CANCELLABLE_STATUSES = ['In Progress', 'Provider On Site', 'Paid - Awaiting Start'];
        if (!CANCELLABLE_STATUSES.includes(job.status)) {
            return res.status(400).json({ message: 'Job cannot be safety-cancelled in its current state' });
        }

        job.status = 'Cancelled';
        await job.save();

        // Log emergency event — escrow is intentionally left held for admin review
        const jobDetails = { title: job.title, otherPartyName: '' };
        await EmergencyEvent.create({
            jobId,
            reporterId: req.user._id,
            reporterRole: req.user.userType,
            eventType: 'job_cancelled',
            description: reason ? String(reason).trim().slice(0, 2000) : 'Safety cancellation via panic button',
            location: location && typeof location.lat === 'number' ? location : {},
            jobDetails,
            status: 'open'
        });

        res.json({
            message: 'Job cancelled for safety reasons. Escrow funds are held pending admin review.',
            jobStatus: 'Cancelled'
        });
    } catch (err) {
        console.error('[Emergency] Cancel job error:', err.message);
        res.status(500).json({ message: 'Failed to cancel job' });
    }
});

module.exports = router;
