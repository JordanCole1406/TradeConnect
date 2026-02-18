const express = require('express');
const Payment = require('../models/Payment');
const Job = require('../models/Job');
const User = require('../models/User');
const CommissionConfig = require('../models/CommissionConfig');
const { protect } = require('../middleware/auth');
const { providerOnly } = require('../middleware/providerOnly');
const { adminOnly } = require('../middleware/adminOnly');

const router = express.Router();

// GET /api/commission/rate — public, returns current commission rate
router.get('/rate', async (req, res) => {
    try {
        const config = await CommissionConfig.getActiveConfig();
        res.json({
            rate: config.rate,
            percentage: Math.round(config.rate * 100),
            effectiveFrom: config.effectiveFrom
        });
    } catch (err) {
        console.error('[Commission] Get rate error:', err.message);
        res.status(500).json({ message: 'Failed to get commission rate' });
    }
});

// POST /api/commission/calculate — authenticated, preview commission for given amounts
router.post('/calculate', protect, async (req, res) => {
    try {
        const { calloutFee, labourCost, materialsCost } = req.body;

        const callout = parseFloat(calloutFee) || 0;
        const labour = parseFloat(labourCost) || 0;
        const materials = parseFloat(materialsCost) || 0;

        if (callout < 0 || labour < 0 || materials < 0) {
            return res.status(400).json({ message: 'Amounts cannot be negative' });
        }

        const subtotal = callout + labour + materials;
        const commissionRate = await CommissionConfig.getCurrentRate();
        const commissionAmount = Math.round(subtotal * commissionRate * 100) / 100;
        const totalAmount = Math.round((subtotal + commissionAmount) * 100) / 100;
        const providerNetAmount = Math.round(subtotal * 100) / 100;

        res.json({
            subtotal,
            commissionRate,
            commissionPercentage: Math.round(commissionRate * 100),
            commissionAmount,
            totalAmount,
            providerNetAmount
        });
    } catch (err) {
        console.error('[Commission] Calculate error:', err.message);
        res.status(500).json({ message: 'Failed to calculate commission' });
    }
});

// GET /api/commission/admin/stats — admin only, commission analytics
router.get('/admin/stats', protect, adminOnly, async (req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        // Total commission (all successful payments)
        const totalAgg = await Payment.aggregate([
            { $match: { status: 'success' } },
            {
                $group: {
                    _id: null,
                    totalCommission: { $sum: '$commissionAmount' },
                    totalTransactions: { $sum: 1 },
                    totalRefundedCommission: { $sum: '$refundedCommission' },
                    avgCommission: { $avg: '$commissionAmount' },
                    totalGross: { $sum: '$totalAmount' },
                    totalNet: { $sum: '$providerAmount' }
                }
            }
        ]);

        const totals = totalAgg[0] || {
            totalCommission: 0,
            totalTransactions: 0,
            totalRefundedCommission: 0,
            avgCommission: 0,
            totalGross: 0,
            totalNet: 0
        };

        // This month's commission
        const monthAgg = await Payment.aggregate([
            { $match: { status: 'success', createdAt: { $gte: startOfMonth } } },
            {
                $group: {
                    _id: null,
                    thisMonthCommission: { $sum: '$commissionAmount' },
                    thisMonthTransactions: { $sum: 1 }
                }
            }
        ]);

        const monthly = monthAgg[0] || { thisMonthCommission: 0, thisMonthTransactions: 0 };

        // Commission by escrow status
        const statusAgg = await Payment.aggregate([
            { $match: { status: 'success' } },
            {
                $group: {
                    _id: '$escrowStatus',
                    commission: { $sum: '$commissionAmount' },
                    count: { $sum: 1 }
                }
            }
        ]);

        const commissionByStatus = {};
        statusAgg.forEach(s => {
            commissionByStatus[s._id] = { commission: s.commission, count: s.count };
        });

        // Category breakdown — join payments with jobs
        const categoryAgg = await Payment.aggregate([
            { $match: { status: 'success' } },
            {
                $lookup: {
                    from: 'jobs',
                    localField: 'jobId',
                    foreignField: '_id',
                    as: 'job'
                }
            },
            { $unwind: { path: '$job', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$job.category',
                    totalCommission: { $sum: '$commissionAmount' },
                    totalGross: { $sum: '$totalAmount' },
                    count: { $sum: 1 },
                    avgCommission: { $avg: '$commissionAmount' }
                }
            },
            { $sort: { totalCommission: -1 } }
        ]);

        const categoryBreakdown = categoryAgg.map(c => ({
            category: c._id || 'Unknown',
            totalCommission: Math.round(c.totalCommission * 100) / 100,
            totalGross: Math.round(c.totalGross * 100) / 100,
            count: c.count,
            avgCommission: Math.round(c.avgCommission * 100) / 100
        }));

        // Current rate
        const currentRate = await CommissionConfig.getCurrentRate();

        res.json({
            currentRate,
            currentPercentage: Math.round(currentRate * 100),
            totalCommission: Math.round(totals.totalCommission * 100) / 100,
            totalTransactions: totals.totalTransactions,
            totalRefundedCommission: Math.round(totals.totalRefundedCommission * 100) / 100,
            netCommission: Math.round((totals.totalCommission - totals.totalRefundedCommission) * 100) / 100,
            averageCommission: Math.round(totals.avgCommission * 100) / 100,
            totalGross: Math.round(totals.totalGross * 100) / 100,
            totalNet: Math.round(totals.totalNet * 100) / 100,
            thisMonthCommission: Math.round(monthly.thisMonthCommission * 100) / 100,
            thisMonthTransactions: monthly.thisMonthTransactions,
            commissionByStatus,
            categoryBreakdown
        });
    } catch (err) {
        console.error('[Commission] Admin stats error:', err.message);
        res.status(500).json({ message: 'Failed to load commission stats' });
    }
});

