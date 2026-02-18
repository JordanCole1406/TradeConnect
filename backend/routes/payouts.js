const express = require('express');
const Payout = require('../models/Payout');
const Payment = require('../models/Payment');
const Job = require('../models/Job');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { providerOnly } = require('../middleware/providerOnly');
const { adminOnly } = require('../middleware/adminOnly');

const router = express.Router();

// GET /api/payouts/provider — provider's payout history
router.get('/provider', protect, providerOnly, async (req, res) => {
    try {
        const providerId = req.user._id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const [payouts, totalCount] = await Promise.all([
            Payout.find({ providerId })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Payout.countDocuments({ providerId })
        ]);

        // Get job titles
        const jobIds = payouts.map(p => p.jobId);
        const jobs = await Job.find({ _id: { $in: jobIds } }).select('title category').lean();
        const jobMap = {};
        jobs.forEach(j => { jobMap[j._id.toString()] = j; });

        // Aggregate balances
        const agg = await Payout.aggregate([
            { $match: { providerId: providerId } },
            {
                $group: {
                    _id: null,
                    totalPaidOut: {
                        $sum: { $cond: [{ $eq: ['$payoutStatus', 'completed'] }, '$netAmount', 0] }
                    },
                    pendingBalance: {
                        $sum: { $cond: [{ $in: ['$payoutStatus', ['pending', 'processing']] }, '$netAmount', 0] }
                    },
                    availableBalance: {
                        $sum: { $cond: [{ $eq: ['$payoutStatus', 'completed'] }, '$netAmount', 0] }
                    }
                }
            }
        ]);

        const balances = agg[0] || { totalPaidOut: 0, pendingBalance: 0, availableBalance: 0 };

        const payoutsWithJobs = payouts.map(p => {
            const job = jobMap[p.jobId ? p.jobId.toString() : ''];
            return {
                ...p,
                jobTitle: job ? job.title : 'Unknown',
                jobCategory: job ? job.category : ''
            };
        });

        res.json({
            payouts: payoutsWithJobs,
            totalCount,
            page,
            totalPages: Math.ceil(totalCount / limit),
            totalPaidOut: Math.round(balances.totalPaidOut * 100) / 100,
            pendingBalance: Math.round(balances.pendingBalance * 100) / 100,
            availableBalance: Math.round(balances.availableBalance * 100) / 100
        });
    } catch (err) {
        console.error('[Payouts] Provider list error:', err.message);
        res.status(500).json({ message: 'Failed to load payouts' });
    }
});

// GET /api/payouts/pending — admin: all pending/processing payouts
router.get('/pending', protect, adminOnly, async (req, res) => {
    try {
        const payouts = await Payout.find({ payoutStatus: { $in: ['pending', 'processing', 'failed'] } })
            .sort({ createdAt: -1 })
            .lean();

        // Get provider names and job titles
        const providerIds = payouts.map(p => p.providerId);
        const jobIds = payouts.map(p => p.jobId);

        const [providers, jobs] = await Promise.all([
            User.find({ _id: { $in: providerIds } }).select('name email').lean(),
            Job.find({ _id: { $in: jobIds } }).select('title category').lean()
        ]);

        const providerMap = {};
        providers.forEach(p => { providerMap[p._id.toString()] = p; });
        const jobMap = {};
        jobs.forEach(j => { jobMap[j._id.toString()] = j; });

        const payoutsWithDetails = payouts.map(p => {
            const provider = providerMap[p.providerId ? p.providerId.toString() : ''];
            const job = jobMap[p.jobId ? p.jobId.toString() : ''];
            return {
                ...p,
                providerName: provider ? (provider.name || provider.email) : 'Unknown',
                providerEmail: provider ? provider.email : '',
                jobTitle: job ? job.title : 'Unknown',
                jobCategory: job ? job.category : ''
            };
        });

        res.json({ payouts: payoutsWithDetails });
    } catch (err) {
        console.error('[Payouts] Pending list error:', err.message);
        res.status(500).json({ message: 'Failed to load pending payouts' });
    }
});

