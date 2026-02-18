const express = require('express');
const Job = require('../models/Job');
const Quote = require('../models/Quote');
const Payment = require('../models/Payment');
const Payout = require('../models/Payout');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');
const { customerOnly } = require('../middleware/customerOnly');
const { providerOnly } = require('../middleware/providerOnly');

const router = express.Router();

const VALID_CATEGORIES = ['plumbing', 'electrical', 'cleaning', 'handyman', 'painting', 'landscaping', 'pool', 'locksmith'];
const VALID_URGENCIES = ['Emergency', 'Within 24hrs', 'Within a Week', 'Flexible'];
const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png'];
const MAX_PHOTO_BASE64 = Math.ceil(5 * 1024 * 1024 * 1.37); // ~6.85MB base64

// ===== DESCRIPTION ANALYSIS =====
const CATEGORY_KEYWORDS = {
    plumbing: ['leak', 'leaking', 'pipe', 'tap', 'drain', 'toilet', 'geyser', 'water', 'sink', 'burst', 'plumb', 'plumber', 'plumbing', 'shower', 'bath', 'valve', 'cistern', 'sewer', 'blocked drain', 'dripping'],
    electrical: ['power', 'plug', 'wiring', 'circuit', 'breaker', 'light', 'switch', 'outlet', 'socket', 'tripped', 'fuse', 'volt', 'electric', 'electrical', 'generator', 'sparking', 'blackout', 'db board'],
    cleaning: ['clean', 'cleaning', 'wash', 'scrub', 'polish', 'sanitize', 'maid', 'hygiene', 'dust', 'mop', 'sweep', 'deep clean', 'carpet clean'],
    handyman: ['fix', 'repair', 'install', 'mount', 'shelf', 'shelves', 'door', 'handle', 'hinge', 'assemble', 'hang', 'broken', 'crack', 'wall', 'ceiling', 'damp', 'tile', 'tiling', 'grout'],
    painting: ['paint', 'painting', 'coat', 'peeling', 'primer', 'colour', 'color', 'repaint', 'varnish', 'stain', 'wallpaper', 'undercoat'],
    landscaping: ['garden', 'grass', 'tree', 'hedge', 'lawn', 'mow', 'trim', 'plant', 'landscape', 'landscaping', 'irrigation', 'paving', 'compost'],
    pool: ['pool', 'pump', 'filter', 'chlorine', 'green pool', 'algae', 'swim', 'jacuzzi', 'pool motor'],
    locksmith: ['lock', 'key', 'keys', 'deadbolt', 'safe', 'security gate', 'padlock', 'locked out', 'locksmith', 'gate motor', 'burglar bars']
};

const URGENCY_KEYWORDS = {
    'Emergency': ['burst', 'flooding', 'flooded', 'no power', 'dangerous', 'urgent', 'urgently', 'emergency', 'fire', 'sparking', 'electrocute', 'gas leak', 'collapsed', 'immediately', 'asap'],
    'Within 24hrs': ['leaking', 'not working', 'broken', 'stopped', 'tripped', 'no hot water', 'blocked', 'overflowing', 'stuck', 'jammed', 'won\'t open', 'won\'t close'],
    'Within a Week': ['need', 'needs', 'replace', 'install', 'want', 'upgrade', 'improve', 'service'],
    'Flexible': ['planning', 'would like', 'wanting', 'thinking about', 'considering', 'eventually', 'quote', 'estimate', 'renovate', 'renovation']
};

const LOCATION_OBJECTS = ['kitchen', 'bathroom', 'bedroom', 'lounge', 'living room', 'garage', 'garden', 'roof', 'ceiling', 'wall', 'floor', 'gate', 'fence', 'driveway', 'pool', 'geyser', 'toilet', 'shower', 'sink', 'tap', 'door', 'window', 'balcony', 'patio', 'stoep'];

