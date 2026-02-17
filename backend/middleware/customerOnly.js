const customerOnly = (req, res, next) => {
    if (req.user.userType !== 'customer') {
        return res.status(403).json({ message: 'Access denied. Customers only.' });
    }
    next();
};

module.exports = { customerOnly };
