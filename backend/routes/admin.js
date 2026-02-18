const express = require('express');
const VerificationRequest = require('../models/VerificationRequest');
const Payment = require('../models/Payment');
const Job = require('../models/Job');
const User = require('../models/User');
const Payout = require('../models/Payout');
const Message = require('../models/Message');
const EmergencyEvent = require('../models/EmergencyEvent');
const Review = require('../models/Review');
const RatingAlert = require('../models/RatingAlert');
const BackgroundCheck = require('../models/BackgroundCheck');
const ProviderProfile = require('../models/ProviderProfile');
const Violation = require('../models/Violation');
const TermsAcceptance = require('../models/TermsAcceptance');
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

// ==========================================
// DISPUTE MANAGEMENT
// ==========================================

// GET /api/admin/disputes
router.get('/disputes', async (req, res) => {
    try {
        const { status } = req.query;
        const filter = {};
        if (status === 'open') {
            filter.disputeStatus = 'open';
        } else if (status === 'resolved') {
            filter.disputeStatus = 'resolved';
        } else {
            filter.disputeStatus = { $in: ['open', 'resolved'] };
        }

        const payments = await Payment.find(filter)
            .sort({ updatedAt: -1 });

        // Get job, customer, provider details
        const jobIds = payments.map(p => p.jobId);
        const customerIds = payments.map(p => p.customerId);
        const providerIds = payments.map(p => p.providerId);

        const jobs = await Job.find({ _id: { $in: jobIds } }).select('title category status location');
        const customers = await User.find({ _id: { $in: customerIds } }).select('name email');
        const providers = await User.find({ _id: { $in: providerIds } }).select('name email');

        const jobMap = {};
        jobs.forEach(j => { jobMap[j._id.toString()] = j; });
        const customerMap = {};
        customers.forEach(c => { customerMap[c._id.toString()] = c; });
        const providerMap = {};
        providers.forEach(p => { providerMap[p._id.toString()] = p; });

        res.json({
            disputes: payments.map(p => {
                const job = jobMap[p.jobId.toString()];
                const customer = customerMap[p.customerId.toString()];
                const provider = providerMap[p.providerId.toString()];
                return {
                    _id: p._id,
                    jobId: p.jobId,
                    jobTitle: job ? job.title : 'Unknown',
                    jobCategory: job ? job.category : '',
                    jobStatus: job ? job.status : '',
                    customerName: customer ? customer.name : 'Unknown',
                    customerEmail: customer ? customer.email : '',
                    providerName: provider ? provider.name : 'Unknown',
                    providerEmail: provider ? provider.email : '',
                    totalAmount: p.totalAmount,
                    providerAmount: p.providerAmount,
                    commissionAmount: p.commissionAmount,
                    escrowStatus: p.escrowStatus,
                    disputeReason: p.disputeReason,
                    disputeStatus: p.disputeStatus,
                    disputeOutcome: p.disputeOutcome,
                    disputeResolution: p.disputeResolution,
                    disputeResolvedAt: p.disputeResolvedAt,
                    createdAt: p.createdAt,
                    updatedAt: p.updatedAt
                };
            })
        });
    } catch (err) {
        console.error('[Admin] Disputes error:', err.message);
        res.status(500).json({ message: 'Failed to load disputes' });
    }
});

// PUT /api/admin/disputes/:paymentId/resolve
router.put('/disputes/:paymentId/resolve', async (req, res) => {
    try {
        const { outcome, resolution } = req.body;

        if (!outcome || !['released_to_provider', 'refunded_to_customer', 'split'].includes(outcome)) {
            return res.status(400).json({ message: 'Valid outcome is required (released_to_provider, refunded_to_customer, split)' });
        }

        if (!resolution || !resolution.trim()) {
            return res.status(400).json({ message: 'Resolution notes are required' });
        }

        const payment = await Payment.findById(req.params.paymentId);
        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        if (payment.disputeStatus !== 'open') {
            return res.status(400).json({ message: 'No open dispute for this payment' });
        }

        payment.disputeStatus = 'resolved';
        payment.disputeResolvedAt = new Date();
        payment.disputeResolution = resolution.trim();
        payment.disputeOutcome = outcome;

        if (outcome === 'released_to_provider' || outcome === 'split') {
            payment.escrowStatus = 'released';
            payment.releasedAt = new Date();
            payment.escrowReleasedAt = new Date();

            await Job.findByIdAndUpdate(payment.jobId, {
                status: 'Completed',
                updatedAt: Date.now()
            });

            // Create payout record
            await Payout.createFromRelease(payment, 'dispute_resolved');
        } else if (outcome === 'refunded_to_customer') {
            payment.escrowStatus = 'refunded';
            payment.status = 'refunded';
            payment.refundedAt = new Date();
            payment.refundedCommission = payment.commissionAmount;
            payment.isCommissionRefunded = true;

            await Job.findByIdAndUpdate(payment.jobId, {
                status: 'Cancelled',
                updatedAt: Date.now()
            });
        }

        await payment.save();

        res.json({
            message: 'Dispute resolved successfully',
            disputeStatus: 'resolved',
            disputeOutcome: outcome,
            escrowStatus: payment.escrowStatus
        });
    } catch (err) {
        console.error('[Admin] Resolve dispute error:', err.message);
        res.status(500).json({ message: 'Failed to resolve dispute' });
    }
});