function analyzeDescriptionText(text) {
    const lower = text.toLowerCase();

    // Detect category
    const categoryScores = {};
    for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        let score = 0;
        for (const kw of keywords) {
            if (lower.includes(kw)) score++;
        }
        if (score > 0) categoryScores[cat] = score;
    }

    let category = null;
    let categoryConfidence = 'low';
    if (Object.keys(categoryScores).length > 0) {
        const sorted = Object.entries(categoryScores).sort((a, b) => b[1] - a[1]);
        category = sorted[0][0];
        const topScore = sorted[0][1];
        if (topScore >= 3) categoryConfidence = 'high';
        else if (topScore >= 2) categoryConfidence = 'medium';
        else categoryConfidence = 'low';
    }

    // Detect urgency
    let urgency = null;
    let urgencyConfidence = 'low';
    const urgencyScores = {};
    for (const [level, keywords] of Object.entries(URGENCY_KEYWORDS)) {
        let score = 0;
        for (const kw of keywords) {
            if (lower.includes(kw)) score++;
        }
        if (score > 0) urgencyScores[level] = score;
    }

    if (Object.keys(urgencyScores).length > 0) {
        // Priority order: Emergency > Within 24hrs > Within a Week > Flexible
        const priorityOrder = ['Emergency', 'Within 24hrs', 'Within a Week', 'Flexible'];
        for (const level of priorityOrder) {
            if (urgencyScores[level]) {
                urgency = level;
                const score = urgencyScores[level];
                if (score >= 3) urgencyConfidence = 'high';
                else if (score >= 2) urgencyConfidence = 'medium';
                else urgencyConfidence = 'low';
                break;
            }
        }
    }

    // Generate title
    let suggestedTitle = '';
    if (category) {
        // Find a location/object mentioned
        let locationObj = '';
        for (const obj of LOCATION_OBJECTS) {
            if (lower.includes(obj)) {
                locationObj = obj;
                break;
            }
        }

        // Find the primary action/problem keyword
        let problemWord = '';
        if (category && CATEGORY_KEYWORDS[category]) {
            for (const kw of CATEGORY_KEYWORDS[category]) {
                if (lower.includes(kw) && kw.length > 3) {
                    problemWord = kw;
                    break;
                }
            }
        }

        if (locationObj && problemWord) {
            suggestedTitle = locationObj.charAt(0).toUpperCase() + locationObj.slice(1) + ' ' + problemWord;
        } else if (problemWord) {
            suggestedTitle = problemWord.charAt(0).toUpperCase() + problemWord.slice(1) + ' repair needed';
        } else {
            // Fallback: first sentence, trimmed
            const firstSentence = text.split(/[.!?\n]/)[0].trim();
            suggestedTitle = firstSentence.substring(0, 60);
        }

        // Capitalize and clean
        suggestedTitle = suggestedTitle.charAt(0).toUpperCase() + suggestedTitle.slice(1);
        if (suggestedTitle.length > 60) {
            suggestedTitle = suggestedTitle.substring(0, 57) + '...';
        }
    }

    return { category, categoryConfidence, suggestedTitle, urgency, urgencyConfidence };
}

// POST /api/jobs/analyze-description
router.post('/analyze-description', protect, customerOnly, (req, res) => {
    try {
        const { description } = req.body;
        if (!description || typeof description !== 'string' || description.trim().length < 5) {
            return res.json({ category: null, categoryConfidence: 'low', suggestedTitle: '', urgency: null, urgencyConfidence: 'low' });
        }

        const result = analyzeDescriptionText(description.trim());
        res.json(result);
    } catch (err) {
        console.error('[Jobs] Analyze error:', err.message);
        res.status(500).json({ message: 'Analysis failed' });
    }
});

