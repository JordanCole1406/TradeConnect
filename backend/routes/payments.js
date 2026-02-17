const express = require('express');
const crypto = require('crypto');
const axios = require('axios');
const Payment = require('../models/Payment');
const Quote = require('../models/Quote');
const Job = require('../models/Job');
const ProviderProfile = require('../models/ProviderProfile');
const { protect } = require('../middleware/auth');
const { customerOnly } = require('../middleware/customerOnly');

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
        const commissionRate = parseFloat(process.env.COMMISSION_RATE) || 0.10;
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
            currency: 'ZAR',
            status: 'pending',
            paystackRef: reference,
            isEscrow: true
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
            escrowReleasedAt: payment.escrowReleasedAt,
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
            await payment.save();

            // Advance job status
            await Job.findByIdAndUpdate(payment.jobId, {
                status: 'Paid - Awaiting Start',
                updatedAt: Date.now()
            });

            console.log('[Payments] Webhook: payment successful for job:', payment.jobId);
        }
    } catch (err) {
        console.error('[Payments] Webhook processing error:', err.message);
    }
});

module.exports = router;
