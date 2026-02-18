const express = require('express');
const Quote = require('../models/Quote');
const Job = require('../models/Job');
const ProviderProfile = require('../models/ProviderProfile');
const VerificationRequest = require('../models/VerificationRequest');
const CommissionConfig = require('../models/CommissionConfig');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');
const { providerOnly } = require('../middleware/providerOnly');
const { customerOnly } = require('../middleware/customerOnly');
const { verifiedProvider } = require('../middleware/verifiedProvider');

const router = express.Router();

// ==========================================
// PROVIDER ENDPOINTS
// ==========================================

// GET /api/quotes/available-jobs
router.get('/available-jobs', protect, providerOnly, verifiedProvider, async (req, res) => {
    try {
        const provider = await ProviderProfile.findOne({ userId: req.user._id })
            .select('categories serviceAreas');

        if (!provider || !provider.categories || provider.categories.length === 0) {
            return res.json({ jobs: [] });
        }

        // Find jobs the provider has already quoted on
        const existingQuotes = await Quote.find({ providerId: req.user._id })
            .select('jobId');
        const quotedJobIds = existingQuotes.map(q => q.jobId);

        // Build query: Open jobs in provider's categories, not already quoted
        const query = {
            status: 'Open',
            category: { $in: provider.categories },
            _id: { $nin: quotedJobIds }
        };

        // Optional location filter
        const { location } = req.query;
        if (location) {
            query['location.city'] = { $regex: location, $options: 'i' };
        }

        const jobs = await Job.find(query)
            .select('-photos.data')
            .sort({ createdAt: -1 })
            .limit(50);

        // Sort by urgency priority
        const urgencyOrder = { 'Emergency': 0, 'Within 24hrs': 1, 'Within a Week': 2, 'Flexible': 3 };
        const sorted = jobs.sort((a, b) => {
            const ua = urgencyOrder[a.urgency] !== undefined ? urgencyOrder[a.urgency] : 4;
            const ub = urgencyOrder[b.urgency] !== undefined ? urgencyOrder[b.urgency] : 4;
            if (ua !== ub) return ua - ub;
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        // Get quote counts for each job
        const jobIds = sorted.map(j => j._id);
        const quoteCounts = await Quote.aggregate([
            { $match: { jobId: { $in: jobIds }, status: { $ne: 'Withdrawn' } } },
            { $group: { _id: '$jobId', count: { $sum: 1 } } }
        ]);
        const quoteCountMap = {};
        quoteCounts.forEach(qc => { quoteCountMap[qc._id.toString()] = qc.count; });

        res.json({
            jobs: sorted.map(j => ({
                _id: j._id,
                category: j.category,
                title: j.title,
                description: j.description,
                urgency: j.urgency,
                preferredDate: j.preferredDate,
                location: j.location,
                budgetMin: j.budgetMin,
                budgetMax: j.budgetMax,
                photoCount: j.photos ? j.photos.length : 0,
                quoteCount: quoteCountMap[j._id.toString()] || 0,
                createdAt: j.createdAt
            }))
        });
    } catch (err) {
        console.error('[Quotes] Available jobs error:', err.message);
        res.status(500).json({ message: 'Failed to load available jobs' });
    }
});

// POST /api/quotes/submit
router.post('/submit', protect, providerOnly, verifiedProvider, async (req, res) => {
    try {
        const { jobId, calloutFee, labourCost, materialsCost, estimatedDuration, availableDate, notes, expiresAt } = req.body;

        if (!jobId) {
            return res.status(400).json({ message: 'Job ID is required', field: 'jobId' });
        }

        // Verify job exists and is Open
        const job = await Job.findById(jobId).select('customerId status category');
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }
        if (job.status !== 'Open') {
            return res.status(400).json({ message: 'This job is no longer accepting quotes' });
        }

        // Check for duplicate quote
        const existingQuote = await Quote.findOne({ jobId, providerId: req.user._id });
        if (existingQuote) {
            return res.status(400).json({ message: 'You have already submitted a quote for this job' });
        }

        // Validate pricing
        const parsedCallout = parseFloat(calloutFee);
        const parsedLabour = parseFloat(labourCost);
        const parsedMaterials = parseFloat(materialsCost) || 0;

        if (isNaN(parsedCallout) || parsedCallout < 0) {
            return res.status(400).json({ message: 'Valid callout fee is required', field: 'quoteCalloutFee' });
        }
        if (isNaN(parsedLabour) || parsedLabour < 0) {
            return res.status(400).json({ message: 'Valid labour cost is required', field: 'quoteLabourCost' });
        }
        if (isNaN(parsedMaterials) || parsedMaterials < 0) {
            return res.status(400).json({ message: 'Materials cost cannot be negative', field: 'quoteMaterialsCost' });
        }

        const totalAmount = parsedCallout + parsedLabour + parsedMaterials;

        if (!estimatedDuration || !estimatedDuration.trim()) {
            return res.status(400).json({ message: 'Estimated duration is required', field: 'quoteEstimatedDuration' });
        }

        if (!availableDate) {
            return res.status(400).json({ message: 'Available date is required', field: 'quoteAvailableDate' });
        }

        const parsedAvailableDate = new Date(availableDate);
        if (isNaN(parsedAvailableDate.getTime())) {
            return res.status(400).json({ message: 'Invalid available date', field: 'quoteAvailableDate' });
        }

        let parsedExpiresAt;
        if (expiresAt) {
            parsedExpiresAt = new Date(expiresAt);
            if (isNaN(parsedExpiresAt.getTime())) {
                parsedExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            }
        } else {
            parsedExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        }

        const cleanNotes = notes ? notes.trim().substring(0, 1000) : '';

        // Calculate estimated commission
        const commissionRate = await CommissionConfig.getCurrentRate();
        const estimatedCommission = Math.round(totalAmount * commissionRate * 100) / 100;
        const providerNetAmount = Math.round((totalAmount - estimatedCommission) * 100) / 100;

        const quote = new Quote({
            jobId,
            providerId: req.user._id,
            customerId: job.customerId,
            calloutFee: parsedCallout,
            labourCost: parsedLabour,
            materialsCost: parsedMaterials,
            totalAmount,
            estimatedCommission,
            estimatedCommissionRate: commissionRate,
            providerNetAmount,
            estimatedDuration: estimatedDuration.trim(),
            availableDate: parsedAvailableDate,
            notes: cleanNotes,
            expiresAt: parsedExpiresAt
        });

        await quote.save();

        res.status(201).json({
            message: 'Quote submitted successfully',
            quote: {
                _id: quote._id,
                jobId: quote.jobId,
                calloutFee: quote.calloutFee,
                labourCost: quote.labourCost,
                materialsCost: quote.materialsCost,
                totalAmount: quote.totalAmount,
                estimatedCommission: quote.estimatedCommission,
                estimatedCommissionRate: quote.estimatedCommissionRate,
                providerNetAmount: quote.providerNetAmount,
                estimatedDuration: quote.estimatedDuration,
                availableDate: quote.availableDate,
                notes: quote.notes,
                expiresAt: quote.expiresAt,
                status: quote.status,
                createdAt: quote.createdAt
            }
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ message: 'You have already submitted a quote for this job' });
        }
        console.error('[Quotes] Submit error:', err.message);
        res.status(500).json({ message: 'Failed to submit quote' });
    }
});

