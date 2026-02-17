const express = require('express');
const VerificationRequest = require('../models/VerificationRequest');
const { protect } = require('../middleware/auth');
const { providerOnly } = require('../middleware/providerOnly');

const router = express.Router();

// All routes require auth + provider role
router.use(protect, providerOnly);

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
// Base64 encoding increases size by ~33%, so check base64 string length accordingly
const MAX_BASE64_LENGTH = Math.ceil(MAX_FILE_SIZE * 1.37); // ~6.85MB base64 string

function validateFileField(data, type, fieldName) {
    if (!data) {
        return `${fieldName} is required`;
    }
    if (!ALLOWED_TYPES.includes(type)) {
        return `${fieldName} must be JPG, PNG, or PDF`;
    }
    if (data.length > MAX_BASE64_LENGTH) {
        return `${fieldName} exceeds 5MB limit`;
    }
    return null;
}

// POST /api/provider/verification/submit
router.post('/submit', async (req, res) => {
    try {
        const {
            fullName, idNumber, dateOfBirth,
            idFrontData, idFrontType,
            idBackData, idBackType,
            selfieData, selfieType,
            proofOfAddressData, proofOfAddressType
        } = req.body;

        // Validate text fields
        if (!fullName || !fullName.trim()) {
            return res.status(400).json({ message: 'Full name is required', field: 'fullName' });
        }

        if (!idNumber || !idNumber.trim()) {
            return res.status(400).json({ message: 'ID number is required', field: 'idNumber' });
        }

        if (!dateOfBirth) {
            return res.status(400).json({ message: 'Date of birth is required', field: 'dateOfBirth' });
        }

        // Validate file uploads
        let err;
        err = validateFileField(idFrontData, idFrontType, 'ID document (front)');
        if (err) return res.status(400).json({ message: err, field: 'idFront' });

        err = validateFileField(idBackData, idBackType, 'ID document (back)');
        if (err) return res.status(400).json({ message: err, field: 'idBack' });

        err = validateFileField(selfieData, selfieType, 'Selfie photo');
        if (err) return res.status(400).json({ message: err, field: 'selfie' });

        err = validateFileField(proofOfAddressData, proofOfAddressType, 'Proof of address');
        if (err) return res.status(400).json({ message: err, field: 'proofOfAddress' });

        const verificationData = {
            providerId: req.user._id,
            fullName: fullName.trim(),
            idNumber: idNumber.trim(),
            dateOfBirth: new Date(dateOfBirth),
            idFrontData,
            idFrontType,
            idBackData,
            idBackType,
            selfieData,
            selfieType,
            proofOfAddressData,
            proofOfAddressType,
            status: 'Pending Review',
            submittedAt: new Date(),
            rejectionReason: ''
        };

        const verification = await VerificationRequest.findOneAndUpdate(
            { providerId: req.user._id },
            verificationData,
            { new: true, upsert: true, runValidators: true }
        );

        res.json({
            message: 'Verification submitted successfully. Your documents are under review.',
            verification: {
                status: verification.status,
                submittedAt: verification.submittedAt,
                fullName: verification.fullName
            }
        });
    } catch (err) {
        console.error('[Verification] Submit error:', err.message);
        res.status(500).json({ message: 'Failed to submit verification' });
    }
});

// GET /api/provider/verification/status
router.get('/status', async (req, res) => {
    try {
        const verification = await VerificationRequest.findOne(
            { providerId: req.user._id }
        ).select('-idFrontData -idBackData -selfieData -proofOfAddressData');

        if (!verification) {
            return res.json({
                verification: {
                    status: 'Not Verified',
                    fullName: '',
                    idNumber: '',
                    dateOfBirth: null,
                    submittedAt: null,
                    reviewedAt: null,
                    rejectionReason: ''
                }
            });
        }

        res.json({
            verification: {
                status: verification.status,
                fullName: verification.fullName,
                idNumber: verification.idNumber,
                dateOfBirth: verification.dateOfBirth,
                submittedAt: verification.submittedAt,
                reviewedAt: verification.reviewedAt,
                rejectionReason: verification.rejectionReason,
                idFrontType: verification.idFrontType,
                idBackType: verification.idBackType,
                selfieType: verification.selfieType,
                proofOfAddressType: verification.proofOfAddressType
            }
        });
    } catch (err) {
        console.error('[Verification] Status error:', err.message);
        res.status(500).json({ message: 'Failed to load verification status' });
    }
});

module.exports = router;