// GET /api/payouts/admin/stats — admin payout analytics
router.get('/admin/stats', protect, adminOnly, async (req, res) => {
    try {
        const agg = await Payout.aggregate([
            {
                $group: {
                    _id: null,
                    totalPaidOut: {
                        $sum: { $cond: [{ $eq: ['$payoutStatus', 'completed'] }, '$netAmount', 0] }
                    },
                    totalCommissionCollected: {
                        $sum: { $cond: [{ $eq: ['$payoutStatus', 'completed'] }, '$commissionAmount', 0] }
                    },
                    pendingAmount: {
                        $sum: { $cond: [{ $in: ['$payoutStatus', ['pending', 'processing']] }, '$netAmount', 0] }
                    },
                    failedCount: {
                        $sum: { $cond: [{ $eq: ['$payoutStatus', 'failed'] }, 1, 0] }
                    },
                    completedCount: {
                        $sum: { $cond: [{ $eq: ['$payoutStatus', 'completed'] }, 1, 0] }
                    },
                    totalCount: { $sum: 1 }
                }
            }
        ]);

        const stats = agg[0] || {
            totalPaidOut: 0,
            totalCommissionCollected: 0,
            pendingAmount: 0,
            failedCount: 0,
            completedCount: 0,
            totalCount: 0
        };

        // Release type breakdown
        const typeAgg = await Payout.aggregate([
            {
                $group: {
                    _id: '$releaseType',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$netAmount' }
                }
            }
        ]);

        const releaseTypeBreakdown = {};
        typeAgg.forEach(t => {
            releaseTypeBreakdown[t._id] = { count: t.count, totalAmount: Math.round(t.totalAmount * 100) / 100 };
        });

        res.json({
            totalPaidOut: Math.round(stats.totalPaidOut * 100) / 100,
            totalCommissionCollected: Math.round(stats.totalCommissionCollected * 100) / 100,
            pendingAmount: Math.round(stats.pendingAmount * 100) / 100,
            failedCount: stats.failedCount,
            completedCount: stats.completedCount,
            totalCount: stats.totalCount,
            releaseTypeBreakdown
        });
    } catch (err) {
        console.error('[Payouts] Admin stats error:', err.message);
        res.status(500).json({ message: 'Failed to load payout stats' });
    }
});

// PUT /api/payouts/:id/retry — admin: retry a failed payout
router.put('/:id/retry', protect, adminOnly, async (req, res) => {
    try {
        const payout = await Payout.findById(req.params.id);
        if (!payout) {
            return res.status(404).json({ message: 'Payout not found' });
        }

        if (payout.payoutStatus !== 'failed') {
            return res.status(400).json({ message: 'Only failed payouts can be retried' });
        }

        payout.payoutStatus = 'pending';
        payout.failureReason = null;
        payout.retryCount += 1;
        await payout.save();

        res.json({ message: 'Payout queued for retry', payout });
    } catch (err) {
        console.error('[Payouts] Retry error:', err.message);
        res.status(500).json({ message: 'Failed to retry payout' });
    }
});

// PUT /api/payouts/:id/complete — admin: manually mark payout as completed
router.put('/:id/complete', protect, adminOnly, async (req, res) => {
    try {
        const payout = await Payout.findById(req.params.id);
        if (!payout) {
            return res.status(404).json({ message: 'Payout not found' });
        }

        if (payout.payoutStatus === 'completed') {
            return res.status(400).json({ message: 'Payout is already completed' });
        }

        payout.payoutStatus = 'completed';
        payout.completedAt = new Date();
        payout.processedAt = payout.processedAt || new Date();
        await payout.save();

        res.json({ message: 'Payout marked as completed', payout });
    } catch (err) {
        console.error('[Payouts] Complete error:', err.message);
        res.status(500).json({ message: 'Failed to complete payout' });
    }
});

