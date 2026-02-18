const express = require('express');
const crypto = require('crypto');
const axios = require('axios');
const Payment = require('../models/Payment');
const Quote = require('../models/Quote');
const Job = require('../models/Job');
const ProviderProfile = require('../models/ProviderProfile');
const CommissionConfig = require('../models/CommissionConfig');
const Payout = require('../models/Payout');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');
const { customerOnly } = require('../middleware/customerOnly');
const { providerOnly } = require('../middleware/providerOnly');
const { adminOnly } = require('../middleware/adminOnly');

const router = express.Router();

// Helper: generate a unique Paystack reference
function generatePaystackRef() {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = crypto.randomBytes(4).toString('hex').toUpperCase();
    return 'TC-' + ts + '-' + rand;
}

// Helper: call Paystack initialize API
async function paystackInitialize(email, amountInKobo, reference, metadata) {
    const response = await axios.post(
        'https://api.paystack.co/transaction/initialize',
        { email, amount: amountInKobo, reference, currency: 'ZAR', metadata },
        {
            headers: {
                Authorization: 'Bearer ' + process.env.PAYSTACK_SECRET_KEY,
                'Content-Type': 'application/json'
            }
        }
    );
    return response.data;
}

// Helper: verify a transaction via Paystack
async function paystackVerify(reference) {
    const response = await axios.get(
        'https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference),
        {
            headers: { Authorization: 'Bearer ' + process.env.PAYSTACK_SECRET_KEY }
        }
    );
    return response.data;
}

// ==========================================
// POST /api/payments/initialize
// Customer initiates payment for an accepted quote
// ==========================================
router.post('/initialize', protect, customerOnly, async (req, res) => {
    try {
        const { quoteId } = req.body;

        if (!quoteId) {
            return res.status(400).json({ message: 'quoteId is required' });
        }

        // Load quote and verify customer owns the job
        const quote = await Quote.findById(quoteId);
        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }
        if (quote.status !== 'Accepted') {
            return res.status(400).json({ message: 'Only accepted quotes can be paid' });
        }

        const job = await Job.findOne({ _id: quote.jobId, customerId: req.user._id });
        if (!job) {
            return res.status(404).json({ message: 'Job not found or access denied' });
        }
        if (job.status !== 'Awaiting Payment') {
            return res.status(400).json({ message: 'Job is not awaiting payment' });
        }

        // Check for an existing pending payment for this job (prevent duplicates)
        const existingPayment = await Payment.findOne({ jobId: job._id, status: 'pending' });
        if (existingPayment) {
            // Return the existing reference so frontend can retry
            const providerProfile = await ProviderProfile.findOne({ userId: quote.providerId })
                .select('fullName businessName');
            return res.json({
                message: 'Payment already initialized',
                reference: existingPayment.paystackRef,
                publicKey: process.env.PAYSTACK_PUBLIC_KEY,
                amount: existingPayment.totalAmount,
                amountInKobo: existingPayment.amountInKobo,
                breakdown: {
                    calloutFee: existingPayment.calloutFee,
                    labourCost: existingPayment.labourCost,
                    materialsCost: existingPayment.materialsCost,
                    subtotal: existingPayment.subtotal,
                    commissionRate: existingPayment.commissionRate,
                    commissionAmount: existingPayment.commissionAmount,
                    total: existingPayment.totalAmount
                },
                job: {
                    title: job.title,
                    providerName: providerProfile ? providerProfile.fullName : 'Provider'
                }
            });
        }

        // --- SERVER-SIDE AMOUNT CALCULATION ---
        const commissionRate = await CommissionConfig.getCurrentRate();
        const subtotal = quote.calloutFee + quote.labourCost + quote.materialsCost;
        const commissionAmount = Math.round(subtotal * commissionRate * 100) / 100;
        const totalAmount = Math.round((subtotal + commissionAmount) * 100) / 100;
        const amountInKobo = Math.round(totalAmount * 100);

        // Get provider name for metadata
        const providerProfile = await ProviderProfile.findOne({ userId: quote.providerId })
            .select('fullName businessName');

        const reference = generatePaystackRef();

        // Create pending payment record BEFORE calling Paystack
        const payment = new Payment({
            jobId: job._id,
            quoteId: quote._id,
            customerId: req.user._id,
            providerId: quote.providerId,
            calloutFee: quote.calloutFee,
            labourCost: quote.labourCost,
            materialsCost: quote.materialsCost,
            subtotal,
            commissionRate,
            commissionAmount,
            totalAmount,
            amountInKobo,
            providerAmount: Math.round(subtotal * 100) / 100,
            currency: 'ZAR',
            status: 'pending',
            paystackRef: reference,
            isEscrow: true,
            escrowStatus: 'held'
        });
        await payment.save();

        // Initialize with Paystack
        const paystackResponse = await paystackInitialize(
            req.user.email,
            amountInKobo,
            reference,
            {
                jobId: job._id.toString(),
                jobTitle: job.title,
                providerName: providerProfile ? providerProfile.fullName : 'Provider',
                customerId: req.user._id.toString()
            }
        );

        if (!paystackResponse.status) {
            payment.status = 'failed';
            payment.failureReason = 'Paystack initialization failed';
            await payment.save();
            return res.status(502).json({ message: 'Payment gateway unavailable. Please try again.' });
        }

        res.json({
            message: 'Payment initialized',
            reference,
            accessCode: paystackResponse.data.access_code,
            publicKey: process.env.PAYSTACK_PUBLIC_KEY,
            amount: totalAmount,
            amountInKobo,
            breakdown: {
                calloutFee: quote.calloutFee,
                labourCost: quote.labourCost,
                materialsCost: quote.materialsCost,
                subtotal,
                commissionRate,
                commissionAmount,
                total: totalAmount
            },
            job: {
                title: job.title,
                providerName: providerProfile ? providerProfile.fullName : 'Provider'
            }
        });
    } catch (err) {
        console.error('[Payments] Initialize error:', err.message);
        res.status(500).json({ message: 'Failed to initialize payment' });
    }
});