// ==========================================
// FLAGGED CHAT MESSAGES — ADMIN MONITORING
// ==========================================

// GET /api/admin/chats/flagged — all flagged messages with context
router.get('/chats/flagged', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;

        // Severity filter support
        const msgFilter = { flagged: true };
        if (req.query.severity && ['low', 'medium', 'high', 'critical'].includes(req.query.severity)) {
            msgFilter.severity = req.query.severity;
        }

        const [messages, total] = await Promise.all([
            Message.find(msgFilter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Message.countDocuments(msgFilter)
        ]);

        // Enrich with sender and job info
        const senderIds = messages.map(m => m.senderId).filter(Boolean);
        const jobIds = messages.map(m => m.jobId).filter(Boolean);

        const [senders, jobs] = await Promise.all([
            User.find({ _id: { $in: senderIds } }).select('name email userType isSuspended').lean(),
            Job.find({ _id: { $in: jobIds } }).select('title category status').lean()
        ]);

        const senderMap = {};
        senders.forEach(s => { senderMap[s._id.toString()] = s; });
        const jobMap = {};
        jobs.forEach(j => { jobMap[j._id.toString()] = j; });

        // Compute violation counts per sender per job
        const violationCounts = await Message.aggregate([
            { $match: { flagged: true } },
            { $group: { _id: { sender: '$senderId', job: '$jobId' }, count: { $sum: 1 } } }
        ]);
        const vcMap = {};
        violationCounts.forEach(v => {
            const key = (v._id.sender || '') + '-' + v._id.job;
            vcMap[key] = v.count;
        });

        const enriched = messages.map(m => {
            const sender = m.senderId ? senderMap[m.senderId.toString()] : null;
            const job = m.jobId ? jobMap[m.jobId.toString()] : null;
            const vc = vcMap[(m.senderId || '') + '-' + m.jobId] || 1;

            // Use stored severity if available, fall back to count-based estimate
            const severity = m.severity || (vc >= 4 ? 'high' : vc >= 2 ? 'medium' : 'low');

            return {
                _id: m._id,
                text: m.text,
                messageType: m.messageType,
                flagReasons: m.flagReasons,
                adminAction: m.adminAction,
                adminReviewed: m.adminReviewed,
                autoResponseSent: m.autoResponseSent,
                createdAt: m.createdAt,
                senderName: sender ? (sender.name || sender.email) : 'Unknown',
                senderEmail: sender ? sender.email : '',
                senderType: sender ? sender.userType : '',
                senderSuspended: sender ? sender.isSuspended : false,
                senderRestricted: sender ? (sender.isRestricted || false) : false,
                senderId: m.senderId,
                jobTitle: job ? job.title : 'Unknown',
                jobCategory: job ? job.category : '',
                jobStatus: job ? job.status : '',
                jobId: m.jobId,
                violationCount: vc,
                severity
            };
        });

        res.json({ messages: enriched, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        console.error('[Admin] Flagged chats error:', err.message);
        res.status(500).json({ message: 'Failed to load flagged messages' });
    }
});

// PUT /api/admin/chats/message/:id/review — take action on flagged message
router.put('/chats/message/:id/review', async (req, res) => {
    try {
        const { action } = req.body;
        const VALID_ACTIONS = ['dismissed', 'warned', 'restricted', 'suspended', 'banned'];
        if (!action || !VALID_ACTIONS.includes(action)) {
            return res.status(400).json({ message: 'Valid action required: ' + VALID_ACTIONS.join(', ') });
        }

        const message = await Message.findById(req.params.id);
        if (!message) {
            return res.status(404).json({ message: 'Message not found' });
        }

        message.adminReviewed = true;
        message.adminAction = action;
        await message.save();

        // Apply account action to sender
        if (message.senderId) {
            if (action === 'restricted') {
                await User.findByIdAndUpdate(message.senderId, {
                    isRestricted: true,
                    restrictedAt: new Date(),
                    restrictionReason: 'Manually restricted by admin for policy violation'
                });
            } else if (action === 'suspended' || action === 'banned') {
                await User.findByIdAndUpdate(message.senderId, { isSuspended: true });
            }
        }

        res.json({ message: 'Message reviewed', adminAction: action });
    } catch (err) {
        console.error('[Admin] Review message error:', err.message);
        res.status(500).json({ message: 'Failed to review message' });
    }
});

// ==========================================
// EMERGENCY EVENTS — ADMIN MANAGEMENT
// ==========================================

// GET /api/admin/emergencies
router.get('/emergencies', async (req, res) => {
    try {
        const { status } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;

        const filter = {};
        if (status && status !== 'all') {
            filter.status = status;
        }

        const [events, total] = await Promise.all([
            EmergencyEvent.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            EmergencyEvent.countDocuments(filter)
        ]);

        // Populate reporter names
        const reporterIds = [...new Set(events.map(e => e.reporterId).filter(Boolean).map(id => id.toString()))];
        const reporters = await User.find({ _id: { $in: reporterIds } })
            .select('name email userType')
            .lean();
        const reporterMap = {};
        reporters.forEach(r => { reporterMap[r._id.toString()] = r; });

        const enriched = events.map(e => {
            const reporter = reporterMap[e.reporterId ? e.reporterId.toString() : ''];
            return {
                _id: e._id,
                jobId: e.jobId,
                reporterName: reporter ? reporter.name : 'Unknown',
                reporterEmail: reporter ? reporter.email : '',
                reporterRole: e.reporterRole,
                eventType: e.eventType,
                issueType: e.issueType,
                description: e.description,
                location: e.location,
                jobDetails: e.jobDetails,
                status: e.status,
                resolution: e.resolution,
                resolvedAt: e.resolvedAt,
                adminNotes: e.adminNotes,
                createdAt: e.createdAt
            };
        });

        res.json({ events: enriched, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        console.error('[Admin] Emergencies error:', err.message);
        res.status(500).json({ message: 'Failed to load emergency events' });
    }
});

// PUT /api/admin/emergencies/:id/resolve
router.put('/emergencies/:id/resolve', async (req, res) => {
    try {
        const { resolution, status, adminNotes } = req.body;

        const VALID_STATUSES = ['under_review', 'resolved', 'escalated'];
        if (!status || !VALID_STATUSES.includes(status)) {
            return res.status(400).json({ message: 'Valid status required: under_review, resolved, or escalated' });
        }

        if (!resolution || !resolution.trim()) {
            return res.status(400).json({ message: 'Resolution notes are required' });
        }

        const event = await EmergencyEvent.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ message: 'Emergency event not found' });
        }

        event.status = status;
        event.resolution = resolution.trim();
        event.adminNotes = adminNotes ? adminNotes.trim() : '';
        if (status === 'resolved') {
            event.resolvedAt = new Date();
        }
        await event.save();

        res.json({ message: 'Emergency event updated', status: event.status });
    } catch (err) {
        console.error('[Admin] Resolve emergency error:', err.message);
        res.status(500).json({ message: 'Failed to update emergency event' });
    }
});

