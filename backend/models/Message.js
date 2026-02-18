const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null   // null for system messages
    },
    senderRole: {
        type: String,
        enum: ['customer', 'provider', 'system'],
        required: true
    },
    text: {
        type: String,
        maxlength: 500,
        default: ''
    },
    messageType: {
        type: String,
        enum: ['text', 'image', 'system'],
        default: 'text'
    },
    imageData: {
        type: String,   // base64 data URL
        default: null
    },
    flagged: {
        type: Boolean,
        default: false
    },
    flagReasons: {
        type: [String],
        default: []
    },
    read: {
        type: Boolean,
        default: false
    },
    readAt: {
        type: Date,
        default: null
    },
    adminReviewed: {
        type: Boolean,
        default: false
    },
    adminAction: {
        type: String,
        enum: ['none', 'dismissed', 'warned', 'restricted', 'suspended', 'banned'],
        default: 'none'
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: null
    },
    autoResponseSent: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Indexes
messageSchema.index({ jobId: 1, createdAt: 1 });
messageSchema.index({ flagged: 1, adminReviewed: 1 });
messageSchema.index({ senderId: 1 });
messageSchema.index({ senderId: 1, jobId: 1, flagged: 1 });
messageSchema.index({ severity: 1, flagged: 1 });

/**
 * Create a system-generated message for a job thread.
 */
messageSchema.statics.createSystemMessage = async function (jobId, text) {
    try {
        await this.create({
            jobId,
            senderId: null,
            senderRole: 'system',
            text,
            messageType: 'system',
            read: false
        });
    } catch (err) {
        // Non-critical — log but don't throw
        console.error('[Message] Failed to create system message:', err.message);
    }
};

module.exports = mongoose.model('Message', messageSchema);
