const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    reviewerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reviewedUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reviewerRole: {
        type: String,
        enum: ['customer', 'provider'],
        required: true
    },
    overallRating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    categoryRatings: {
        // Customer → Provider categories
        professionalism: { type: Number, min: 1, max: 5, default: null },
        qualityOfWork:   { type: Number, min: 1, max: 5, default: null },
        timeliness:      { type: Number, min: 1, max: 5, default: null },
        communication:   { type: Number, min: 1, max: 5, default: null },
        valueForMoney:   { type: Number, min: 1, max: 5, default: null },
        // Provider → Customer categories
        clearCommunication:  { type: Number, min: 1, max: 5, default: null },
        paymentOnTime:       { type: Number, min: 1, max: 5, default: null },
        respectful:          { type: Number, min: 1, max: 5, default: null },
        accurateDescription: { type: Number, min: 1, max: 5, default: null }
    },
    reviewText: {
        type: String,
        trim: true,
        maxlength: [500, 'Review cannot exceed 500 characters'],
        default: ''
    },
    wouldHireAgain: {
        type: Boolean,
        default: null
    },
    photos: {
        type: [{
            data: { type: String, default: '' },
            type: { type: String, default: '' }
        }],
        validate: [arr => arr.length <= 3, 'Maximum 3 photos allowed'],
        default: []
    },
    jobCategory: {
        type: String,
        default: ''
    },
    responseText: {
        type: String,
        trim: true,
        maxlength: [300, 'Response cannot exceed 300 characters'],
        default: null
    },
    responseAt: {
        type: Date,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// One review per job per reviewer
reviewSchema.index({ jobId: 1, reviewerId: 1 }, { unique: true });
reviewSchema.index({ reviewedUserId: 1, createdAt: -1 });
reviewSchema.index({ jobId: 1 });

module.exports = mongoose.model('Review', reviewSchema);
