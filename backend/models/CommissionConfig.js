const mongoose = require('mongoose');

const commissionConfigSchema = new mongoose.Schema({
    rate: {
        type: Number,
        required: [true, 'Commission rate is required'],
        min: [0, 'Rate cannot be negative'],
        max: [1, 'Rate cannot exceed 1 (100%)']
    },
    effectiveFrom: {
        type: Date,
        required: true,
        default: Date.now
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    description: {
        type: String,
        trim: true,
        default: ''
    },
    isActive: {
        type: Boolean,
        default: true
    },
    category: {
        type: String,
        trim: true,
        default: null
    },
    providerTier: {
        type: String,
        trim: true,
        default: null
    }
}, { timestamps: true });

commissionConfigSchema.index({ isActive: 1, effectiveFrom: -1 });

/**
 * Get the current active commission rate.
 * Falls back to COMMISSION_RATE env var or 0.10 default.
 */
commissionConfigSchema.statics.getCurrentRate = async function () {
    const config = await this.findOne({ isActive: true, category: null, providerTier: null })
        .sort({ effectiveFrom: -1 });

    if (config) {
        return config.rate;
    }

    return parseFloat(process.env.COMMISSION_RATE) || 0.10;
};

/**
 * Get the full active config document (for displaying effectiveFrom, etc.)
 */
commissionConfigSchema.statics.getActiveConfig = async function () {
    const config = await this.findOne({ isActive: true, category: null, providerTier: null })
        .sort({ effectiveFrom: -1 });

    if (config) {
        return config;
    }

    // Return a virtual config from env
    return {
        rate: parseFloat(process.env.COMMISSION_RATE) || 0.10,
        effectiveFrom: null,
        description: 'Default platform rate',
        isActive: true
    };
};

/**
 * Seed default config if none exists.
 */
commissionConfigSchema.statics.seedDefault = async function () {
    const existing = await this.findOne({ isActive: true });
    if (!existing) {
        const rate = parseFloat(process.env.COMMISSION_RATE) || 0.10;
        await this.create({
            rate,
            effectiveFrom: new Date(),
            description: 'Initial platform commission rate',
            isActive: true
        });
        console.log(`[CommissionConfig] Seeded default rate: ${rate * 100}%`);
    }
};

module.exports = mongoose.model('CommissionConfig', commissionConfigSchema);
