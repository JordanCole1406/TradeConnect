const mongoose = require('mongoose');

const emergencyEventSchema = new mongoose.Schema({
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        default: null
    },
    reporterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reporterRole: {
        type: String,
        enum: ['customer', 'provider'],
        required: true
    },
    eventType: {
        type: String,
        enum: ['emergency_call', 'safety_report', 'job_cancelled', 'support_contact'],
        required: true
    },
    issueType: {
        type: String,
        enum: ['Harassment', 'Unsafe Location', 'Threatening Behavior', 'Other', null],
        default: null
    },
    description: {
        type: String,
        trim: true,
        maxlength: [2000, 'Description cannot exceed 2000 characters'],
        default: ''
    },
    location: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null }
    },
    jobDetails: {
        title: { type: String, default: '' },
        otherPartyName: { type: String, default: '' }
    },
    status: {
        type: String,
        enum: ['open', 'under_review', 'resolved', 'escalated'],
        default: 'open'
    },
    resolution: {
        type: String,
        trim: true,
        default: ''
    },
    resolvedAt: {
        type: Date,
        default: null
    },
    adminNotes: {
        type: String,
        trim: true,
        default: ''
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

emergencyEventSchema.index({ status: 1, createdAt: -1 });
emergencyEventSchema.index({ reporterId: 1 });
emergencyEventSchema.index({ jobId: 1 });

emergencyEventSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('EmergencyEvent', emergencyEventSchema);
