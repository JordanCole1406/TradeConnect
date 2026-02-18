const mongoose = require('mongoose');

const locationTrackingSchema = new mongoose.Schema({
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
    latitude: {
        type: Number,
        required: true
    },
    longitude: {
        type: Number,
        required: true
    },
    accuracy: {
        type: Number,
        default: null
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

locationTrackingSchema.index({ jobId: 1, timestamp: -1 });
locationTrackingSchema.index({ providerId: 1, timestamp: -1 });
// TTL index — auto-delete records older than 7 days
locationTrackingSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60 });

module.exports = mongoose.model('LocationTracking', locationTrackingSchema);
