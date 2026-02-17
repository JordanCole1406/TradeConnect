const express = require('express');
const CustomerProfile = require('../models/CustomerProfile');
const { protect } = require('../middleware/auth');
const { customerOnly } = require('../middleware/customerOnly');

const router = express.Router();

// All routes require auth + customer role
router.use(protect, customerOnly);

// GET /api/customer/profile
router.get('/profile', async (req, res) => {
    try {
        let profile = await CustomerProfile.findOne({ userId: req.user._id });

        if (!profile) {
            // Return default empty profile
            return res.json({
                profile: {
                    fullName: req.user.name || '',
                    phone: '',
                    email: req.user.email,
                    profilePicture: '',
                    address: {
                        street: '',
                        suburb: '',
                        city: '',
                        province: '',
                        postalCode: '',
                        country: 'South Africa'
                    }
                }
            });
        }

        res.json({
            profile: {
                fullName: profile.fullName,
                phone: profile.phone,
                email: req.user.email,
                profilePicture: profile.profilePicture,
                address: profile.address
            }
        });
    } catch (err) {
        console.error('[Customer] Get profile error:', err.message);
        res.status(500).json({ message: 'Failed to load profile' });
    }
});

// PUT /api/customer/profile
router.put('/profile', async (req, res) => {
    try {
        const { fullName, phone, profilePicture, address } = req.body;

        // Validate required fields
        if (!fullName || !fullName.trim()) {
            return res.status(400).json({ message: 'Full name is required', field: 'fullName' });
        }

        if (!phone || !phone.trim()) {
            return res.status(400).json({ message: 'Phone number is required', field: 'phone' });
        }

        // Validate phone format
        if (!/^[\d\s\-+().]{7,20}$/.test(phone.trim())) {
            return res.status(400).json({ message: 'Invalid phone number format', field: 'phone' });
        }

        // Validate address required fields
        if (!address || !address.street || !address.street.trim()) {
            return res.status(400).json({ message: 'Street address is required', field: 'street' });
        }
        if (!address.city || !address.city.trim()) {
            return res.status(400).json({ message: 'City is required', field: 'city' });
        }
        if (!address.province || !address.province.trim()) {
            return res.status(400).json({ message: 'Province is required', field: 'province' });
        }
        if (!address.postalCode || !address.postalCode.trim()) {
            return res.status(400).json({ message: 'Postal code is required', field: 'postalCode' });
        }

        // Limit profile picture size (base64 data URLs can be large)
        if (profilePicture && profilePicture.length > 500000) {
            return res.status(400).json({ message: 'Profile picture too large. Please use a smaller image.', field: 'profilePicture' });
        }

        const profileData = {
            fullName: fullName.trim(),
            phone: phone.trim(),
            profilePicture: profilePicture || '',
            address: {
                street: (address.street || '').trim(),
                suburb: (address.suburb || '').trim(),
                city: (address.city || '').trim(),
                province: (address.province || '').trim(),
                postalCode: (address.postalCode || '').trim(),
                country: (address.country || 'South Africa').trim()
            }
        };

        const profile = await CustomerProfile.findOneAndUpdate(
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
                address: profile.address
            }
        });
    } catch (err) {
        console.error('[Customer] Update profile error:', err.message);
        res.status(500).json({ message: 'Failed to update profile' });
    }
});

module.exports = router;
