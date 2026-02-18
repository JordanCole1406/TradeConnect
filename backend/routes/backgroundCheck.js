const express = require('express');
const BackgroundCheck = require('../models/BackgroundCheck');
const { protect } = require('../middleware/auth');
const { providerOnly } = require('../middleware/providerOnly');

const router = express.Router();

// Max base64 data size: ~7MB (5MB file × 1.37 base64 overhead)
const MAX_B64_LENGTH = 7 * 1024 * 1024;

// ─── POST /api/background-check/submit ───────────────────────────────────────
router.post('/submit', protect, providerOnly, async (req, res) => {
    try {
        const {
            checkType,
            policeClearanceData,
            policeClearanceType,
            consentSigned,
            employmentHistoryData,
            employmentHistoryType,
            creditCheckData,
            creditCheckType
        } = req.body;

        // Validate required fields
        if (!checkType || !['basic', 'enhanced', 'premium'].includes(checkType)) {
            return res.status(400).json({ message: 'Valid check type is required (basic, enhanced, or premium)' });
        }

        if (!policeClearanceData || !policeClearanceData.trim()) {
            return res.status(400).json({ message: 'Police clearance certificate is required' });
        }

        if (consentSigned !== true) {
            return res.status(400).json({ message: 'You must consent to the background check' });
        }

        if (policeClearanceData.length > MAX_B64_LENGTH) {
            return res.status(400).json({ message: 'Police clearance file is too large (max 5MB)' });
        }

        if (checkType === 'enhanced' || checkType === 'premium') {
            if (!employmentHistoryData || !employmentHistoryData.trim()) {
                return res.status(400).json({ message: 'Employment history document is required for Enhanced checks' });
            }
            if (employmentHistoryData.length > MAX_B64_LENGTH) {
                return res.status(400).json({ message: 'Employment history file is too large (max 5MB)' });
            }
        }

        if (checkType === 'premium') {
            if (!creditCheckData || !creditCheckData.trim()) {
                return res.status(400).json({ message: 'Credit check authorization is required for Premium checks' });
            }
            if (creditCheckData.length > MAX_B64_LENGTH) {
                return res.status(400).json({ message: 'Credit check file is too large (max 5MB)' });
            }
        }

        // If a passed check already exists, archive it to renewal history before overwriting
        const existing = await BackgroundCheck.findOne({ providerId: req.user._id });
        let renewalHistory = existing ? existing.renewalHistory || [] : [];
        if (existing && existing.status === 'passed') {
            renewalHistory = [
                ...renewalHistory,
                {
                    checkDate: existing.submittedAt,
                    expiryDate: existing.expiryDate,
                    result: existing.status,
                    referenceNumber: existing.referenceNumber
                }
            ];
        }

        const updateData = {
            checkType,
            policeClearanceData,
            policeClearanceType: policeClearanceType || '',
            consentSigned: true,
            consentSignedAt: new Date(),
            employmentHistoryData: (checkType === 'enhanced' || checkType === 'premium') ? (employmentHistoryData || '') : '',
            employmentHistoryType: (checkType === 'enhanced' || checkType === 'premium') ? (employmentHistoryType || '') : '',
            creditCheckData: checkType === 'premium' ? (creditCheckData || '') : '',
            creditCheckType: checkType === 'premium' ? (creditCheckType || '') : '',
            status: 'pending',
            referenceNumber: '',
            submittedAt: new Date(),
            verifiedAt: null,
            expiryDate: null,
            adminNotes: '',
            reviewedBy: null,
            renewalHistory
        };

        const check = await BackgroundCheck.findOneAndUpdate(
            { providerId: req.user._id },
            updateData,
            { upsert: true, new: true }
        );

        res.status(201).json({ message: 'Background check documents submitted for review', checkId: check._id });
    } catch (err) {
        console.error('[BackgroundCheck] Submit error:', err.message);
        res.status(500).json({ message: 'Failed to submit background check' });
    }
});

// ─── GET /api/background-check/status ────────────────────────────────────────
router.get('/status', protect, async (req, res) => {
    try {
        const check = await BackgroundCheck.findOne({ providerId: req.user._id })
            .select('-policeClearanceData -employmentHistoryData -creditCheckData');

        if (!check) {
            return res.json({ status: null });
        }

        res.json({
            checkId: check._id,
            checkType: check.checkType,
            status: check.status,
            submittedAt: check.submittedAt,
            verifiedAt: check.verifiedAt,
            expiryDate: check.expiryDate,
            referenceNumber: check.referenceNumber,
            renewalCount: check.renewalHistory.length
        });
    } catch (err) {
        console.error('[BackgroundCheck] Status error:', err.message);
        res.status(500).json({ message: 'Failed to load background check status' });
    }
});

module.exports = router;
