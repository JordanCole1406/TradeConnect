require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customer');
const providerRoutes = require('./routes/provider');
const verificationRoutes = require('./routes/verification');
const adminRoutes = require('./routes/admin');
const jobRoutes = require('./routes/jobs');
const providerSearchRoutes = require('./routes/providerSearch');
const quoteRoutes = require('./routes/quotes');
const paymentRoutes = require('./routes/payments');

const app = express();

// Middleware
app.use(cors());
// Raw body parser for Paystack webhook signature verification (must be before express.json)
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '8mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/provider', providerRoutes);
app.use('/api/provider/verification', verificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/providers', providerSearchRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/payments', paymentRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('[Server] Error:', err.stack);
    res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`[Server] Running on port ${PORT}`);
    });
});