// ─── REVIEW MANAGEMENT ───────────────────────────────────────────────────────

// GET /api/admin/reviews — paginated review list
router.get('/reviews', async (req, res) => {
    try {
        const { page = 1, limit = 20, role } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const filter = {};
        if (role && ['customer', 'provider'].includes(role)) filter.reviewerRole = role;

        const [reviews, total] = await Promise.all([
            Review.find(filter)
                .populate('reviewerId', 'name email')
                .populate('reviewedUserId', 'name email')
                .populate('jobId', 'title category')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Review.countDocuments(filter)
        ]);

        res.json({ reviews, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
    } catch (err) {
        console.error('[Admin] Get reviews error:', err.message);
        res.status(500).json({ message: 'Failed to load reviews' });
    }
});

// PUT /api/admin/reviews/:id/flag — remove inappropriate review text
router.put('/reviews/:id/flag', async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return res.status(404).json({ message: 'Review not found' });

        review.reviewText = '[Review removed by admin]';
        review.photos = [];
        review.categoryRatings = {};
        await review.save();

        res.json({ message: 'Review flagged and content removed' });
    } catch (err) {
        console.error('[Admin] Flag review error:', err.message);
        res.status(500).json({ message: 'Failed to flag review' });
    }
});

// ─── RATING ALERT MANAGEMENT ─────────────────────────────────────────────────

