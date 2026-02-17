const mongoose = require('mongoose');

const customerProfileSchema = new mongoose.Schema({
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
    address: {
        street: {
            type: String,
            trim: true,
            maxlength: [200, 'Street address too long'],
            default: ''
        },
        suburb: {
            type: String,
            trim: true,
            maxlength: [100, 'Suburb name too long'],
            default: ''
        },
        city: {
            type: String,
            trim: true,
            maxlength: [100, 'City name too long'],
            default: ''
        },
        province: {
            type: String,
            trim: true,
            maxlength: [100, 'Province name too long'],
            default: ''
        },
        postalCode: {
            type: String,
            trim: true,
            maxlength: [10, 'Postal code too long'],
            default: ''
        },
        country: {
            type: String,
            trim: true,
            maxlength: [100, 'Country name too long'],
            default: 'South Africa'
        }
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

customerProfileSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

customerProfileSchema.pre('findOneAndUpdate', function (next) {
    this.set({ updatedAt: Date.now() });
    next();
});

module.exports = mongoose.model('CustomerProfile', customerProfileSchema);