// GET /api/quotes/my-quotes
router.get('/my-quotes', protect, providerOnly, async (req, res) => {
    try {
        const { status } = req.query;
        const filter = { providerId: req.user._id };
        if (status && status !== 'all') {
            filter.status = status;
        }

        const quotes = await Quote.find(filter)
            .sort({ createdAt: -1 });

        // Get job details for each quote
        const jobIds = [...new Set(quotes.map(q => q.jobId.toString()))];
        const jobs = await Job.find({ _id: { $in: jobIds } })
            .select('title category location urgency status');

        const jobMap = {};
        jobs.forEach(j => { jobMap[j._id.toString()] = j; });

        res.json({
            quotes: quotes.map(q => {
                const job = jobMap[q.jobId.toString()];
                return {
                    _id: q._id,
                    jobId: q.jobId,
                    jobTitle: job ? job.title : 'Unknown Job',
                    jobCategory: job ? job.category : '',
                    jobLocation: job ? job.location : {},
                    jobUrgency: job ? job.urgency : '',
                    jobStatus: job ? job.status : '',
                    calloutFee: q.calloutFee,
                    labourCost: q.labourCost,
                    materialsCost: q.materialsCost,
                    totalAmount: q.totalAmount,
                    estimatedCommission: q.estimatedCommission || 0,
                    estimatedCommissionRate: q.estimatedCommissionRate || 0,
                    providerNetAmount: q.providerNetAmount || q.totalAmount,
                    estimatedDuration: q.estimatedDuration,
                    availableDate: q.availableDate,
                    notes: q.notes,
                    expiresAt: q.expiresAt,
                    status: q.status,
                    createdAt: q.createdAt
                };
            })
        });
    } catch (err) {
        console.error('[Quotes] My quotes error:', err.message);
        res.status(500).json({ message: 'Failed to load quotes' });
    }
});