// ==========================================
// GET /api/payments/verify/:reference
// Called by frontend after Paystack popup closes
// ==========================================
router.get('/verify/:reference', protect, customerOnly, async (req, res) => {
    try {
        const { reference } = req.params;

        const payment = await Payment.findOne({ paystackRef: reference });
        if (!payment) {
            return res.status(404).json({ message: 'Payment record not found' });
        }

        // Verify customer owns this payment
        if (payment.customerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // If webhook already processed this, return current status
        if (payment.status === 'successful') {
            return res.json({ status: 'successful', payment: { _id: payment._id, totalAmount: payment.totalAmount } });
        }

        // Double-check with Paystack API
        const paystackData = await paystackVerify(reference);

        if (paystackData.data && paystackData.data.status === 'success') {
            if (payment.status !== 'successful') {
                payment.status = 'successful';
                payment.method = paystackData.data.channel || 'unknown';
                payment.paystackTransactionId = String(paystackData.data.id);
                payment.webhookVerifiedAt = new Date();
                payment.heldAt = new Date();
                payment.escrowStatus = 'held';
                await payment.save();

                // Advance job status
                await Job.findByIdAndUpdate(payment.jobId, {
                    status: 'Paid - Awaiting Start',
                    updatedAt: Date.now()
                });
            }
            return res.json({ status: 'successful', payment: { _id: payment._id, totalAmount: payment.totalAmount } });
        } else {
            payment.status = 'failed';
            payment.failureReason = paystackData.data ? paystackData.data.gateway_response : 'Verification failed';
            await payment.save();
            return res.json({ status: 'failed', message: payment.failureReason });
        }
    } catch (err) {
        console.error('[Payments] Verify error:', err.message);
        res.status(500).json({ message: 'Verification failed' });
    }
});

// ==========================================
// GET /api/payments/job/:jobId
// Retrieve payment details for a job
// ==========================================
router.get('/job/:jobId', protect, async (req, res) => {
    try {
        const job = await Job.findById(req.params.jobId);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Only the customer or the assigned provider can view payment
        const isCustomer = job.customerId.toString() === req.user._id.toString();
        let isProvider = false;
        if (req.user.userType === 'provider') {
            const quote = await Quote.findOne({
                jobId: job._id,
                providerId: req.user._id,
                status: 'Accepted'
            });
            isProvider = !!quote;
        }

        if (!isCustomer && !isProvider) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const payment = await Payment.findOne({ jobId: req.params.jobId })
            .sort({ createdAt: -1 });

        if (!payment) {
            return res.json({ payment: null });
        }

        const responsePayment = {
            _id: payment._id,
            status: payment.status,
            totalAmount: payment.totalAmount,
            currency: payment.currency,
            method: payment.method,
            isEscrow: payment.isEscrow,
            escrowStatus: payment.escrowStatus,
            heldAt: payment.heldAt,
            releasedAt: payment.releasedAt,
            escrowReleasedAt: payment.escrowReleasedAt,
            providerAmount: payment.providerAmount,
            disputeStatus: payment.disputeStatus,
            createdAt: payment.createdAt
        };

        if (isCustomer) {
            responsePayment.calloutFee = payment.calloutFee;
            responsePayment.labourCost = payment.labourCost;
            responsePayment.materialsCost = payment.materialsCost;
            responsePayment.subtotal = payment.subtotal;
            responsePayment.commissionRate = payment.commissionRate;
            responsePayment.commissionAmount = payment.commissionAmount;
        }

        res.json({ payment: responsePayment });
    } catch (err) {
        console.error('[Payments] Get job payment error:', err.message);
        res.status(500).json({ message: 'Failed to load payment details' });
    }
});

// ==========================================
// POST /api/payments/webhook
// Paystack webhook — authoritative payment confirmation
// ==========================================
router.post('/webhook', async (req, res) => {
    // Immediately acknowledge receipt
    res.status(200).send('OK');

    try {
        // Verify the webhook signature using HMAC SHA512
        const signature = req.headers['x-paystack-signature'];
        if (!signature) {
            console.error('[Payments] Webhook: missing signature header');
            return;
        }

        const rawBody = typeof req.body === 'string' ? req.body : (Buffer.isBuffer(req.body) ? req.body : JSON.stringify(req.body));
        const hash = crypto
            .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
            .update(rawBody)
            .digest('hex');

        if (hash !== signature) {
            console.error('[Payments] Webhook: signature mismatch');
            return;
        }

        const event = typeof req.body === 'object' && !Buffer.isBuffer(req.body)
            ? req.body
            : JSON.parse(rawBody.toString());

        if (event.event === 'charge.success') {
            const reference = event.data.reference;
            const payment = await Payment.findOne({ paystackRef: reference });

            if (!payment) {
                console.error('[Payments] Webhook: no payment found for ref:', reference);
                return;
            }

            // Idempotency: skip if already processed
            if (payment.status === 'successful') {
                console.log('[Payments] Webhook: already processed ref:', reference);
                return;
            }

            // Validate amount to prevent short-payment attacks
            if (event.data.amount !== payment.amountInKobo) {
                console.error('[Payments] Webhook: amount mismatch for ref:', reference,
                    'expected:', payment.amountInKobo, 'got:', event.data.amount);
                payment.status = 'failed';
                payment.failureReason = 'Amount mismatch detected';
                await payment.save();
                return;
            }

            payment.status = 'successful';
            payment.method = event.data.channel || 'unknown';
            payment.paystackTransactionId = String(event.data.id);
            payment.webhookVerifiedAt = new Date();
            payment.heldAt = new Date();
            payment.escrowStatus = 'held';
            await payment.save();

            // Advance job status
            await Job.findByIdAndUpdate(payment.jobId, {
                status: 'Paid - Awaiting Start',
                updatedAt: Date.now()
            });

            // System message: payment received
            await Message.createSystemMessage(payment.jobId, 'Payment received — job is starting soon.');

            console.log('[Payments] Webhook: payment successful for job:', payment.jobId);
        }
    } catch (err) {
        console.error('[Payments] Webhook processing error:', err.message);
    }
});

// ==========================================
// GET /api/payments/escrow/balance
// Provider's escrow balance summary
// ==========================================
router.get('/escrow/balance', protect, providerOnly, async (req, res) => {
    try {
        const payments = await Payment.find({
            providerId: req.user._id,
            status: 'successful'
        }).select('jobId providerAmount commissionAmount totalAmount escrowStatus heldAt releasedAt');

        let inEscrow = 0;
        let available = 0;
        let totalEarned = 0;

        const jobs = [];
        for (const p of payments) {
            if (p.escrowStatus === 'held' || p.escrowStatus === 'disputed') {
                inEscrow += p.providerAmount;
            } else if (p.escrowStatus === 'released') {
                available += p.providerAmount;
                totalEarned += p.providerAmount;
            }
            jobs.push({
                jobId: p.jobId,
                providerAmount: p.providerAmount,
                commissionAmount: p.commissionAmount,
                totalAmount: p.totalAmount,
                escrowStatus: p.escrowStatus,
                heldAt: p.heldAt,
                releasedAt: p.releasedAt
            });
        }

        res.json({
            inEscrow: Math.round(inEscrow * 100) / 100,
            available: Math.round(available * 100) / 100,
            totalEarned: Math.round(totalEarned * 100) / 100,
            jobs
        });
    } catch (err) {
        console.error('[Payments] Escrow balance error:', err.message);
        res.status(500).json({ message: 'Failed to load escrow balance' });
    }
});

// ==========================================
// POST /api/payments/:id/refund
// Admin refunds a payment
// ==========================================
router.post('/:id/refund', protect, adminOnly, async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        if (payment.escrowStatus === 'refunded') {
            return res.status(400).json({ message: 'Payment already refunded' });
        }

        if (payment.escrowStatus === 'released') {
            return res.status(400).json({ message: 'Cannot refund released payment' });
        }

        const { resolution } = req.body;

        payment.escrowStatus = 'refunded';
        payment.status = 'refunded';
        payment.refundedAt = new Date();
        payment.refundedCommission = payment.commissionAmount;
        payment.isCommissionRefunded = true;
        if (resolution) {
            payment.disputeResolution = resolution;
        }
        await payment.save();

        // Cancel the job
        await Job.findByIdAndUpdate(payment.jobId, {
            status: 'Cancelled',
            updatedAt: Date.now()
        });

        res.json({
            message: 'Payment refunded and job cancelled',
            escrowStatus: 'refunded',
            refundedAt: payment.refundedAt
        });
    } catch (err) {
        console.error('[Payments] Refund error:', err.message);
        res.status(500).json({ message: 'Failed to process refund' });
    }
});