// POST /api/jobs/create
router.post('/create', protect, customerOnly, async (req, res) => {
    try {
        const {
            category, title, description, urgency,
            preferredDate, location, photos,
            budgetMin, budgetMax
        } = req.body;

        // Validate required fields
        if (!category || !VALID_CATEGORIES.includes(category)) {
            return res.status(400).json({ message: 'Valid trade category is required', field: 'category' });
        }

        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Job title is required', field: 'title' });
        }

        if (title.trim().length > 150) {
            return res.status(400).json({ message: 'Title cannot exceed 150 characters', field: 'title' });
        }

        if (!description || !description.trim()) {
            return res.status(400).json({ message: 'Problem description is required', field: 'description' });
        }

        if (description.trim().length > 2000) {
            return res.status(400).json({ message: 'Description cannot exceed 2000 characters', field: 'description' });
        }

        if (!urgency || !VALID_URGENCIES.includes(urgency)) {
            return res.status(400).json({ message: 'Valid urgency level is required', field: 'urgency' });
        }

        // Validate location
        if (!location || !location.city || !location.city.trim()) {
            return res.status(400).json({ message: 'City is required', field: 'jobCity' });
        }

        if (!location.province || !location.province.trim()) {
            return res.status(400).json({ message: 'Province is required', field: 'jobProvince' });
        }

        // Validate photos
        const cleanPhotos = [];
        if (photos && Array.isArray(photos)) {
            if (photos.length > 5) {
                return res.status(400).json({ message: 'Maximum 5 photos allowed', field: 'photos' });
            }
            for (const photo of photos) {
                if (!photo.data) continue;
                if (!ALLOWED_PHOTO_TYPES.includes(photo.type)) {
                    return res.status(400).json({ message: 'Only JPG and PNG photos are accepted', field: 'photos' });
                }
                if (photo.data.length > MAX_PHOTO_BASE64) {
                    return res.status(400).json({ message: 'Each photo must be under 5MB', field: 'photos' });
                }
                cleanPhotos.push({ data: photo.data, type: photo.type });
            }
        }

        // Validate budget
        let cleanBudgetMin = null;
        let cleanBudgetMax = null;
        if (budgetMin !== undefined && budgetMin !== null && budgetMin !== '') {
            cleanBudgetMin = Math.max(0, parseFloat(budgetMin) || 0);
        }
        if (budgetMax !== undefined && budgetMax !== null && budgetMax !== '') {
            cleanBudgetMax = Math.max(0, parseFloat(budgetMax) || 0);
        }
        if (cleanBudgetMin !== null && cleanBudgetMax !== null && cleanBudgetMin > cleanBudgetMax) {
            return res.status(400).json({ message: 'Minimum budget cannot exceed maximum', field: 'budgetMin' });
        }

        const job = new Job({
            customerId: req.user._id,
            category: category.trim(),
            title: title.trim(),
            description: description.trim(),
            urgency,
            preferredDate: preferredDate ? new Date(preferredDate) : null,
            location: {
                street: (location.street || '').trim(),
                suburb: (location.suburb || '').trim(),
                city: location.city.trim(),
                province: location.province.trim()
            },
            photos: cleanPhotos,
            budgetMin: cleanBudgetMin,
            budgetMax: cleanBudgetMax
        });

        await job.save();

        res.status(201).json({
            message: 'Job posted successfully',
            job: {
                _id: job._id,
                category: job.category,
                title: job.title,
                description: job.description,
                urgency: job.urgency,
                preferredDate: job.preferredDate,
                location: job.location,
                budgetMin: job.budgetMin,
                budgetMax: job.budgetMax,
                status: job.status,
                createdAt: job.createdAt,
                photoCount: cleanPhotos.length
            }
        });
    } catch (err) {
        console.error('[Jobs] Create error:', err.message);
        res.status(500).json({ message: 'Failed to create job posting' });
    }
});

// GET /api/jobs/my-jobs
router.get('/my-jobs', protect, customerOnly, async (req, res) => {
    try {
        const { status } = req.query;
        const filter = { customerId: req.user._id };
        if (status && status !== 'all') {
            filter.status = status;
        }

        const jobs = await Job.find(filter)
            .select('-photos.data')
            .sort({ createdAt: -1 });

        // Get quote counts for each job
        const jobIds = jobs.map(j => j._id);
        const quoteCounts = await Quote.aggregate([
            { $match: { jobId: { $in: jobIds }, status: { $ne: 'Withdrawn' } } },
            { $group: { _id: '$jobId', count: { $sum: 1 } } }
        ]);
        const quoteCountMap = {};
        quoteCounts.forEach(qc => { quoteCountMap[qc._id.toString()] = qc.count; });

        res.json({
            jobs: jobs.map(j => ({
                _id: j._id,
                category: j.category,
                title: j.title,
                description: j.description,
                urgency: j.urgency,
                preferredDate: j.preferredDate,
                location: j.location,
                budgetMin: j.budgetMin,
                budgetMax: j.budgetMax,
                status: j.status,
                arrivalCode: j.arrivalCode,
                arrivalCodeExpiry: j.arrivalCodeExpiry,
                photoCount: j.photos ? j.photos.length : 0,
                quoteCount: quoteCountMap[j._id.toString()] || 0,
                createdAt: j.createdAt
            }))
        });
    } catch (err) {
        console.error('[Jobs] My jobs error:', err.message);
        res.status(500).json({ message: 'Failed to load jobs' });
    }
});