// PUT /api/quotes/:id/withdraw
router.put('/:id/withdraw', protect, providerOnly, async (req, res) => {
    try {
        const quote = await Quote.findOne({ _id: req.params.id, providerId: req.user._id });
        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }
        if (quote.status !== 'Pending') {
            return res.status(400).json({ message: 'Only pending quotes can be withdrawn' });
        }

        quote.status = 'Withdrawn';
        await quote.save();

        res.json({ message: 'Quote withdrawn successfully', status: quote.status });
    } catch (err) {
        console.error('[Quotes] Withdraw error:', err.message);
        res.status(500).json({ message: 'Failed to withdraw quote' });
    }
});

// PUT /api/quotes/:id/edit
router.put('/:id/edit', protect, providerOnly, async (req, res) => {
    try {
        const quote = await Quote.findOne({ _id: req.params.id, providerId: req.user._id });
        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }
        if (quote.status !== 'Pending') {
            return res.status(400).json({ message: 'Only pending quotes can be edited' });
        }

        const { calloutFee, labourCost, materialsCost, estimatedDuration, availableDate, notes, expiresAt } = req.body;

        if (calloutFee !== undefined) {
            const parsed = parseFloat(calloutFee);
            if (isNaN(parsed) || parsed < 0) {
                return res.status(400).json({ message: 'Valid callout fee is required', field: 'quoteCalloutFee' });
            }
            quote.calloutFee = parsed;
        }
        if (labourCost !== undefined) {
            const parsed = parseFloat(labourCost);
            if (isNaN(parsed) || parsed < 0) {
                return res.status(400).json({ message: 'Valid labour cost is required', field: 'quoteLabourCost' });
            }
            quote.labourCost = parsed;
        }
        if (materialsCost !== undefined) {
            const parsed = parseFloat(materialsCost);
            if (isNaN(parsed) || parsed < 0) {
                return res.status(400).json({ message: 'Materials cost cannot be negative', field: 'quoteMaterialsCost' });
            }
            quote.materialsCost = parsed;
        }

        quote.totalAmount = quote.calloutFee + quote.labourCost + quote.materialsCost;

        // Recalculate commission estimates
        const commissionRate = await CommissionConfig.getCurrentRate();
        quote.estimatedCommission = Math.round(quote.totalAmount * commissionRate * 100) / 100;
        quote.estimatedCommissionRate = commissionRate;
        quote.providerNetAmount = Math.round((quote.totalAmount - quote.estimatedCommission) * 100) / 100;

        if (estimatedDuration !== undefined) {
            if (!estimatedDuration.trim()) {
                return res.status(400).json({ message: 'Estimated duration is required', field: 'quoteEstimatedDuration' });
            }
            quote.estimatedDuration = estimatedDuration.trim();
        }
        if (availableDate !== undefined) {
            const parsed = new Date(availableDate);
            if (isNaN(parsed.getTime())) {
                return res.status(400).json({ message: 'Invalid available date', field: 'quoteAvailableDate' });
            }
            quote.availableDate = parsed;
        }
        if (notes !== undefined) {
            quote.notes = notes.trim().substring(0, 1000);
        }
        if (expiresAt !== undefined) {
            const parsed = new Date(expiresAt);
            if (!isNaN(parsed.getTime())) {
                quote.expiresAt = parsed;
            }
        }

        await quote.save();

        res.json({
            message: 'Quote updated successfully',
            quote: {
                _id: quote._id,
                calloutFee: quote.calloutFee,
                labourCost: quote.labourCost,
                materialsCost: quote.materialsCost,
                totalAmount: quote.totalAmount,
                estimatedCommission: quote.estimatedCommission,
                estimatedCommissionRate: quote.estimatedCommissionRate,
                providerNetAmount: quote.providerNetAmount,
                estimatedDuration: quote.estimatedDuration,
                availableDate: quote.availableDate,
                notes: quote.notes,
                expiresAt: quote.expiresAt,
                status: quote.status
            }
        });
    } catch (err) {
        console.error('[Quotes] Edit error:', err.message);
        res.status(500).json({ message: 'Failed to update quote' });
    }
});

// ==========================================
// CUSTOMER ENDPOINTS
// ==========================================

