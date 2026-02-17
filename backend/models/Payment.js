const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    quoteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quote',
        required: true
    },
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    calloutFee: {
        type: Number,
        required: true,
        min: [0, 'Callout fee cannot be negative']
    },
    labourCost: {
        type: Number,
        required: true,
        min: [0, 'Labour cost cannot be negative']
    },
    materialsCost: {
        type: Number,
        default: 0,
        min: [0, 'Materials cost cannot be negative']
    },
    subtotal: {
        type: Number,
        required: true,
        min: [0, 'Subtotal cannot be negative']
    },
    commissionRate: {
        type: Number,
        required: true,
        min: [0, 'Commission rate cannot be negative']
    },
    commissionAmount: {
        type: Number,
        required: true,
        min: [0, 'Commission amount cannot be negative']
    },
    totalAmount: {
        type: Number,
        required: true,
        min: [0, 'Total amount cannot be negative']
    },
    amountInKobo: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'ZAR'
    },
    status: {
        type: String,
        enum: ['pending', 'successful', 'failed', 'refunded'],
        default: 'pending'
    },
    method: {
        type: String,
        enum: ['card', 'mobile_money', 'bank_transfer', 'unknown'],
        default: 'unknown'
    },
    paystackRef: {
        type: String,
        required: true,
        unique: true
    },
    paystackTransactionId: {
        type: String,
        default: null
    },
    isEscrow: {
        type: Boolean,
        default: true
    },
    escrowReleasedAt: {
        type: Date,
        default: null
    },
    webhookVerifiedAt: {
        type: Date,
        default: null
    },
    failureReason: {
        type: String,
        default: null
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

paymentSchema.index({ jobId: 1 });
paymentSchema.index({ customerId: 1, status: 1 });
paymentSchema.index({ providerId: 1, status: 1 });
paymentSchema.index({ paystackRef: 1 }, { unique: true });

paymentSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

paymentSchema.pre('findOneAndUpdate', function (next) {
    this.set({ updatedAt: Date.now() });
    next();
});

module.exports = mongoose.model('Payment', paymentSchema);