// GET /api/jobs/provider/active — Provider's active jobs (API-backed)
router.get('/provider/active', protect, providerOnly, async (req, res) => {
    try {
        await checkAutoRelease();

        const quotes = await Quote.find({ providerId: req.user._id, status: 'Accepted' });
        const jobIds = quotes.map(q => q.jobId);

        if (jobIds.length === 0) {
            return res.json({ jobs: [] });
        }

        const jobs = await Job.find({
            _id: { $in: jobIds },
            status: { $in: ['Paid - Awaiting Start', 'In Progress', 'Provider On Site', 'Completed - Pending Confirmation'] }
        }).select('-photos.data').sort({ updatedAt: -1 });

        const payments = await Payment.find({
            jobId: { $in: jobs.map(j => j._id) },
            status: 'successful'
        }).select('jobId escrowStatus providerAmount totalAmount commissionAmount heldAt autoReleaseAt disputeStatus');

        const paymentMap = {};
        payments.forEach(p => { paymentMap[p.jobId.toString()] = p; });

        const quoteMap = {};
        quotes.forEach(q => { quoteMap[q.jobId.toString()] = q; });

        res.json({
            jobs: jobs.map(j => {
                const payment = paymentMap[j._id.toString()];
                const quote = quoteMap[j._id.toString()];
                return {
                    _id: j._id,
                    category: j.category,
                    title: j.title,
                    description: j.description,
                    urgency: j.urgency,
                    location: j.location,
                    status: j.status,
                    createdAt: j.createdAt,
                    updatedAt: j.updatedAt,
                    quoteAmount: quote ? quote.totalAmount : 0,
                    escrowStatus: payment ? payment.escrowStatus : null,
                    providerAmount: payment ? payment.providerAmount : 0,
                    commissionAmount: payment ? payment.commissionAmount : 0,
                    heldAt: payment ? payment.heldAt : null,
                    autoReleaseAt: payment ? payment.autoReleaseAt : null,
                    disputeStatus: payment ? payment.disputeStatus : 'none',
                    arrivedAt: j.arrivedAt
                };
            })
        });
    } catch (err) {
        console.error('[Jobs] Provider active jobs error:', err.message);
        res.status(500).json({ message: 'Failed to load active jobs' });
    }
});

// GET /api/jobs/provider/completed — Provider's completed jobs with earnings
router.get('/provider/completed', protect, providerOnly, async (req, res) => {
    try {
        const quotes = await Quote.find({ providerId: req.user._id, status: 'Accepted' });
        const jobIds = quotes.map(q => q.jobId);

        if (jobIds.length === 0) {
            return res.json({ jobs: [] });
        }

        const jobs = await Job.find({
            _id: { $in: jobIds },
            status: 'Completed'
        }).select('-photos.data').sort({ updatedAt: -1 });

        const payments = await Payment.find({
            jobId: { $in: jobs.map(j => j._id) },
            status: 'successful'
        }).select('jobId providerAmount commissionAmount totalAmount escrowStatus releasedAt');

        const paymentMap = {};
        payments.forEach(p => { paymentMap[p.jobId.toString()] = p; });

        res.json({
            jobs: jobs.map(j => {
                const payment = paymentMap[j._id.toString()];
                return {
                    _id: j._id,
                    category: j.category,
                    title: j.title,
                    location: j.location,
                    status: j.status,
                    completedAt: j.updatedAt,
                    providerAmount: payment ? payment.providerAmount : 0,
                    commissionAmount: payment ? payment.commissionAmount : 0,
                    totalAmount: payment ? payment.totalAmount : 0,
                    escrowStatus: payment ? payment.escrowStatus : null,
                    releasedAt: payment ? payment.releasedAt : null
                };
            })
        });
    } catch (err) {
        console.error('[Jobs] Provider completed jobs error:', err.message);
        res.status(500).json({ message: 'Failed to load completed jobs' });
    }
});

// GET /api/jobs/:id (accessible to both customers and providers)
router.get('/:id', protect, async (req, res) => {
    try {
        const query = { _id: req.params.id };
        // Customers can only see their own jobs; providers can see any Open job
        if (req.user.userType === 'customer') {
            query.customerId = req.user._id;
        }

        const job = await Job.findOne(query);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        res.json({ job });
    } catch (err) {
        console.error('[Jobs] Get job error:', err.message);
        res.status(500).json({ message: 'Failed to load job' });
    }
});

// ==========================================
// AUTO-RELEASE HELPER
// ==========================================
async function checkAutoRelease() {
    try {
        const overdue = await Payment.find({
            escrowStatus: 'held',
            autoReleaseAt: { $lte: new Date() },
            disputeStatus: 'none',
            status: 'successful'
        });

        for (const payment of overdue) {
            payment.escrowStatus = 'released';
            payment.releasedAt = new Date();
            payment.escrowReleasedAt = new Date();
            await payment.save();

            await Job.findByIdAndUpdate(payment.jobId, {
                status: 'Completed',
                updatedAt: Date.now()
            });

            // Create payout record
            await Payout.createFromRelease(payment, 'auto_released');
            console.log('[Escrow] Auto-released payment for job:', payment.jobId);
        }
    } catch (err) {
        console.error('[Escrow] Auto-release check error:', err.message);
    }
}