// GET /api/admin/ratings — list rating alerts
router.get('/ratings', async (req, res) => {
    try {
        const { status = 'all' } = req.query;
        const filter = {};
        if (status !== 'all') filter.thresholdStatus = status;

        const alerts = await RatingAlert.find(filter)
            .populate('providerId', 'name email isSuspended')
            .sort({ updatedAt: -1 });

        const warnings = alerts.filter(a => a.thresholdStatus === 'warning').length;
        const suspended = alerts.filter(a => a.thresholdStatus === 'suspended').length;

        res.json({ alerts, warnings, suspended });
    } catch (err) {
        console.error('[Admin] Get ratings error:', err.message);
        res.status(500).json({ message: 'Failed to load rating alerts' });
    }
});

// PUT /api/admin/ratings/:alertId/review — admin reviews an appeal
router.put('/ratings/:alertId/review', async (req, res) => {
    try {
        const { action, adminNotes } = req.body;
        const VALID_ACTIONS = ['reinstate', 'probation', 'permanent_suspend'];

        if (!action || !VALID_ACTIONS.includes(action)) {
            return res.status(400).json({ message: 'Valid action required: reinstate, probation, or permanent_suspend' });
        }

        const alert = await RatingAlert.findById(req.params.alertId);
        if (!alert) return res.status(404).json({ message: 'Rating alert not found' });

        const now = new Date();
        alert.adminNotes = adminNotes ? String(adminNotes).trim().slice(0, 2000) : '';
        alert.reviewedBy = req.user._id;
        alert.reviewedAt = now;

        if (action === 'reinstate') {
            alert.thresholdStatus = 'good';
            alert.appealStatus = 'approved';
            alert.isProbation = false;
            alert.probationEndsAt = null;
            await User.findByIdAndUpdate(alert.providerId, { isSuspended: false });
        } else if (action === 'probation') {
            alert.thresholdStatus = 'warning';
            alert.appealStatus = 'approved';
            alert.isProbation = true;
            alert.probationEndsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
            await User.findByIdAndUpdate(alert.providerId, { isSuspended: false });
        } else if (action === 'permanent_suspend') {
            alert.appealStatus = 'rejected';
            await User.findByIdAndUpdate(alert.providerId, { isSuspended: true });
        }

        await alert.save();
        res.json({ message: 'Appeal reviewed successfully', action });
    } catch (err) {
        console.error('[Admin] Review appeal error:', err.message);
        res.status(500).json({ message: 'Failed to review appeal' });
    }
});

// ─── BACKGROUND CHECK MANAGEMENT ─────────────────────────────────────────────

