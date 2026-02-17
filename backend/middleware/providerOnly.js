const providerOnly = (req, res, next) => {
    if (req.user.userType !== 'provider') {
        return res.status(403).json({ message: 'Access denied. Providers only.' });
    }
    next();
};

module.exports = { providerOnly };
