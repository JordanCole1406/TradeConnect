const express = require('express');
const Job = require('../models/Job');
const Quote = require('../models/Quote');
const { protect } = require('../middleware/auth');
const { customerOnly } = require('../middleware/customerOnly');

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

module.exports = router;
