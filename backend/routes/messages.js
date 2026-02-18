const express = require('express');
const Message = require('../models/Message');
const Job = require('../models/Job');
const Quote = require('../models/Quote');
const Payment = require('../models/Payment');
const User = require('../models/User');
const Violation = require('../models/Violation');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ==========================================
// KEYWORD SCANNING
// ==========================================

const SUSPICIOUS_PATTERNS = [
    // Original patterns
    { re: /pay\s*(me)?\s*cash/i, reason: 'cash payment reference' },
    { re: /cash\s*(deal|payment)/i, reason: 'cash deal reference' },
    { re: /outside\s*(the)?\s*(app|platform)/i, reason: 'off-platform reference' },
    { re: /off\s*(the)?\s*(app|platform)/i, reason: 'off-platform reference' },
    { re: /cheaper\s*(if|for)/i, reason: 'discount for cash' },
    { re: /discount\s*for\s*cash/i, reason: 'discount for cash' },
    { re: /call\s*me\b/i, reason: 'contact sharing attempt' },
    { re: /whatsapp/i, reason: 'external platform reference' },
    { re: /my\s*(number|phone|cell)\s*(is|:)/i, reason: 'phone number sharing' },
    { re: /bank\s*transfer/i, reason: 'off-platform payment' },
    { re: /\beft\b/i, reason: 'EFT payment reference' },
    { re: /direct\s*pay(ment)?/i, reason: 'direct payment reference' },
    { re: /\b0[67]\d{8}\b/, reason: 'SA phone number' },
    { re: /\b\+27\d{9}\b/, reason: 'SA international number' },
    { re: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/, reason: 'email address detected' },
    // Extended patterns (Feature 21)
    { re: /pay\s*you\s*(directly|outside)/i, reason: 'off-platform payment' },
    { re: /venmo|paypal|zelle|cashapp|cash\s*app/i, reason: 'external payment platform' },
    { re: /snapscan|ozow|peach\s*pay/i, reason: 'external payment platform' },
    { re: /send\s*(me\s*)?(the\s*)?money/i, reason: 'unsolicited money request' },
    { re: /my\s*email\s*(is|:)/i, reason: 'email address sharing' },
    { re: /contact\s*me\s*(on|at|via)\s*(whatsapp|telegram|signal)/i, reason: 'external platform redirect' },
    { re: /telegram|signal\s*app/i, reason: 'external messaging platform' },
    { re: /let'?s\s*(meet|talk)\s*outside/i, reason: 'off-platform coordination' },
    { re: /avoid\s*(the\s*)?(platform|app|fees)/i, reason: 'platform evasion' },
    { re: /no\s*(need\s*for|using)\s*(the\s*)?(app|platform)/i, reason: 'platform evasion' },
    { re: /private\s*(deal|arrangement|payment)/i, reason: 'off-platform arrangement' },
    { re: /under\s*the\s*table/i, reason: 'off-record payment' },
    { re: /invoice\s*me\s*directly/i, reason: 'off-platform billing' },
    { re: /pay\s*(via|through|by)\s*(card|eft|transfer)\s*directly/i, reason: 'direct payment request' },
    { re: /\b07[0-9]{8}\b/, reason: 'SA mobile number' },
    { re: /\+27\s*[0-9\s]{9,}/i, reason: 'SA international number (formatted)' },
    { re: /instagram|facebook\s*messenger/i, reason: 'social media contact attempt' }
];

const BLOCKED_PATTERNS = [
    /^\s*[\d\s+()-]{8,}\s*$/, // mostly digits (likely phone number)
    /(call|phone|whatsapp|ring)\s*(me\s*)?(?:at|on|:)?\s*[\d\s+()-]{7,}/i
];

// Reason categories for severity scoring
const PHONE_EMAIL_REASONS = ['SA phone number', 'SA international number', 'SA mobile number', 'SA international number (formatted)', 'email address detected', 'email address sharing', 'phone number sharing'];
const EVASION_REASONS = ['platform evasion', 'off-platform arrangement', 'off-record payment', 'off-platform billing', 'external payment platform', 'off-platform payment', 'direct payment request'];

function scanSuspicious(text) {
    const reasons = [];
    for (const { re, reason } of SUSPICIOUS_PATTERNS) {
        if (re.test(text) && !reasons.includes(reason)) {
            reasons.push(reason);
        }
    }
    return reasons; // empty array = not flagged
}

function isBlocked(text) {
    for (const re of BLOCKED_PATTERNS) {
        if (re.test(text)) return true;
    }
    return false;
}

/**
 * Calculate severity level from flag reasons and prior violation count.
 */
function calculateSeverity(flagReasons, priorCount) {
    if (!flagReasons || flagReasons.length === 0) return null;

    const hasPhoneEmail = flagReasons.some(r => PHONE_EMAIL_REASONS.includes(r));
    const hasEvasion = flagReasons.some(r => EVASION_REASONS.includes(r));

    // Critical: 3+ prior violations, or phone/email share with 2+ prior violations
    if (priorCount >= 3 || (hasPhoneEmail && priorCount >= 2)) return 'critical';
    // High: explicit evasion patterns or 2+ different reasons matched
    if (hasEvasion || flagReasons.length >= 2) return 'high';
    // Medium: repeat offender (1+ prior violations)
    if (priorCount >= 1) return 'medium';
    // Low: first offense, single reason
    return 'low';
}

const AUTO_RESPONSE_TEXTS = {
    low: '⚠️ Reminder: For your protection, all payments and job coordination must happen through TradeConnect. Off-platform arrangements void your coverage.',
    medium: '⚠️ Warning: Your message has been flagged for potential policy violations. Sharing contact details or arranging off-platform payments may result in account suspension.',
    high: '🚫 Your account is under admin review for repeated policy violations. Please ensure all communications comply with TradeConnect\'s Terms & Conditions.'
};

async function sendAutoResponse(jobId, severity) {
    const text = AUTO_RESPONSE_TEXTS[severity];
    if (text) {
        await Message.createSystemMessage(jobId, text);
    }
}

// ==========================================
// HELPERS
// ==========================================

/**
 * Verify that userId is a participant in jobId.
 * Returns { job, quote, isCustomer, isProvider, partnerId, partnerRole }
 * or null if not authorized.
 */
async function getJobParticipants(jobId, userId) {
    const job = await Job.findById(jobId);
    if (!job) return null;

    const quote = await Quote.findOne({ jobId, status: 'Accepted' });

    const userIdStr = userId.toString();
    const isCustomer = job.customerId.toString() === userIdStr;
    const isProvider = quote && quote.providerId.toString() === userIdStr;

    if (!isCustomer && !isProvider) return null;

    const partnerId = isCustomer
        ? (quote ? quote.providerId : null)
        : job.customerId;
    const partnerRole = isCustomer ? 'provider' : 'customer';
    const myRole = isCustomer ? 'customer' : 'provider';

    return { job, quote, isCustomer, isProvider, partnerId, partnerRole, myRole };
}

/**
 * Mask name: "First L." if payment not yet complete.
 */
function maskName(fullName, paymentCompleted) {
    if (!fullName || !fullName.trim()) return 'User';
    if (paymentCompleted) return fullName.trim();
    const parts = fullName.trim().split(/\s+/);
    const first = parts[0];
    const lastInitial = parts.length > 1 ? parts[parts.length - 1][0].toUpperCase() + '.' : '';
    return first + (lastInitial ? ' ' + lastInitial : '');
}

/**
 * Check if a payment exists for this job (determines name masking and full name reveal).
 */
async function hasCompletedPayment(jobId) {
    const payment = await Payment.findOne({ jobId, status: 'successful' });
    return !!payment;
}

/**
 * Count flagged messages sent by this user in this job.
 */
async function countViolations(senderId, jobId) {
    return Message.countDocuments({ senderId, jobId, flagged: true });
}

// ==========================================
// GET /api/messages/chats — user's chat list
// ==========================================
router.get('/chats', protect, async (req, res) => {
    try {
        const userId = req.user._id;
        const userType = req.user.userType;
        let jobIds = [];

        if (userType === 'customer') {
            // Jobs the customer posted that are past 'Open' state
            const jobs = await Job.find({
                customerId: userId,
                status: { $nin: ['Open', 'Cancelled'] }
            }).select('_id').lean();
            jobIds = jobs.map(j => j._id);
        } else if (userType === 'provider') {
            // Jobs where provider has accepted quote
            const quotes = await Quote.find({ providerId: userId, status: 'Accepted' }).select('jobId').lean();
            jobIds = quotes.map(q => q.jobId);
        } else {
            return res.json({ chats: [] });
        }

        if (jobIds.length === 0) {
            return res.json({ chats: [] });
        }

        // Find jobs that have at least 1 message
        const jobsWithMessages = await Message.distinct('jobId', { jobId: { $in: jobIds } });

        if (jobsWithMessages.length === 0) {
            return res.json({ chats: [] });
        }

        // Get job details
        const jobs = await Job.find({ _id: { $in: jobsWithMessages } })
            .select('title status customerId').lean();
        const jobMap = {};
        jobs.forEach(j => { jobMap[j._id.toString()] = j; });

        // Get accepted quotes for provider name lookup
        const quotes = await Quote.find({ jobId: { $in: jobsWithMessages }, status: 'Accepted' })
            .select('jobId providerId').lean();
        const quoteMap = {};
        quotes.forEach(q => { quoteMap[q.jobId.toString()] = q; });

        // Build thread data for each job
        const chats = await Promise.all(jobsWithMessages.map(async (jobId) => {
            const jobIdStr = jobId.toString();
            const job = jobMap[jobIdStr];
            const quote = quoteMap[jobIdStr];
            if (!job) return null;

            // Get last message
            const lastMsg = await Message.findOne({ jobId })
                .sort({ createdAt: -1 }).lean();

            // Get unread count (messages NOT from this user)
            const unreadCount = await Message.countDocuments({
                jobId,
                senderId: { $ne: userId, $ne: null },
                read: false
            });

            // Determine partner
            const isCustomer = job.customerId.toString() === userId.toString();
            const partnerId = isCustomer
                ? (quote ? quote.providerId : null)
                : job.customerId;

            let partnerName = 'User';
            if (partnerId) {
                const partner = await User.findById(partnerId).select('name').lean();
                if (partner) {
                    const paid = await hasCompletedPayment(jobId);
                    partnerName = maskName(partner.name, paid);
                }
            }

            const isArchived = job.status === 'Completed' || job.status === 'Cancelled';

            return {
                jobId: jobIdStr,
                jobTitle: job.title,
                jobStatus: job.status,
                isArchived,
                partnerName,
                lastMessage: lastMsg ? {
                    text: lastMsg.messageType === 'image' ? '[Image]' : (lastMsg.text || ''),
                    senderRole: lastMsg.senderRole,
                    createdAt: lastMsg.createdAt,
                    messageType: lastMsg.messageType
                } : null,
                unreadCount
            };
        }));

        // Filter nulls and sort by last message time
        const filtered = chats.filter(Boolean).sort((a, b) => {
            const aTime = a.lastMessage ? new Date(a.lastMessage.createdAt) : 0;
            const bTime = b.lastMessage ? new Date(b.lastMessage.createdAt) : 0;
            return bTime - aTime;
        });

        // Total unread across all threads
        const totalUnread = filtered.reduce((sum, c) => sum + c.unreadCount, 0);

        res.json({ chats: filtered, totalUnread });
    } catch (err) {
        console.error('[Messages] Chat list error:', err.message);
        res.status(500).json({ message: 'Failed to load chats' });
    }
});

// ==========================================
// GET /api/messages/job/:jobId — chat history
// ==========================================
router.get('/job/:jobId', protect, async (req, res) => {
    try {
        const participants = await getJobParticipants(req.params.jobId, req.user._id);
        if (!participants) {
            return res.status(403).json({ message: 'Not authorized to view this chat' });
        }

        const { job, isCustomer, partnerId, myRole } = participants;

        // Chat enabled check: quote must be accepted (not 'Open') and job not cancelled
        if (job.status === 'Open') {
            return res.status(403).json({ message: 'Chat is only available after a quote is accepted', chatEnabled: false });
        }
        if (job.status === 'Cancelled') {
            return res.status(403).json({ message: 'This job has been cancelled', chatEnabled: false });
        }

        // Mark all messages FROM the partner as read
        await Message.updateMany(
            { jobId: job._id, senderId: { $ne: req.user._id, $ne: null }, read: false },
            { read: true, readAt: new Date() }
        );

        // Fetch all messages
        const messages = await Message.find({ jobId: job._id })
            .sort({ createdAt: 1 }).lean();

        // Get partner name (masked or full)
        const paid = await hasCompletedPayment(job._id);
        let partnerName = 'User';
        if (partnerId) {
            const partner = await User.findById(partnerId).select('name').lean();
            if (partner) partnerName = maskName(partner.name, paid);
        }

        const isArchived = job.status === 'Completed';
        const chatEnabled = !isArchived && job.status !== 'Cancelled';

        res.json({
            messages,
            partnerName,
            jobTitle: job.title,
            jobStatus: job.status,
            paymentCompleted: paid,
            chatEnabled,
            isArchived,
            myId: req.user._id.toString(),
            myRole
        });
    } catch (err) {
        console.error('[Messages] Get history error:', err.message);
        res.status(500).json({ message: 'Failed to load messages' });
    }
});

// ==========================================
// POST /api/messages/job/:jobId — send message
// ==========================================
router.post('/job/:jobId', protect, async (req, res) => {
    try {
        // Check user suspension
        if (req.user.isSuspended) {
            return res.status(403).json({ message: 'Your account has been suspended. You cannot send messages.' });
        }

        const participants = await getJobParticipants(req.params.jobId, req.user._id);
        if (!participants) {
            return res.status(403).json({ message: 'Not authorized to send messages in this chat' });
        }

        const { job, myRole } = participants;

        // Chat enabled check
        if (job.status === 'Open') {
            return res.status(403).json({ message: 'Chat is only available after a quote is accepted' });
        }
        if (job.status === 'Cancelled') {
            return res.status(400).json({ message: 'Cannot send messages in a cancelled job' });
        }
        if (job.status === 'Completed') {
            return res.status(400).json({ message: 'This chat is archived. The job has been completed.' });
        }

        const { text, imageData, messageType = 'text' } = req.body;

        // Validate input
        if (messageType === 'text') {
            if (!text || !text.trim()) {
                return res.status(400).json({ message: 'Message text is required' });
            }
            if (text.trim().length > 500) {
                return res.status(400).json({ message: 'Message must be 500 characters or less' });
            }
        }

        if (messageType === 'image') {
            if (!imageData || !imageData.startsWith('data:image/')) {
                return res.status(400).json({ message: 'Invalid image data' });
            }
            // Enforce 5MB limit (~6.8MB base64 string)
            if (imageData.length > 6_800_000) {
                return res.status(400).json({ message: 'Image is too large. Maximum size is 5MB.' });
            }
        }

        const cleanText = text ? text.trim() : '';

        // Check blocked patterns (only for text messages)
        if (messageType === 'text' && isBlocked(cleanText)) {
            return res.status(400).json({
                message: 'For your safety, contact details cannot be shared. Please use in-app communication.',
                blocked: true
            });
        }

        // Check suspicious patterns
        const flagReasons = messageType === 'text' ? scanSuspicious(cleanText) : [];
        const flagged = flagReasons.length > 0;

        // Calculate severity and prior violation count
        const priorCount = flagged ? await countViolations(req.user._id, job._id) : 0;
        const severity = flagged ? calculateSeverity(flagReasons, priorCount) : null;

        // Critical severity: block the message entirely — do not save
        if (severity === 'critical') {
            return res.status(400).json({
                message: 'Your message has been blocked. Sharing contact details or arranging off-platform payments violates our Terms & Conditions and may result in immediate suspension.',
                blocked: true,
                severity: 'critical'
            });
        }

        // Create message
        const message = await Message.create({
            jobId: job._id,
            senderId: req.user._id,
            senderRole: myRole,
            text: cleanText,
            messageType,
            imageData: messageType === 'image' ? imageData : null,
            flagged,
            flagReasons,
            severity
        });

        // Post-save side-effects for flagged messages
        if (flagged && severity) {
            // Send automated system response
            await sendAutoResponse(job._id, severity);
            await Message.findByIdAndUpdate(message._id, { autoResponseSent: true });

            // High severity: create Violation record + restrict account
            if (severity === 'high') {
                try {
                    await Violation.create({
                        userId: req.user._id,
                        violationType: 'suspicious_message',
                        severity: 'high',
                        description: 'High-severity suspicious message detected: ' + flagReasons.join(', '),
                        relatedMessageId: message._id,
                        relatedJobId: job._id
                    });
                    if (!req.user.isRestricted) {
                        await User.findByIdAndUpdate(req.user._id, {
                            isRestricted: true,
                            restrictedAt: new Date(),
                            restrictionReason: 'Repeated high-severity policy violation in messaging'
                        });
                    }
                } catch (vErr) {
                    console.error('[Messages] Violation record error:', vErr.message);
                }
            }
        }

        // Count total violations for this user in this chat (includes newly saved message)
        const violationCount = flagged
            ? await countViolations(req.user._id, job._id)
            : 0;

        // Determine warning level
        let warningLevel = 0;
        if (violationCount === 1) warningLevel = 1;
        else if (violationCount === 2) warningLevel = 2;
        else if (violationCount >= 3) warningLevel = 3;

        res.status(201).json({
            message: {
                _id: message._id,
                jobId: message.jobId,
                senderId: message.senderId,
                senderRole: message.senderRole,
                text: message.text,
                messageType: message.messageType,
                imageData: message.imageData,
                flagged: message.flagged,
                flagReasons: message.flagReasons,
                severity: message.severity,
                read: message.read,
                createdAt: message.createdAt
            },
            flagged,
            flagReasons,
            violationCount,
            warningLevel,
            severity
        });
    } catch (err) {
        console.error('[Messages] Send error:', err.message);
        res.status(500).json({ message: 'Failed to send message' });
    }
});

// ==========================================
// PUT /api/messages/read/:jobId — mark as read
// ==========================================
router.put('/read/:jobId', protect, async (req, res) => {
    try {
        const participants = await getJobParticipants(req.params.jobId, req.user._id);
        if (!participants) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await Message.updateMany(
            { jobId: req.params.jobId, senderId: { $ne: req.user._id, $ne: null }, read: false },
            { read: true, readAt: new Date() }
        );

        res.json({ message: 'Messages marked as read' });
    } catch (err) {
        console.error('[Messages] Mark read error:', err.message);
        res.status(500).json({ message: 'Failed to mark messages as read' });
    }
});

// ==========================================
// PUT /api/messages/typing/:jobId — typing signal
// ==========================================
router.put('/typing/:jobId', protect, async (req, res) => {
    // Lightweight endpoint — just confirm authorization
    const participants = await getJobParticipants(req.params.jobId, req.user._id);
    if (!participants) {
        return res.status(403).json({ message: 'Not authorized' });
    }
    res.json({ ok: true });
});

module.exports = router;