// ==========================================
// POST /api/payments/:id/release
// Admin force-releases escrow to provider
// ==========================================
router.post('/:id/release', protect, adminOnly, async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        if (payment.status !== 'successful') {
            return res.status(400).json({ message: 'Only successful payments can be released' });
        }

        if (payment.escrowStatus === 'released') {
            return res.status(400).json({ message: 'Payment already released' });
        }

        if (payment.escrowStatus === 'refunded') {
            return res.status(400).json({ message: 'Cannot release a refunded payment' });
        }

        payment.escrowStatus = 'released';
        payment.releasedAt = new Date();
        payment.escrowReleasedAt = new Date();
        payment.autoReleaseAt = null;
        if (payment.disputeStatus === 'open') {
            payment.disputeStatus = 'resolved';
            payment.disputeResolvedAt = new Date();
            payment.disputeOutcome = 'released_to_provider';
        }
        await payment.save();

        // Create payout record
        const payout = await Payout.createFromRelease(payment, 'admin_released');

        // Update job status
        await Job.findByIdAndUpdate(payment.jobId, {
            status: 'Completed',
            updatedAt: Date.now()
        });

        res.json({
            message: 'Payment released to provider',
            escrowStatus: 'released',
            releasedAt: payment.releasedAt,
            payout: {
                _id: payout._id,
                referenceNumber: payout.referenceNumber,
                netAmount: payout.netAmount,
                payoutStatus: payout.payoutStatus
            }
        });
    } catch (err) {
        console.error('[Payments] Admin release error:', err.message);
        res.status(500).json({ message: 'Failed to release payment' });
    }
});

module.exports = router;
