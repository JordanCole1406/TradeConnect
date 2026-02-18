const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
    data: {
        type: String,
        default: ''
    },
    type: {
        type: String,
        default: ''
    }
}, { _id: true });

const jobSchema = new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: [true, 'Trade category is required'],
        trim: true
    },
    title: {
        type: String,
        required: [true, 'Job title is required'],
        trim: true,
        maxlength: [150, 'Title cannot exceed 150 characters']
    },
    description: {
        type: String,
        required: [true, 'Job description is required'],
        trim: true,
        maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    urgency: {
        type: String,
        required: [true, 'Urgency level is required'],
        enum: ['Emergency', 'Within 24hrs', 'Within a Week', 'Flexible']
    },
    preferredDate: {
        type: Date,
        default: null
    },
    location: {
        street: { type: String, trim: true, default: '' },
        suburb: { type: String, trim: true, default: '' },
        city: { type: String, trim: true, default: '' },
        province: { type: String, trim: true, default: '' }
    },
    photos: {
        type: [photoSchema],
        validate: [arr => arr.length <= 5, 'Maximum 5 photos allowed'],
        default: []
    },
    budgetMin: {
        type: Number,
        min: [0, 'Budget cannot be negative'],
        default: null
    },
    budgetMax: {
        type: Number,
        min: [0, 'Budget cannot be negative'],
        default: null
    },
    status: {
        type: String,
        enum: ['Open', 'Awaiting Payment', 'Paid - Awaiting Start', 'In Progress', 'Provider On Site', 'Completed - Pending Confirmation', 'Completed', 'Cancelled'],
        default: 'Open'
    },
    arrivalCode: {
        type: String,
        default: null
    },
    arrivalCodeExpiry: {
        type: Date,
        default: null
    },
    arrivalAttempts: {
        type: Number,
        default: 0
    },
    arrivedAt: {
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

jobSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

jobSchema.pre('findOneAndUpdate', function (next) {
    this.set({ updatedAt: Date.now() });
    next();
});

module.exports = mongoose.model('Job', jobSchema);
