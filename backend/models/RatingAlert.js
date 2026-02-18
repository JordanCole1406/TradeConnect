const mongoose = require('mongoose');

const ratingAlertSchema = new mongoose.Schema({
    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    currentRating: {
        type: Number,
        default: 0
    },
    reviewCount: {
        type: Number,
        default: 0
    },
    thresholdStatus: {
        type: String,
        enum: ['good', 'warning', 'suspended'],
        default: 'good'
    },
    warningIssuedAt: {
        type: Date,
        default: null
    },
    // 14 days from warningIssuedAt
    gracePeriodEndsAt: {
        type: Date,
        default: null
    },
    suspendedAt: {
        type: Date,
        default: null
    },
    // Appeal fields
    appealText: {
        type: String,
        trim: true,
        maxlength: [1000, 'Appeal cannot exceed 1000 characters'],
        default: ''
    },
    appealSubmittedAt: {
        type: Date,
        default: null
    },
    appealStatus: {
        type: String,
        enum: ['none', 'pending', 'approved', 'rejected'],
        default: 'none'
    },
    // Admin decision
    adminNotes: {
        type: String,
        trim: true,
        default: ''
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    reviewedAt: {
        type: Date,
        default: null
    },
    // Probation
    isProbation: {
        type: Boolean,
        default: false
    },
    probationEndsAt: {
        type: Date,
        default: null
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

ratingAlertSchema.index({ thresholdStatus: 1, updatedAt: -1 });

ratingAlertSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('RatingAlert', ratingAlertSchema);