// GET /api/commission/admin/export — admin CSV export
router.get('/admin/export', protect, adminOnly, async (req, res) => {
    try {
        const payments = await Payment.find({ status: 'success' })
            .sort({ createdAt: -1 })
            .lean();

        // Get related jobs and users
        const jobIds = payments.map(p => p.jobId);
        const customerIds = payments.map(p => p.customerId);
        const providerIds = payments.map(p => p.providerId);

        const [jobs, customers, providers] = await Promise.all([
            Job.find({ _id: { $in: jobIds } }).select('title category').lean(),
            User.find({ _id: { $in: customerIds } }).select('name email').lean(),
            User.find({ _id: { $in: providerIds } }).select('name email').lean()
        ]);

        const jobMap = {};
        jobs.forEach(j => { jobMap[j._id.toString()] = j; });
        const customerMap = {};
        customers.forEach(c => { customerMap[c._id.toString()] = c; });
        const providerMap = {};
        providers.forEach(p => { providerMap[p._id.toString()] = p; });

        // Build CSV
        const headers = [
            'Date',
            'Job Title',
            'Category',
            'Customer',
            'Provider',
            'Gross Amount (ZAR)',
            'Commission Rate (%)',
            'Commission Amount (ZAR)',
            'Net to Provider (ZAR)',
            'Escrow Status',
            'Refunded Commission (ZAR)'
        ];

        const rows = payments.map(p => {
            const job = jobMap[p.jobId ? p.jobId.toString() : ''];
            const customer = customerMap[p.customerId ? p.customerId.toString() : ''];
            const provider = providerMap[p.providerId ? p.providerId.toString() : ''];

            return [
                p.createdAt ? new Date(p.createdAt).toISOString().split('T')[0] : '',
                escapeCSV(job ? job.title : 'Unknown'),
                escapeCSV(job ? job.category : ''),
                escapeCSV(customer ? (customer.name || customer.email) : 'Unknown'),
                escapeCSV(provider ? (provider.name || provider.email) : 'Unknown'),
                (p.totalAmount || 0).toFixed(2),
                ((p.commissionRate || 0) * 100).toFixed(0),
                (p.commissionAmount || 0).toFixed(2),
                (p.providerAmount || 0).toFixed(2),
                p.escrowStatus || 'N/A',
                (p.refundedCommission || 0).toFixed(2)
            ].join(',');
        });

        const csv = headers.join(',') + '\n' + rows.join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="commission-report-' + new Date().toISOString().split('T')[0] + '.csv"');
        res.send(csv);
    } catch (err) {
        console.error('[Commission] Export error:', err.message);
        res.status(500).json({ message: 'Failed to export commission data' });
    }
});

