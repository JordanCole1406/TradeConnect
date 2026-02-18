const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters'],
        select: false
    },
    userType: {
        type: String,
        required: [true, 'User type is required'],
        enum: {
            values: ['customer', 'provider', 'admin'],
            message: 'User type must be customer, provider, or admin'
        }
    },
    name: {
        type: String,
        trim: true,
        default: ''
    },
    isSuspended: {
        type: Boolean,
        default: false
    },
    termsAcceptedVersion: {
        type: String,
        default: ''
    },
    isRestricted: {
        type: Boolean,
        default: false
    },
    restrictedAt: {
        type: Date,
        default: null
    },
    restrictionReason: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