// ==========================================
// PROVIDER JOB MANAGEMENT ENDPOINTS
// ==========================================

// PUT /api/jobs/:id/start — Provider starts a paid job
router.put('/:id/start', protect, providerOnly, async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Verify provider has accepted quote for this job
        const quote = await Quote.findOne({ jobId: job._id, providerId: req.user._id, status: 'Accepted' });
        if (!quote) {
            return res.status(403).json({ message: 'You do not have an accepted quote for this job' });
        }

        if (job.status !== 'Paid - Awaiting Start') {
            return res.status(400).json({ message: 'Job cannot be started. Current status: ' + job.status });
        }

        job.status = 'In Progress';
        job.arrivalCode = String(Math.floor(1000 + Math.random() * 9000));
        job.arrivalCodeExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
        job.arrivalAttempts = 0;
        await job.save();

        res.json({
            message: 'Job started successfully',
            jobStatus: 'In Progress',
            arrivalCode: job.arrivalCode,
            arrivalCodeExpiry: job.arrivalCodeExpiry
        });
    } catch (err) {
        console.error('[Jobs] Start error:', err.message);
        res.status(500).json({ message: 'Failed to start job' });
    }
});

// POST /api/jobs/:id/generate-code — Customer regenerates arrival code
router.post('/:id/generate-code', protect, customerOnly, async (req, res) => {
    try {
        const job = await Job.findOne({ _id: req.params.id, customerId: req.user._id });
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (!['In Progress', 'Provider On Site'].includes(job.status)) {
            return res.status(400).json({ message: 'Arrival code can only be regenerated for active jobs' });
        }

        job.arrivalCode = String(Math.floor(1000 + Math.random() * 9000));
        job.arrivalCodeExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
        job.arrivalAttempts = 0;
        await job.save();

        res.json({
            message: 'New arrival code generated',
            arrivalCode: job.arrivalCode,
            arrivalCodeExpiry: job.arrivalCodeExpiry
        });
    } catch (err) {
        console.error('[Jobs] Generate code error:', err.message);
        res.status(500).json({ message: 'Failed to generate arrival code' });
    }
});

// POST /api/jobs/:id/verify-code — Provider verifies arrival code
router.post('/:id/verify-code', protect, providerOnly, async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        const quote = await Quote.findOne({ jobId: job._id, providerId: req.user._id, status: 'Accepted' });
        if (!quote) {
            return res.status(403).json({ message: 'You do not have an accepted quote for this job' });
        }

        if (job.status !== 'In Progress') {
            return res.status(400).json({ message: 'Job is not currently in progress' });
        }

        // Lockout after 3 failed attempts
        if (job.arrivalAttempts >= 3) {
            return res.status(429).json({ message: 'Maximum verification attempts reached. Ask the customer to regenerate the code.' });
        }

        // Expiry check
        if (!job.arrivalCode || !job.arrivalCodeExpiry || new Date() > job.arrivalCodeExpiry) {
            return res.status(400).json({ message: 'Arrival code has expired. Ask the customer to regenerate it.' });
        }

        const { code } = req.body;
        if (!code || !/^\d{4}$/.test(String(code))) {
            return res.status(400).json({ message: 'Please provide a valid 4-digit code' });
        }

        if (String(code) !== job.arrivalCode) {
            job.arrivalAttempts += 1;
            await job.save();
            const remaining = 3 - job.arrivalAttempts;
            return res.status(400).json({
                message: remaining > 0
                    ? `Incorrect code. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`
                    : 'Maximum attempts reached. Ask the customer to regenerate the code.',
                attemptsRemaining: remaining
            });
        }

        // Code correct — update job status
        job.status = 'Provider On Site';
        job.arrivedAt = new Date();
        job.arrivalCode = null;
        job.arrivalAttempts = 0;
        await job.save();

        await Message.createSystemMessage(
            job._id,
            'Provider has arrived and verified their identity. Job is now in progress on site.'
        );

        res.json({
            message: 'Arrival verified successfully',
            jobStatus: 'Provider On Site',
            arrivedAt: job.arrivedAt
        });
    } catch (err) {
        console.error('[Jobs] Verify code error:', err.message);
        res.status(500).json({ message: 'Failed to verify arrival code' });
    }
});

