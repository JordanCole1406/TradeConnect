const express = require('express');
const ProviderProfile = require('../models/ProviderProfile');
const VerificationRequest = require('../models/VerificationRequest');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// GET /api/providers/search
router.get('/search', async (req, res) => {
    try {
        const { category, city, area, minRating, verifiedOnly, minCalloutFee, maxCalloutFee } = req.query;

        if (!category) {
            return res.status(400).json({ message: 'Category is required' });
        }

        // Build query
        const query = {
            categories: category,
            available: true
        };

        // Location filter: match city or area in serviceAreas
        if (city || area) {
            const locationSearch = city || area;
            query.serviceAreas = { $regex: locationSearch, $options: 'i' };
        }

        // Rating filter
        if (minRating) {
            const rating = parseFloat(minRating);
            if (!isNaN(rating) && rating > 0) {
                query.rating = { $gte: rating };
            }
        }

        // Callout fee range
        if (minCalloutFee || maxCalloutFee) {
            query.calloutFee = {};
            if (minCalloutFee) {
                const min = parseFloat(minCalloutFee);
                if (!isNaN(min)) query.calloutFee.$gte = min;
            }
            if (maxCalloutFee) {
                const max = parseFloat(maxCalloutFee);
                if (!isNaN(max)) query.calloutFee.$lte = max;
            }
            if (Object.keys(query.calloutFee).length === 0) delete query.calloutFee;
        }

        let providers = await ProviderProfile.find(query)
            .select('userId fullName businessName tradeSpecialty categories calloutFee rating reviewCount available avgResponseTime bio profilePicture serviceAreas yearsExperience')
            .sort({ rating: -1, reviewCount: -1 })
            .limit(50);

        // Get verification status for all providers
        const providerUserIds = providers.map(p => p.userId);
        const verifications = await VerificationRequest.find({
            providerId: { $in: providerUserIds },
            status: 'Verified'
        }).select('providerId status');

        const verifiedSet = new Set(verifications.map(v => v.providerId.toString()));

        // Filter by verified only if requested
        let results = providers.map(p => ({
            _id: p._id,
            userId: p.userId,
            fullName: p.fullName,
            businessName: p.businessName,
            tradeSpecialty: p.tradeSpecialty,
            categories: p.categories,
            calloutFee: p.calloutFee,
            rating: p.rating,
            reviewCount: p.reviewCount,
            available: p.available,
            avgResponseTime: p.avgResponseTime,
            bio: p.bio,
            profilePicture: p.profilePicture,
            serviceAreas: p.serviceAreas,
            yearsExperience: p.yearsExperience,
            isVerified: verifiedSet.has(p.userId.toString())
        }));

        if (verifiedOnly === 'true') {
            results = results.filter(p => p.isVerified);
        }

        res.json({ providers: results });
    } catch (err) {
        console.error('[ProviderSearch] Error:', err.message);
        res.status(500).json({ message: 'Failed to search providers' });
    }
});

module.exports = router;
