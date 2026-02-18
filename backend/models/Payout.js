const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
    paymentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Payment',
        required: true,
        unique: true
    },
    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    grossAmount: {
        type: Number,
        required: true,
        min: [0, 'Gross amount cannot be negative']
    },
    commissionAmount: {
        type: Number,
        required: true,
        min: [0, 'Commission cannot be negative']
    },
    commissionRate: {
        type: Number,
        required: true,
        min: [0, 'Commission rate cannot be negative']
    },
    netAmount: {
        type: Number,
        required: true,
        min: [0, 'Net amount cannot be negative']
    },
    payoutStatus: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending'
    },
    payoutMethod: {
        type: String,
        enum: ['bank_transfer', 'mobile_money', 'manual'],
        default: 'bank_transfer'
    },
    referenceNumber: {
        type: String,
        required: true,
        unique: true
    },
    releaseType: {
        type: String,
        enum: ['customer_confirmed', 'auto_released', 'admin_released', 'dispute_resolved'],
        required: true
    },
    failureReason: {
        type: String,
        default: null
    },
    retryCount: {
        type: Number,
        default: 0
    },
    processedAt: {
        type: Date,
        default: null
    },
    completedAt: {
        type: Date,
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

payoutSchema.index({ providerId: 1, payoutStatus: 1 });
payoutSchema.index({ payoutStatus: 1, createdAt: -1 });

payoutSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

payoutSchema.pre('findOneAndUpdate', function (next) {
    this.set({ updatedAt: Date.now() });
    next();
});

/**
 * Generate a unique reference number for a payout.
 */
function generateReferenceNumber() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `PO-${timestamp}-${random}`;
}

/**
 * Create a payout record from a released Payment document.
 * @param {Object} payment - The Payment document
 * @param {String} releaseType - One of: customer_confirmed, auto_released, admin_released, dispute_resolved
 */
payoutSchema.statics.createFromRelease = async function (payment, releaseType) {
    // Check if payout already exists for this payment
    const existing = await this.findOne({ paymentId: payment._id });
    if (existing) {
        return existing;
    }

    const payout = await this.create({
        paymentId: payment._id,
        providerId: payment.providerId,
        jobId: payment.jobId,
        grossAmount: payment.totalAmount,
        commissionAmount: payment.commissionAmount,
        commissionRate: payment.commissionRate,
        netAmount: payment.providerAmount,
        releaseType,
        referenceNumber: generateReferenceNumber()
    });

    return payout;
};

module.exports = mongoose.model('Payout', payoutSchema);
