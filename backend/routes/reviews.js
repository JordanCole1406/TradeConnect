const express = require('express');
const Review = require('../models/Review');
const RatingAlert = require('../models/RatingAlert');
const ProviderProfile = require('../models/ProviderProfile');
const Job = require('../models/Job');
const Payment = require('../models/Payment');
const Quote = require('../models/Quote');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { providerOnly } = require('../middleware/providerOnly');

const router = express.Router();

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// ─── Helper: recalculate rating and check thresholds ────────────────────────

async function checkRatingThreshold(providerId) {
    try {
        const [aggResult] = await Review.aggregate([
            { $match: { reviewedUserId: providerId, reviewerRole: 'customer' } },
            { $group: { _id: null, avg: { $avg: '$overallRating' }, count: { $sum: 1 } } }
        ]);

        const count = aggResult ? aggResult.count : 0;
        const avgRating = aggResult ? Math.round(aggResult.avg * 10) / 10 : 0;

        const baseUpdate = { currentRating: avgRating, reviewCount: count };

        if (count < 5) {
            // Not enough reviews — keep good standing, ensure not suspended by rating
            await RatingAlert.findOneAndUpdate(
                { providerId },
                { ...baseUpdate, thresholdStatus: 'good' },
                { upsert: true, new: true }
            );
            // Do NOT touch isSuspended here — may be suspended for other reasons
            return;
        }

        const existing = await RatingAlert.findOne({ providerId });
        let update = { ...baseUpdate };

        if (avgRating >= 3.0) {
            update.thresholdStatus = 'good';
            update.isProbation = false;
            // Reinstate if was auto-suspended for rating only
            if (existing && existing.thresholdStatus === 'suspended') {
                await User.findByIdAndUpdate(providerId, { isSuspended: false });
            }
        } else if (avgRating >= 2.5) {
            update.thresholdStatus = 'warning';
            if (!existing || existing.thresholdStatus === 'good') {
                // First time hitting warning — set grace period
                const now = new Date();
                update.warningIssuedAt = now;
                update.gracePeriodEndsAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
                update.appealStatus = 'none';
            }
            // Ensure provider is not suspended (still in warning tier)
            await User.findByIdAndUpdate(providerId, { isSuspended: false });
        } else {
            // Below 2.5 — suspend
            update.thresholdStatus = 'suspended';
            if (!existing || existing.thresholdStatus !== 'suspended') {
                update.suspendedAt = new Date();
                update.appealStatus = 'none';
            }
            await User.findByIdAndUpdate(providerId, { isSuspended: true });
        }

        await RatingAlert.findOneAndUpdate(
            { providerId },
            update,
            { upsert: true, new: true }
        );
    } catch (err) {
        console.error('[Reviews] checkRatingThreshold error:', err.message);
    }
}

