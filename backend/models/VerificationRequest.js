const mongoose = require('mongoose');

const verificationRequestSchema = new mongoose.Schema({
    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    idNumber: {
        type: String,
        required: [true, 'ID number is required'],
        trim: true,
        maxlength: [20, 'ID number too long']
    },
    dateOfBirth: {
        type: Date,
        required: [true, 'Date of birth is required']
    },
    idFrontData: {
        type: String,
        default: ''
    },
    idFrontType: {
        type: String,
        default: ''
    },
    idBackData: {
        type: String,
        default: ''
    },
    idBackType: {
        type: String,
        default: ''
    },
    selfieData: {
        type: String,
        default: ''
    },
    selfieType: {
        type: String,
        default: ''
    },
    proofOfAddressData: {
        type: String,
        default: ''
    },
    proofOfAddressType: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Not Verified', 'Pending Review', 'Verified', 'Rejected'],
        default: 'Not Verified'
    },
    rejectionReason: {
        type: String,
        default: '',
        maxlength: [500, 'Rejection reason too long']
    },
    submittedAt: {
        type: Date,
        default: null
    },
    reviewedAt: {
        type: Date,
        default: null
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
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

verificationRequestSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

verificationRequestSchema.pre('findOneAndUpdate', function (next) {
    this.set({ updatedAt: Date.now() });
    next();
});

module.exports = mongoose.model('VerificationRequest', verificationRequestSchema);
