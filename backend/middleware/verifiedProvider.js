const VerificationRequest = require('../models/VerificationRequest');

const verifiedProvider = async (req, res, next) => {
    try {
        const verification = await VerificationRequest.findOne({ providerId: req.user._id });

        if (!verification || verification.status !== 'Verified') {
            return res.status(403).json({
                message: 'ID verification required. Please complete identity verification before accepting jobs.',
                verificationStatus: verification ? verification.status : 'Not Verified'
            });
        }

        next();
    } catch (err) {
        console.error('[VerifiedProvider] Middleware error:', err.message);
        res.status(500).json({ message: 'Verification check failed' });
    }
};

module.exports = { verifiedProvider };