// PUT /api/jobs/:id/mark-complete — Provider marks job as complete
router.put('/:id/mark-complete', protect, providerOnly, async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        const quote = await Quote.findOne({ jobId: job._id, providerId: req.user._id, status: 'Accepted' });
        if (!quote) {
            return res.status(403).json({ message: 'You do not have an accepted quote for this job' });
        }

        if (job.status !== 'In Progress' && job.status !== 'Provider On Site') {
            return res.status(400).json({ message: 'Only jobs in progress can be marked as complete' });
        }

        job.status = 'Completed - Pending Confirmation';
        await job.save();

        // Set auto-release timer (48 hours)
        const payment = await Payment.findOne({ jobId: job._id, status: 'successful', escrowStatus: 'held' });
        if (payment) {
            payment.autoReleaseAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
            await payment.save();
        }

        // System message
        await Message.createSystemMessage(job._id, 'Provider has marked the job complete. Please confirm to release payment.');

        res.json({
            message: 'Job marked as complete. Awaiting customer confirmation.',
            jobStatus: 'Completed - Pending Confirmation',
            autoReleaseAt: payment ? payment.autoReleaseAt : null
        });
    } catch (err) {
        console.error('[Jobs] Mark complete error:', err.message);
        res.status(500).json({ message: 'Failed to mark job as complete' });
    }
});

// PUT /api/jobs/:id/confirm-complete — Customer confirms job completion
router.put('/:id/confirm-complete', protect, customerOnly, async (req, res) => {
    try {
        const job = await Job.findOne({ _id: req.params.id, customerId: req.user._id });
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.status !== 'Completed - Pending Confirmation') {
            return res.status(400).json({ message: 'Job is not pending completion confirmation' });
        }

        // Release escrow
        const payment = await Payment.findOne({ jobId: job._id, status: 'successful' });
        let payout = null;
        if (payment && payment.escrowStatus === 'held') {
            payment.escrowStatus = 'released';
            payment.releasedAt = new Date();
            payment.escrowReleasedAt = new Date();
            payment.autoReleaseAt = null;
            await payment.save();

            // Create payout record
            payout = await Payout.createFromRelease(payment, 'customer_confirmed');
        }

        job.status = 'Completed';
        await job.save();

        // System message
        await Message.createSystemMessage(job._id, 'Job completed — chat is now archived. Thank you for using TradeConnect!');

        res.json({
            message: 'Job completed! Payment has been released to the provider.',
            jobStatus: 'Completed',
            providerAmount: payment ? payment.providerAmount : 0,
            commissionAmount: payment ? payment.commissionAmount : 0,
            totalAmount: payment ? payment.totalAmount : 0,
            payoutId: payout ? payout._id : null,
            payoutReference: payout ? payout.referenceNumber : null
        });
    } catch (err) {
        console.error('[Jobs] Confirm complete error:', err.message);
        res.status(500).json({ message: 'Failed to confirm completion' });
    }
});

// POST /api/jobs/:id/dispute — Customer disputes a job
router.post('/:id/dispute', protect, customerOnly, async (req, res) => {
    try {
        const job = await Job.findOne({ _id: req.params.id, customerId: req.user._id });
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.status !== 'Completed - Pending Confirmation' && job.status !== 'In Progress') {
            return res.status(400).json({ message: 'Cannot dispute a job with status: ' + job.status });
        }

        const { reason } = req.body;
        if (!reason || !reason.trim()) {
            return res.status(400).json({ message: 'Please provide a reason for the dispute', field: 'disputeReason' });
        }

        if (reason.trim().length > 2000) {
            return res.status(400).json({ message: 'Dispute reason cannot exceed 2000 characters', field: 'disputeReason' });
        }

        const payment = await Payment.findOne({ jobId: job._id, status: 'successful' });
        if (!payment) {
            return res.status(400).json({ message: 'No payment found for this job' });
        }

        if (payment.disputeStatus === 'open') {
            return res.status(400).json({ message: 'A dispute is already open for this job' });
        }

        payment.disputeStatus = 'open';
        payment.disputeReason = reason.trim();
        payment.escrowStatus = 'disputed';
        payment.autoReleaseAt = null; // Stop auto-release
        await payment.save();

        res.json({
            message: 'Dispute submitted. Our team will review and get back to you.',
            disputeStatus: 'open'
        });
    } catch (err) {
        console.error('[Jobs] Dispute error:', err.message);
        res.status(500).json({ message: 'Failed to submit dispute' });
    }
});

module.exports = router;
