const express = require('express');
const ProviderProfile = require('../models/ProviderProfile');
const { protect } = require('../middleware/auth');
const { providerOnly } = require('../middleware/providerOnly');

const router = express.Router();

// All routes require auth + provider role
router.use(protect, providerOnly);

// GET /api/provider/profile
router.get('/profile', async (req, res) => {
    try {
        let profile = await ProviderProfile.findOne({ userId: req.user._id });

        if (!profile) {
            return res.json({
                profile: {
                    fullName: req.user.name || '',
                    phone: '',
                    email: req.user.email,
                    profilePicture: '',
                    businessName: '',
                    tradeSpecialty: '',
                    yearsExperience: 0,
                    calloutFee: 0,
                    serviceAreas: [],
                    bio: '',
                    categories: [],
                    available: true,
                    certifications: [],
                    avgResponseTime: 'N/A',
                    rating: 0,
                    reviewCount: 0
                }
            });
        }

        res.json({
            profile: {
                fullName: profile.fullName,
                phone: profile.phone,
                email: req.user.email,
                profilePicture: profile.profilePicture,
                businessName: profile.businessName,
                tradeSpecialty: profile.tradeSpecialty,
                yearsExperience: profile.yearsExperience,
                calloutFee: profile.calloutFee,
                serviceAreas: profile.serviceAreas,
                bio: profile.bio,
                categories: profile.categories,
                available: profile.available,
                certifications: profile.certifications.map(c => ({
                    _id: c._id,
                    name: c.name,
                    fileData: c.fileData,
                    fileType: c.fileType,
                    issueDate: c.issueDate,
                    expiryDate: c.expiryDate,
                    status: c.status
                })),
                avgResponseTime: profile.avgResponseTime,
                rating: profile.rating,
                reviewCount: profile.reviewCount
            }
        });
    } catch (err) {
        console.error('[Provider] Get profile error:', err.message);
        res.status(500).json({ message: 'Failed to load profile' });
    }
});

// PUT /api/provider/profile
router.put('/profile', async (req, res) => {
    try {
        const {
            fullName, phone, profilePicture, businessName,
            tradeSpecialty, yearsExperience, calloutFee,
            serviceAreas, bio, categories, available, certifications
        } = req.body;

        // Validate required fields
        if (!fullName || !fullName.trim()) {
            return res.status(400).json({ message: 'Full name is required', field: 'fullName' });
        }

        if (!phone || !phone.trim()) {
            return res.status(400).json({ message: 'Phone number is required', field: 'phone' });
        }

        if (!/^[\d\s\-+().]{7,20}$/.test(phone.trim())) {
            return res.status(400).json({ message: 'Invalid phone number format', field: 'phone' });
        }

        if (!categories || !Array.isArray(categories) || categories.length === 0) {
            return res.status(400).json({ message: 'Select at least one service category', field: 'categories' });
        }

        if (calloutFee === undefined || calloutFee === null || calloutFee === '' || Number(calloutFee) < 0) {
            return res.status(400).json({ message: 'Callout fee must be a positive number', field: 'calloutFee' });
        }

        if (!bio || !bio.trim()) {
            return res.status(400).json({ message: 'Bio/description is required', field: 'bio' });
        }

        // Validate profile picture size
        if (profilePicture && profilePicture.length > 500000) {
            return res.status(400).json({ message: 'Profile picture too large. Please use a smaller image.', field: 'profilePicture' });
        }

        // Validate certifications
        const cleanCerts = [];
        if (certifications && Array.isArray(certifications)) {
            for (const cert of certifications) {
                if (!cert.name || !cert.name.trim()) continue;

                if (cert.fileData && cert.fileData.length > 1000000) {
                    return res.status(400).json({
                        message: 'Certification file too large (max 1MB each)',
                        field: 'certifications'
                    });
                }

                cleanCerts.push({
                    name: cert.name.trim(),
                    fileData: cert.fileData || '',
                    fileType: cert.fileType || '',
                    issueDate: cert.issueDate || null,
                    expiryDate: cert.expiryDate || null,
                    status: cert.status || 'Pending Verification'
                });
            }
        }

        const profileData = {
            fullName: fullName.trim(),
            phone: phone.trim(),
            profilePicture: profilePicture || '',
            businessName: (businessName || '').trim(),
            tradeSpecialty: (tradeSpecialty || '').trim(),
            yearsExperience: Math.max(0, parseInt(yearsExperience) || 0),
            calloutFee: Math.max(0, parseFloat(calloutFee) || 0),
            serviceAreas: Array.isArray(serviceAreas) ? serviceAreas.map(a => a.trim()).filter(Boolean) : [],
            bio: bio.trim(),
            categories: categories.filter(Boolean),
            available: available !== false,
            certifications: cleanCerts
        };

        const profile = await ProviderProfile.findOneAndUpdate(
            { userId: req.user._id },
            { ...profileData, userId: req.user._id },
            { new: true, upsert: true, runValidators: true }
        );

        res.json({
            message: 'Profile updated successfully',
            profile: {
                fullName: profile.fullName,
                phone: profile.phone,
                email: req.user.email,
                profilePicture: profile.profilePicture,
                businessName: profile.businessName,
                tradeSpecialty: profile.tradeSpecialty,
                yearsExperience: profile.yearsExperience,
                calloutFee: profile.calloutFee,
                serviceAreas: profile.serviceAreas,
                bio: profile.bio,
                categories: profile.categories,
                available: profile.available,
                certifications: profile.certifications.map(c => ({
                    _id: c._id,
                    name: c.name,
                    fileData: c.fileData,
                    fileType: c.fileType,
                    issueDate: c.issueDate,
                    expiryDate: c.expiryDate,
                    status: c.status
                })),
                avgResponseTime: profile.avgResponseTime,
                rating: profile.rating,
                reviewCount: profile.reviewCount
            }
        });
    } catch (err) {
        console.error('[Provider] Update profile error:', err.message);
        res.status(500).json({ message: 'Failed to update profile' });
    }
});

module.exports = router;