// ─── POST /api/reviews/submit ─────────────────────────────────────────────────
router.post('/submit', protect, async (req, res) => {
    try {
        const { jobId, overallRating, categoryRatings = {}, reviewText = '', wouldHireAgain, photos = [] } = req.body;

        if (!jobId) return res.status(400).json({ message: 'jobId is required' });

        const rating = Number(overallRating);
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Overall rating must be between 1 and 5' });
        }

        // Job must be Completed
        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: 'Job not found' });
        if (job.status !== 'Completed') {
            return res.status(400).json({ message: 'Reviews are only available after a job is completed' });
        }

        // Payment must be confirmed and escrow released
        const payment = await Payment.findOne({ jobId, status: 'successful', escrowStatus: 'released' });
        if (!payment) {
            return res.status(400).json({ message: 'Reviews are only unlocked after payment has been confirmed and released' });
        }

        // Enforce 7-day review window
        const referenceDate = payment.releasedAt || job.updatedAt;
        if (Date.now() - new Date(referenceDate).getTime() > SEVEN_DAYS_MS) {
            return res.status(400).json({ message: 'The review window has closed (7 days after job completion)' });
        }

        // Resolve who is being reviewed
        let reviewedUserId;
        if (req.user.userType === 'customer') {
            // Customer reviews the provider
            const quote = await Quote.findOne({ jobId, status: 'Accepted' });
            if (!quote) return res.status(400).json({ message: 'No accepted quote found for this job' });
            reviewedUserId = quote.providerId;
        } else {
            // Provider reviews the customer
            reviewedUserId = job.customerId;
        }

        // One review per job per user
        const existing = await Review.findOne({ jobId, reviewerId: req.user._id });
        if (existing) {
            return res.status(409).json({ message: 'You have already reviewed this job' });
        }

        // Validate text length
        if (reviewText && reviewText.trim().length > 500) {
            return res.status(400).json({ message: 'Review cannot exceed 500 characters' });
        }

        // Validate photos
        if (!Array.isArray(photos) || photos.length > 3) {
            return res.status(400).json({ message: 'Maximum 3 photos allowed' });
        }

        // Sanitise category ratings (only accept 1-5 integers)
        const sanitisedCategories = {};
        const validCats = ['professionalism', 'qualityOfWork', 'timeliness', 'communication', 'valueForMoney',
            'clearCommunication', 'paymentOnTime', 'respectful', 'accurateDescription'];
        for (const key of validCats) {
            if (categoryRatings[key] !== undefined && categoryRatings[key] !== null) {
                const val = Number(categoryRatings[key]);
                if (val >= 1 && val <= 5) sanitisedCategories[key] = Math.round(val);
            }
        }

        const review = await Review.create({
            jobId,
            reviewerId: req.user._id,
            reviewedUserId,
            reviewerRole: req.user.userType,
            overallRating: rating,
            categoryRatings: sanitisedCategories,
            reviewText: reviewText.trim(),
            wouldHireAgain: wouldHireAgain === true || wouldHireAgain === false ? wouldHireAgain : null,
            photos: photos.map(p => ({ data: p.data || '', type: p.type || '' })),
            jobCategory: job.category || ''
        });

        // Recalculate provider rating and check thresholds
        if (req.user.userType === 'customer') {
            const [aggResult] = await Review.aggregate([
                { $match: { reviewedUserId: reviewedUserId, reviewerRole: 'customer' } },
                { $group: { _id: null, avg: { $avg: '$overallRating' }, count: { $sum: 1 } } }
            ]);
            const newAvg = aggResult ? Math.round(aggResult.avg * 10) / 10 : 0;
            const newCount = aggResult ? aggResult.count : 0;
            await ProviderProfile.findOneAndUpdate(
                { userId: reviewedUserId },
                { rating: newAvg, reviewCount: newCount }
            );
            await checkRatingThreshold(reviewedUserId);
        }

        res.status(201).json({ message: 'Review submitted successfully', reviewId: review._id });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'You have already reviewed this job' });
        }
        console.error('[Reviews] Submit error:', err.message);
        res.status(500).json({ message: 'Failed to submit review' });
    }
});

// ─── GET /api/reviews/job/:jobId ─────────────────────────────────────────────
router.get('/job/:jobId', protect, async (req, res) => {
    try {
        const reviews = await Review.find({ jobId: req.params.jobId })
            .populate('reviewerId', 'name')
            .sort({ createdAt: -1 });

        const myReview = reviews.find(r =>
            r.reviewerId && r.reviewerId._id.toString() === req.user._id.toString()
        );

        res.json({ reviews, myReview: !!myReview });
    } catch (err) {
        console.error('[Reviews] Get job reviews error:', err.message);
        res.status(500).json({ message: 'Failed to load reviews' });
    }
});