// GET /api/quotes/job/:jobId
router.get('/job/:jobId', protect, customerOnly, async (req, res) => {
    try {
        // Verify customer owns the job
        const job = await Job.findOne({ _id: req.params.jobId, customerId: req.user._id })
            .select('-photos.data');
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        const quotes = await Quote.find({ jobId: req.params.jobId })
            .sort({ createdAt: -1 });

        // Get provider details for each quote
        const providerIds = quotes.map(q => q.providerId);
        const profiles = await ProviderProfile.find({ userId: { $in: providerIds } })
            .select('userId fullName businessName tradeSpecialty rating reviewCount profilePicture');

        const profileMap = {};
        profiles.forEach(p => { profileMap[p.userId.toString()] = p; });

        // Get verification statuses
        const verifications = await VerificationRequest.find({
            providerId: { $in: providerIds },
            status: 'Verified'
        }).select('providerId');
        const verifiedSet = new Set(verifications.map(v => v.providerId.toString()));

        res.json({
            job: {
                _id: job._id,
                title: job.title,
                category: job.category,
                description: job.description,
                urgency: job.urgency,
                location: job.location,
                budgetMin: job.budgetMin,
                budgetMax: job.budgetMax,
                status: job.status,
                createdAt: job.createdAt
            },
            quotes: quotes.map(q => {
                const profile = profileMap[q.providerId.toString()];
                return {
                    _id: q._id,
                    providerId: q.providerId,
                    providerName: profile ? profile.fullName : 'Unknown Provider',
                    businessName: profile ? profile.businessName : '',
                    tradeSpecialty: profile ? profile.tradeSpecialty : '',
                    rating: profile ? profile.rating : 0,
                    reviewCount: profile ? profile.reviewCount : 0,
                    profilePicture: profile ? profile.profilePicture : '',
                    isVerified: verifiedSet.has(q.providerId.toString()),
                    calloutFee: q.calloutFee,
                    labourCost: q.labourCost,
                    materialsCost: q.materialsCost,
                    totalAmount: q.totalAmount,
                    estimatedCommission: q.estimatedCommission || 0,
                    estimatedCommissionRate: q.estimatedCommissionRate || 0,
                    estimatedDuration: q.estimatedDuration,
                    availableDate: q.availableDate,
                    notes: q.notes,
                    expiresAt: q.expiresAt,
                    status: q.status,
                    createdAt: q.createdAt
                };
            })
        });
    } catch (err) {
        console.error('[Quotes] Job quotes error:', err.message);
        res.status(500).json({ message: 'Failed to load quotes' });
    }
});

// PUT /api/quotes/:id/accept
router.put('/:id/accept', protect, customerOnly, async (req, res) => {
    try {
        const quote = await Quote.findById(req.params.id);
        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }

        // Verify customer owns the job
        const job = await Job.findOne({ _id: quote.jobId, customerId: req.user._id });
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (quote.status !== 'Pending') {
            return res.status(400).json({ message: 'Only pending quotes can be accepted' });
        }

        // Accept this quote
        quote.status = 'Accepted';
        await quote.save();

        // Auto-decline all other pending quotes for this job
        await Quote.updateMany(
            { jobId: quote.jobId, _id: { $ne: quote._id }, status: 'Pending' },
            { status: 'Declined', updatedAt: Date.now() }
        );

        // Move job to Awaiting Payment — payment gate before In Progress
        job.status = 'Awaiting Payment';
        await job.save();

        // Create system message to unlock the chat
        await Message.createSystemMessage(quote.jobId, 'Quote accepted — you can now message each other.');

        res.json({
            message: 'Quote accepted. Please complete payment to confirm the job.',
            quote: { _id: quote._id, status: 'Accepted' },
            jobStatus: 'Awaiting Payment',
            quoteDetails: {
                calloutFee: quote.calloutFee,
                labourCost: quote.labourCost,
                materialsCost: quote.materialsCost,
                totalAmount: quote.totalAmount
            }
        });
    } catch (err) {
        console.error('[Quotes] Accept error:', err.message);
        res.status(500).json({ message: 'Failed to accept quote' });
    }
});

// PUT /api/quotes/:id/decline
router.put('/:id/decline', protect, customerOnly, async (req, res) => {
    try {
        const quote = await Quote.findById(req.params.id);
        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }

        // Verify customer owns the job
        const job = await Job.findOne({ _id: quote.jobId, customerId: req.user._id });
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (quote.status !== 'Pending') {
            return res.status(400).json({ message: 'Only pending quotes can be declined' });
        }

        quote.status = 'Declined';
        await quote.save();

        res.json({ message: 'Quote declined', status: quote.status });
    } catch (err) {
        console.error('[Quotes] Decline error:', err.message);
        res.status(500).json({ message: 'Failed to decline quote' });
    }
});

module.exports = router;