// GET /api/commission/provider/earnings — provider earnings with commission breakdown
router.get('/provider/earnings', protect, providerOnly, async (req, res) => {
    try {
        const providerId = req.user._id;

        // Aggregate earnings
        const agg = await Payment.aggregate([
            { $match: { providerId: providerId, status: 'success' } },
            {
                $group: {
                    _id: null,
                    totalEarned: {
                        $sum: {
                            $cond: [{ $eq: ['$escrowStatus', 'released'] }, '$providerAmount', 0]
                        }
                    },
                    totalHeld: {
                        $sum: {
                            $cond: [{ $eq: ['$escrowStatus', 'held'] }, '$providerAmount', 0]
                        }
                    },
                    totalJobs: { $sum: 1 },
                    completedJobs: {
                        $sum: {
                            $cond: [{ $eq: ['$escrowStatus', 'released'] }, 1, 0]
                        }
                    },
                    totalCommissionPaid: {
                        $sum: {
                            $cond: [{ $eq: ['$escrowStatus', 'released'] }, '$commissionAmount', 0]
                        }
                    },
                    totalGross: {
                        $sum: {
                            $cond: [{ $eq: ['$escrowStatus', 'released'] }, '$totalAmount', 0]
                        }
                    }
                }
            }
        ]);

        const stats = agg[0] || {
            totalEarned: 0,
            totalHeld: 0,
            totalJobs: 0,
            completedJobs: 0,
            totalCommissionPaid: 0,
            totalGross: 0
        };

        const averagePerJob = stats.completedJobs > 0
            ? Math.round((stats.totalEarned / stats.completedJobs) * 100) / 100
            : 0;

        // Per-job history
        const payments = await Payment.find({ providerId, status: 'success' })
            .sort({ createdAt: -1 })
            .lean();

        const jobIds = payments.map(p => p.jobId);
        const jobs = await Job.find({ _id: { $in: jobIds } }).select('title category').lean();
        const jobMap = {};
        jobs.forEach(j => { jobMap[j._id.toString()] = j; });

        const history = payments.map(p => {
            const job = jobMap[p.jobId ? p.jobId.toString() : ''];
            return {
                paymentId: p._id,
                jobTitle: job ? job.title : 'Unknown',
                category: job ? job.category : '',
                grossAmount: p.totalAmount,
                commissionRate: p.commissionRate,
                commissionAmount: p.commissionAmount,
                netAmount: p.providerAmount,
                escrowStatus: p.escrowStatus,
                createdAt: p.createdAt,
                releasedAt: p.releasedAt
            };
        });

        res.json({
            totalEarned: Math.round(stats.totalEarned * 100) / 100,
            totalHeld: Math.round(stats.totalHeld * 100) / 100,
            totalJobs: stats.totalJobs,
            completedJobs: stats.completedJobs,
            averagePerJob,
            totalCommissionPaid: Math.round(stats.totalCommissionPaid * 100) / 100,
            totalGross: Math.round(stats.totalGross * 100) / 100,
            history
        });
    } catch (err) {
        console.error('[Commission] Provider earnings error:', err.message);
        res.status(500).json({ message: 'Failed to load earnings' });
    }
});

// GET /api/commission/admin/history — commission rate change history
router.get('/admin/history', protect, adminOnly, async (req, res) => {
    try {
        const configs = await CommissionConfig.find()
            .sort({ effectiveFrom: -1 })
            .populate('createdBy', 'name email')
            .lean();

        res.json({ history: configs });
    } catch (err) {
        console.error('[Commission] History error:', err.message);
        res.status(500).json({ message: 'Failed to load commission history' });
    }
});

// Helper: escape CSV values
function escapeCSV(value) {
    if (!value) return '';
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
}

module.exports = router;
