const mongoose = require('mongoose');

const quoteSchema = new mongoose.Schema({
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    calloutFee: {
        type: Number,
        required: [true, 'Callout fee is required'],
        min: [0, 'Callout fee cannot be negative']
    },
    labourCost: {
        type: Number,
        required: [true, 'Labour cost is required'],
        min: [0, 'Labour cost cannot be negative']
    },
    materialsCost: {
        type: Number,
        default: 0,
        min: [0, 'Materials cost cannot be negative']
    },
    totalAmount: {
        type: Number,
        required: [true, 'Total amount is required'],
        min: [0, 'Total amount cannot be negative']
    },
    estimatedDuration: {
        type: String,
        required: [true, 'Estimated duration is required'],
        trim: true
    },
    availableDate: {
        type: Date,
        required: [true, 'Available date is required']
    },
    notes: {
        type: String,
        trim: true,
        maxlength: [1000, 'Notes cannot exceed 1000 characters'],
        default: ''
    },
    expiresAt: {
        type: Date,
        default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    },
    estimatedCommission: {
        type: Number,
        default: 0,
        min: [0, 'Commission cannot be negative']
    },
    estimatedCommissionRate: {
        type: Number,
        default: 0,
        min: [0, 'Commission rate cannot be negative']
    },
    providerNetAmount: {
        type: Number,
        default: 0,
        min: [0, 'Net amount cannot be negative']
    },
    status: {
        type: String,
        enum: ['Pending', 'Accepted', 'Declined', 'Withdrawn', 'Expired'],
        default: 'Pending'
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

quoteSchema.index({ jobId: 1, providerId: 1 }, { unique: true });
quoteSchema.index({ providerId: 1, status: 1 });
quoteSchema.index({ customerId: 1 });
quoteSchema.index({ jobId: 1, status: 1 });

quoteSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

quoteSchema.pre('findOneAndUpdate', function (next) {
    this.set({ updatedAt: Date.now() });
    next();
});

module.exports = mongoose.model('Quote', quoteSchema);
