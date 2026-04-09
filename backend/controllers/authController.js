const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Handle user login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user._id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Handle user registration
exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const exists = await User.findOne({ $or: [{ username }, { email }] });
        if (exists) return res.status(400).json({ message: 'User already exists' });

        const user = new User({ username, email, password, role: 'customer' });
        await user.save();
        res.status(201).json({ message: 'User created successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Create demo admin if not exists (seed endpoint)
exports.seedAdmin = async (req, res) => {
    try {
        const existingAdmin = await User.findOne({ role: 'admin' });
        if (existingAdmin) {
            return res.json({ message: 'Admin already exists', admin: existingAdmin });
        }

        const adminData = {
            username: 'admin',
            email: 'admin@restaurant.com',
            password: 'Admin123!',
            role: 'admin'
        };

        const admin = new User(adminData);
        await admin.save();
        res.status(201).json({ message: 'Admin user created', admin: { username: admin.username, email: admin.email, role: admin.role } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};