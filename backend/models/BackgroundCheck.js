const mongoose = require('mongoose');

const renewalEntrySchema = new mongoose.Schema({
    checkDate: { type: Date },
    expiryDate: { type: Date },
    result: { type: String },
    referenceNumber: { type: String }
}, { _id: false });

const backgroundCheckSchema = new mongoose.Schema({
    // One active check record per provider (upserted on resubmission)
    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    checkType: {
        type: String,
        enum: ['basic', 'enhanced', 'premium'],
        required: true
    },
    // Documents stored as base64
    policeClearanceData: { type: String, default: '' },
    policeClearanceType: { type: String, default: '' },
    consentSigned: { type: Boolean, default: false },
    consentSignedAt: { type: Date, default: null },
    // Enhanced tier
    employmentHistoryData: { type: String, default: '' },
    employmentHistoryType: { type: String, default: '' },
    // Premium tier
    creditCheckData: { type: String, default: '' },
    creditCheckType: { type: String, default: '' },
    // Status
    status: {
        type: String,
        enum: ['pending', 'passed', 'failed', 'partial'],
        default: 'pending'
    },
    referenceNumber: {
        type: String,
        trim: true,
        default: ''
    },
    submittedAt: {
        type: Date,
        default: Date.now
    },
    verifiedAt: {
        type: Date,
        default: null
    },
    expiryDate: {
        type: Date,
        default: null
    },
    adminNotes: {
        type: String,
        trim: true,
        maxlength: [2000, 'Admin notes cannot exceed 2000 characters'],
        default: ''
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    // Keeps history of past checks when a renewal is submitted
    renewalHistory: {
        type: [renewalEntrySchema],
        default: []
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

backgroundCheckSchema.index({ status: 1, submittedAt: -1 });
backgroundCheckSchema.index({ expiryDate: 1 });

backgroundCheckSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('BackgroundCheck', backgroundCheckSchema);
