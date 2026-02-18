const mongoose = require('mongoose');

const certificationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Certification name is required'],
        trim: true,
        maxlength: [150, 'Certification name too long']
    },
    fileData: {
        type: String,
        default: ''
    },
    fileType: {
        type: String,
        default: ''
    },
    issueDate: {
        type: Date,
        default: null
    },
    expiryDate: {
        type: Date,
        default: null
    },
    status: {
        type: String,
        enum: ['Pending Verification', 'Verified', 'Expired'],
        default: 'Pending Verification'
    }
}, { _id: true });

const providerProfileSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    fullName: {
        type: String,
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters'],
        default: ''
    },
    phone: {
        type: String,
        trim: true,
        maxlength: [20, 'Phone number too long'],
        default: ''
    },
    profilePicture: {
        type: String,
        default: ''
    },
    businessName: {
        type: String,
        trim: true,
        maxlength: [150, 'Business name too long'],
        default: ''
    },
    tradeSpecialty: {
        type: String,
        trim: true,
        default: ''
    },
    yearsExperience: {
        type: Number,
        min: [0, 'Years of experience cannot be negative'],
        default: 0
    },
    calloutFee: {
        type: Number,
        min: [0, 'Callout fee cannot be negative'],
        default: 0
    },
    serviceAreas: {
        type: [String],
        default: []
    },
    bio: {
        type: String,
        trim: true,
        maxlength: [2000, 'Bio too long'],
        default: ''
    },
    categories: {
        type: [String],
        default: []
    },
    available: {
        type: Boolean,
        default: true
    },
    certifications: {
        type: [certificationSchema],
        default: []
    },
    avgResponseTime: {
        type: String,
        default: 'N/A'
    },
    rating: {
        type: Number,
        default: 0
    },
    reviewCount: {
        type: Number,
        default: 0
    },
    backgroundCheckBadge: {
        type: String,
        enum: ['none', 'basic', 'enhanced', 'premium'],
        default: 'none'
    },
    backgroundCheckExpiry: {
        type: Date,
        default: null
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

providerProfileSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

providerProfileSchema.pre('findOneAndUpdate', function (next) {
    this.set({ updatedAt: Date.now() });
    next();
});

module.exports = mongoose.model('ProviderProfile', providerProfileSchema);
