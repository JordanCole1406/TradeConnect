const mongoose = require('mongoose');

const violationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    violationType: {
        type: String,
        enum: ['off_platform_payment', 'contact_sharing', 'suspicious_message', 'terms_violation', 'repeated_flagging', 'other'],
        required: true
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        required: true
    },
    description: {
        type: String,
        trim: true,
        maxlength: [2000, 'Description too long'],
        default: ''
    },
    relatedMessageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message',
        default: null
    },
    relatedJobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        default: null
    },
    resolved: {
        type: Boolean,
        default: false
    },
    resolutionNotes: {
        type: String,
        trim: true,
        default: ''
    },
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    // Appeal lifecycle — mirrors RatingAlert pattern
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
    createdAt: {
        type: Date,
        default: Date.now
    }
});

violationSchema.index({ userId: 1, createdAt: -1 });
violationSchema.index({ severity: 1, resolved: 1 });
violationSchema.index({ appealStatus: 1 });

module.exports = mongoose.model('Violation', violationSchema);
