const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../database');

const router = express.Router();
const JWT_SECRET = 'mangacloud_super_secret_key_2026'; // In production, use env variable

// REGISTER
router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Check if user exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        // Create user
        const newUser = await User.create({
            email,
            password_hash,
            role: email.includes('admin') ? 'admin' : 'user', // Basic Admin logic for demo
            api_key: 'sk_live_' + Math.random().toString(36).substring(2, 15) // Mock API Key generation
        });

        res.status(201).json({ message: 'User registered successfully', userId: newUser.id });
    } catch (error) {
        console.error('Register Error:', error);
        res.status(500).json({ error: 'Server error during registration' });
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Generate Token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                api_key: user.api_key
            }
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ error: 'Server error during login' });
    }
});

// GET USER INFO (Protected)
router.get('/me', async (req, res) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ error: 'Access denied' });
    }

    try {
        const verified = jwt.verify(token, JWT_SECRET);
        const user = await User.findByPk(verified.id, { attributes: ['id', 'email', 'api_key', 'role', 'createdAt'] });
        res.json(user);
    } catch (error) {
        res.status(400).json({ error: 'Invalid token' });
    }
});

// REGENERATE API KEY
router.post('/regenerate-key', async (req, res) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Access denied' });

    try {
        const verified = jwt.verify(token, JWT_SECRET);
        const user = await User.findByPk(verified.id);

        if (!user) return res.status(404).json({ error: 'User not found' });

        // Generate new API Key
        const newApiKey = 'sk_live_' + Math.random().toString(36).substring(2, 15);

        user.api_key = newApiKey;
        await user.save();

        res.json({ api_key: newApiKey });
    } catch (error) {
        console.error('Regenerate Key Error:', error);
        res.status(500).json({ error: 'Failed to regenerate key' });
    }
});

// GET STATS (Admin Only)
router.get('/stats', async (req, res) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Access denied' });

    try {
        const verified = jwt.verify(token, JWT_SECRET);
        if (verified.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { MangaStat, User } = require('../database');

        // Fetch Top stats
        const topManga = await MangaStat.findAll({
            order: [['viewCount', 'DESC']],
            limit: 5
        });

        const totalUsers = await User.count();

        res.json({
            topManga,
            totalUsers
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