// GET /api/admin/background-checks — list background check submissions
router.get('/background-checks', async (req, res) => {
    try {
        const { status = 'all', page = 1, limit = 20 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const filter = {};
        if (status !== 'all') filter.status = status;

        const [checks, total] = await Promise.all([
            BackgroundCheck.find(filter)
                .populate('providerId', 'name email')
                .select('-policeClearanceData -employmentHistoryData -creditCheckData')
                .sort({ submittedAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            BackgroundCheck.countDocuments(filter)
        ]);

        const pending = await BackgroundCheck.countDocuments({ status: 'pending' });
        res.json({ checks, total, pending, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
    } catch (err) {
        console.error('[Admin] Get background checks error:', err.message);
        res.status(500).json({ message: 'Failed to load background checks' });
    }
});

// PUT /api/admin/background-checks/:id/verify — admin verifies a background check
router.put('/background-checks/:id/verify', async (req, res) => {
    try {
        const { result, referenceNumber = '', adminNotes = '', expiryMonths = 12 } = req.body;
        const VALID_RESULTS = ['passed', 'failed', 'partial'];

        if (!result || !VALID_RESULTS.includes(result)) {
            return res.status(400).json({ message: 'Valid result required: passed, failed, or partial' });
        }

        const check = await BackgroundCheck.findById(req.params.id);
        if (!check) return res.status(404).json({ message: 'Background check not found' });

        const now = new Date();
        const months = Math.max(1, Math.min(24, parseInt(expiryMonths) || 12));
        const expiryDate = new Date(now);
        expiryDate.setMonth(expiryDate.getMonth() + months);

        check.status = result;
        check.referenceNumber = String(referenceNumber).trim();
        check.adminNotes = String(adminNotes).trim().slice(0, 2000);
        check.verifiedAt = now;
        check.expiryDate = (result === 'passed' || result === 'partial') ? expiryDate : null;
        check.reviewedBy = req.user._id;
        await check.save();

        if (result === 'passed' || result === 'partial') {
            await ProviderProfile.findOneAndUpdate(
                { userId: check.providerId },
                { backgroundCheckBadge: check.checkType, backgroundCheckExpiry: expiryDate }
            );
        } else if (result === 'failed') {
            await User.findByIdAndUpdate(check.providerId, { isSuspended: true });
            // Clear any existing badge
            await ProviderProfile.findOneAndUpdate(
                { userId: check.providerId },
                { backgroundCheckBadge: 'none', backgroundCheckExpiry: null }
            );
        }

        res.json({ message: 'Background check verified', status: result, expiryDate: check.expiryDate });
    } catch (err) {
        console.error('[Admin] Verify background check error:', err.message);
        res.status(500).json({ message: 'Failed to verify background check' });
    }
});

// ==========================================
// FLAG STATISTICS
// ==========================================

// GET /api/admin/flags/stats — aggregate flagged message analytics
router.get('/flags/stats', async (req, res) => {
    try {
        const [total, bySeverity, unreviewed, unresolvedViolations] = await Promise.all([
            Message.countDocuments({ flagged: true }),
            Message.aggregate([
                { $match: { flagged: true } },
                { $group: { _id: '$severity', count: { $sum: 1 } } }
            ]),
            Message.countDocuments({ flagged: true, adminReviewed: false }),
            Violation.countDocuments({ resolved: false })
        ]);

        const severityMap = {};
        bySeverity.forEach(s => { severityMap[s._id || 'unknown'] = s.count; });

        res.json({
            total,
            unreviewed,
            unresolvedViolations,
            bySeverity: {
                low: severityMap.low || 0,
                medium: severityMap.medium || 0,
                high: severityMap.high || 0,
                critical: severityMap.critical || 0
            }
        });
    } catch (err) {
        console.error('[Admin] Flags stats error:', err.message);
        res.status(500).json({ message: 'Failed to load flag statistics' });
    }
});

// ==========================================
// VIOLATIONS — ADMIN MANAGEMENT
// ==========================================

// GET /api/admin/violations — paginated list of all violations
router.get('/violations', async (req, res) => {
    try {
        const { status, severity, page = 1, limit = 30 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const filter = {};
        if (status === 'unresolved') filter.resolved = false;
        else if (status === 'resolved') filter.resolved = true;
        if (severity && ['low', 'medium', 'high', 'critical'].includes(severity)) {
            filter.severity = severity;
        }

        const [violations, total] = await Promise.all([
            Violation.find(filter)
                .populate('userId', 'name email isSuspended isRestricted userType')
                .populate('relatedJobId', 'title category')
                .populate('reviewedBy', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Violation.countDocuments(filter)
        ]);

        res.json({
            violations,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit))
        });
    } catch (err) {
        console.error('[Admin] Violations list error:', err.message);
        res.status(500).json({ message: 'Failed to load violations' });
    }
});

// PUT /api/admin/violations/:id/review — approve or reject an appeal
router.put('/violations/:id/review', async (req, res) => {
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

        res.json({ message: `Violation appeal ${action === 'approve' ? 'approved' : 'rejected'}` });
    } catch (err) {
        console.error('[Admin] Violation review error:', err.message);
        res.status(500).json({ message: 'Failed to review violation appeal' });
    }
});

module.exports = router;