// ─── GET /api/reviews/user/:userId ───────────────────────────────────────────
// Public — shows reviews for a provider/customer profile
router.get('/user/:userId', async (req, res) => {
    try {
        const { sort = 'recent', page = 1, limit = 10 } = req.query;
        const userId = req.params.userId;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        let sortOption = { createdAt: -1 };
        if (sort === 'highest') sortOption = { overallRating: -1, createdAt: -1 };
        if (sort === 'lowest') sortOption = { overallRating: 1, createdAt: -1 };

        const [reviews, aggResult] = await Promise.all([
            Review.find({ reviewedUserId: userId, reviewerRole: 'customer' })
                .populate('reviewerId', 'name')
                .sort(sortOption)
                .skip(skip)
                .limit(parseInt(limit)),
            Review.aggregate([
                { $match: { reviewedUserId: new (require('mongoose').Types.ObjectId)(userId), reviewerRole: 'customer' } },
                {
                    $group: {
                        _id: null,
                        avg: { $avg: '$overallRating' },
                        total: { $sum: 1 },
                        s1: { $sum: { $cond: [{ $eq: ['$overallRating', 1] }, 1, 0] } },
                        s2: { $sum: { $cond: [{ $eq: ['$overallRating', 2] }, 1, 0] } },
                        s3: { $sum: { $cond: [{ $eq: ['$overallRating', 3] }, 1, 0] } },
                        s4: { $sum: { $cond: [{ $eq: ['$overallRating', 4] }, 1, 0] } },
                        s5: { $sum: { $cond: [{ $eq: ['$overallRating', 5] }, 1, 0] } }
                    }
                }
            ])
        ]);

        const stats = aggResult[0] || { avg: 0, total: 0, s1: 0, s2: 0, s3: 0, s4: 0, s5: 0 };
        const total = stats.total;

        // Format reviewer name as "FirstName L." for privacy
        const formattedReviews = reviews.map(r => {
            const reviewerName = r.reviewerId && r.reviewerId.name ? r.reviewerId.name : 'Customer';
            const parts = reviewerName.trim().split(/\s+/);
            const firstName = parts[0] || 'Customer';
            const lastInitial = parts.length > 1 ? parts[parts.length - 1].charAt(0).toUpperCase() + '.' : '';
            return {
                _id: r._id,
                reviewerName: lastInitial ? `${firstName} ${lastInitial}` : firstName,
                overallRating: r.overallRating,
                categoryRatings: r.categoryRatings,
                reviewText: r.reviewText,
                wouldHireAgain: r.wouldHireAgain,
                photos: r.photos,
                jobCategory: r.jobCategory,
                responseText: r.responseText,
                responseAt: r.responseAt,
                createdAt: r.createdAt
            };
        });

        res.json({
            reviews: formattedReviews,
            total,
            avgRating: Math.round((stats.avg || 0) * 10) / 10,
            distribution: { 1: stats.s1, 2: stats.s2, 3: stats.s3, 4: stats.s4, 5: stats.s5 },
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit))
        });
    } catch (err) {
        console.error('[Reviews] Get user reviews error:', err.message);
        res.status(500).json({ message: 'Failed to load reviews' });
    }
});

// ─── POST /api/reviews/:reviewId/respond ─────────────────────────────────────
router.post('/:reviewId/respond', protect, async (req, res) => {
    try {
        const review = await Review.findById(req.params.reviewId);
        if (!review) return res.status(404).json({ message: 'Review not found' });

        if (review.reviewedUserId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'You can only respond to reviews about you' });
        }

        if (review.responseText) {
            return res.status(400).json({ message: 'You have already responded to this review' });
        }

        const { responseText } = req.body;
        if (!responseText || !responseText.trim()) {
            return res.status(400).json({ message: 'Response text is required' });
        }
        if (responseText.trim().length > 300) {
            return res.status(400).json({ message: 'Response cannot exceed 300 characters' });
        }

        review.responseText = responseText.trim();
        review.responseAt = new Date();
        await review.save();

        res.json({ message: 'Response submitted successfully' });
    } catch (err) {
        console.error('[Reviews] Respond error:', err.message);
        res.status(500).json({ message: 'Failed to submit response' });
    }
});

module.exports = router;
module.exports.checkRatingThreshold = checkRatingThreshold;
