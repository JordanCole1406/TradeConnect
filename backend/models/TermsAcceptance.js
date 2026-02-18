const mongoose = require('mongoose');

const termsAcceptanceSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    termsVersion: {
        type: String,
        required: true,
        trim: true
    },
    acceptedAt: {
        type: Date,
        default: Date.now
    },
    ipAddress: {
        type: String,
        default: ''
    },
    userAgent: {
        type: String,
        default: ''
    }
});

termsAcceptanceSchema.index({ userId: 1, termsVersion: 1 });
termsAcceptanceSchema.index({ userId: 1, acceptedAt: -1 });

module.exports = mongoose.model('TermsAcceptance', termsAcceptanceSchema);
