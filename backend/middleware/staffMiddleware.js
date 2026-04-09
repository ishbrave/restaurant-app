// Middleware to verify staff privileges
module.exports = (req, res, next) => {
    if (!req.user || !['admin', 'employee'].includes(req.user.role)) {
        return res.status(403).json({ message: 'Staff access required' });
    }
    next();
};