// GET /api/payouts/:id/receipt — generate receipt HTML
router.get('/:id/receipt', protect, async (req, res) => {
    try {
        const payout = await Payout.findById(req.params.id).lean();
        if (!payout) {
            return res.status(404).json({ message: 'Payout not found' });
        }

        // Authorization: provider who owns it, or admin
        const isOwner = payout.providerId.toString() === req.user._id.toString();
        const isAdmin = req.user.role === 'admin';
        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'Not authorized to view this receipt' });
        }

        // Get related data
        const [job, provider, payment] = await Promise.all([
            Job.findById(payout.jobId).select('title category').lean(),
            User.findById(payout.providerId).select('name email').lean(),
            Payment.findById(payout.paymentId).select('customerId paystackRef').lean()
        ]);

        let customerName = 'Customer';
        if (payment && payment.customerId) {
            const customer = await User.findById(payment.customerId).select('name email').lean();
            if (customer) customerName = customer.name || customer.email;
        }

        const releaseTypeLabel = {
            customer_confirmed: 'Customer Confirmed',
            auto_released: 'Auto-Released (48h)',
            admin_released: 'Admin Released',
            dispute_resolved: 'Dispute Resolved'
        };

        const receiptDate = payout.completedAt || payout.createdAt;
        const formattedDate = new Date(receiptDate).toLocaleDateString('en-ZA', {
            year: 'numeric', month: 'long', day: 'numeric'
        });

        const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payout Receipt - ${escapeHTML(payout.referenceNumber)}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1a1a2e; background: #f5f5f5; padding: 20px; }
        .receipt { max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; padding: 40px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
        .receipt-header { text-align: center; margin-bottom: 32px; border-bottom: 2px solid #e8e8e8; padding-bottom: 24px; }
        .receipt-header h1 { font-size: 24px; color: #1a1a2e; margin-bottom: 4px; }
        .receipt-header .subtitle { color: #6b7280; font-size: 14px; }
        .receipt-ref { font-family: monospace; font-size: 16px; color: #2563eb; margin-top: 12px; }
        .receipt-section { margin-bottom: 24px; }
        .receipt-section h3 { font-size: 14px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; }
        .receipt-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
        .receipt-row:last-child { border-bottom: none; }
        .receipt-row .label { color: #4b5563; }
        .receipt-row .value { font-weight: 600; }
        .receipt-row.total { border-top: 2px solid #1a1a2e; margin-top: 8px; padding-top: 12px; font-size: 18px; }
        .receipt-row.total .value { color: #059669; }
        .receipt-row.deduction .value { color: #dc2626; }
        .receipt-footer { text-align: center; margin-top: 32px; padding-top: 24px; border-top: 2px solid #e8e8e8; color: #9ca3af; font-size: 12px; }
        .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .status-completed { background: #dcfce7; color: #166534; }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-processing { background: #dbeafe; color: #1e40af; }
        .status-failed { background: #fee2e2; color: #991b1b; }
        @media print {
            body { background: #fff; padding: 0; }
            .receipt { box-shadow: none; padding: 20px; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="receipt">
        <div class="receipt-header">
            <h1>TradeConnect</h1>
            <div class="subtitle">Payout Receipt</div>
            <div class="receipt-ref">${escapeHTML(payout.referenceNumber)}</div>
        </div>

        <div class="receipt-section">
            <h3>Details</h3>
            <div class="receipt-row">
                <span class="label">Date</span>
                <span class="value">${escapeHTML(formattedDate)}</span>
            </div>
            <div class="receipt-row">
                <span class="label">Job</span>
                <span class="value">${escapeHTML(job ? job.title : 'Unknown')}</span>
            </div>
            <div class="receipt-row">
                <span class="label">Category</span>
                <span class="value">${escapeHTML(job ? job.category : 'N/A')}</span>
            </div>
            <div class="receipt-row">
                <span class="label">Provider</span>
                <span class="value">${escapeHTML(provider ? (provider.name || provider.email) : 'Unknown')}</span>
            </div>
            <div class="receipt-row">
                <span class="label">Customer</span>
                <span class="value">${escapeHTML(customerName)}</span>
            </div>
            <div class="receipt-row">
                <span class="label">Release Type</span>
                <span class="value">${escapeHTML(releaseTypeLabel[payout.releaseType] || payout.releaseType)}</span>
            </div>
            <div class="receipt-row">
                <span class="label">Status</span>
                <span class="value"><span class="status-badge status-${payout.payoutStatus}">${escapeHTML(payout.payoutStatus)}</span></span>
            </div>
        </div>

        <div class="receipt-section">
            <h3>Payment Breakdown</h3>
            <div class="receipt-row">
                <span class="label">Gross Amount</span>
                <span class="value">R ${payout.grossAmount.toFixed(2)}</span>
            </div>
            <div class="receipt-row deduction">
                <span class="label">Platform Fee (${Math.round(payout.commissionRate * 100)}%)</span>
                <span class="value">-R ${payout.commissionAmount.toFixed(2)}</span>
            </div>
            <div class="receipt-row total">
                <span class="label">Net Payout</span>
                <span class="value">R ${payout.netAmount.toFixed(2)}</span>
            </div>
        </div>

        <div class="receipt-footer">
            <p>This is an automatically generated receipt from TradeConnect.</p>
            <p style="margin-top: 4px;">Reference: ${escapeHTML(payout.referenceNumber)}${payment && payment.paystackRef ? ' | Payment: ' + escapeHTML(payment.paystackRef) : ''}</p>
        </div>

        <div style="text-align:center; margin-top: 20px;" class="no-print">
            <button onclick="window.print()" style="padding: 10px 24px; background: #2563eb; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-size: 14px;">Print Receipt</button>
        </div>
    </div>
</body>
</html>`;

        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    } catch (err) {
        console.error('[Payouts] Receipt error:', err.message);
        res.status(500).json({ message: 'Failed to generate receipt' });
    }
});

// Helper: escape HTML for receipt
function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

module.exports = router;
