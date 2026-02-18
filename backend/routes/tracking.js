const express = require('express');
const LocationTracking = require('../models/LocationTracking');
const Job = require('../models/Job');
const Quote = require('../models/Quote');
const { protect } = require('../middleware/auth');
const { providerOnly } = require('../middleware/providerOnly');

const router = express.Router();

// POST /api/tracking/update-location — Provider sends their current location
router.post('/update-location', protect, providerOnly, async (req, res) => {
    try {
        const { jobId, latitude, longitude, accuracy } = req.body;

        if (!jobId) {
            return res.status(400).json({ message: 'jobId is required' });
        }

        if (typeof latitude !== 'number' || typeof longitude !== 'number') {
            return res.status(400).json({ message: 'Valid latitude and longitude are required' });
        }

        if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            return res.status(400).json({ message: 'Coordinates out of valid range' });
        }

        // Verify provider has an accepted quote for this job
        const quote = await Quote.findOne({ jobId, providerId: req.user._id, status: 'Accepted' });
        if (!quote) {
            return res.status(403).json({ message: 'You do not have access to this job' });
        }

        // Job must be active for tracking
        const job = await Job.findOne({
            _id: jobId,
            status: { $in: ['In Progress', 'Provider On Site'] }
        });
        if (!job) {
            return res.status(400).json({ message: 'Job is not active for location tracking' });
        }

        const record = await LocationTracking.create({
            jobId,
            providerId: req.user._id,
            latitude,
            longitude,
            accuracy: typeof accuracy === 'number' ? accuracy : null
        });

        res.json({ message: 'Location updated', timestamp: record.timestamp });
    } catch (err) {
        console.error('[Tracking] Update location error:', err.message);
        res.status(500).json({ message: 'Failed to update location' });
    }
});

// GET /api/tracking/job/:id — Get latest provider location for a job
router.get('/job/:id', protect, async (req, res) => {
    try {
        const jobId = req.params.id;

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Authorization: customer who owns the job OR provider with accepted quote
        let authorized = false;
        if (req.user.userType === 'customer') {
            authorized = job.customerId.toString() === req.user._id.toString();
        } else if (req.user.userType === 'provider') {
            const quote = await Quote.findOne({ jobId, providerId: req.user._id, status: 'Accepted' });
            authorized = !!quote;
        }

        if (!authorized) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const latest = await LocationTracking
            .findOne({ jobId })
            .sort({ timestamp: -1 });

        res.json({
            location: latest ? {
                latitude: latest.latitude,
                longitude: latest.longitude,
                accuracy: latest.accuracy,
                timestamp: latest.timestamp
            } : null,
            jobAddress: {
                suburb: job.location.suburb,
                city: job.location.city,
                province: job.location.province
            },
            jobStatus: job.status,
            arrivedAt: job.arrivedAt || null
        });
    } catch (err) {
        console.error('[Tracking] Get location error:', err.message);
        res.status(500).json({ message: 'Failed to get location' });
    }
});

module.exports = router;
