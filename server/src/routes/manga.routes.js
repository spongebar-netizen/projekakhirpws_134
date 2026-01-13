const express = require('express');
const axios = require('axios');
const cache = require('../middleware/cache');
const apiKeyAuth = require('../middleware/apiKeyAuth');
const { Bookmark, MangaStat } = require('../database');
const router = express.Router();

const BASE_URL = 'https://api.jikan.moe/v4/manga';


// Helper to handle errors
const handleError = (res, error) => {
    console.error('API Error:', error.message);
    if (error.response) {
        res.status(error.response.status).json(error.response.data);
    } else {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Search Manga
router.get('/', apiKeyAuth, cache, async (req, res) => {
    try {
        const { q, limit = 10, page = 1 } = req.query;
        const response = await axios.get(BASE_URL, {
            params: { q, limit, page }
        });
        res.json(response.data);
    } catch (error) {
        handleError(res, error);
    }
});

// Get User Bookmarks
router.get('/bookmarks', apiKeyAuth, async (req, res) => {
    try {
        const userId = req.user.id;
        const bookmarks = await Bookmark.findAll({
            where: { userId },
            order: [['createdAt', 'DESC']]
        });

        // Transform to match structure expected by frontend (similar to Jikan API response)
        const formattedBookmarks = bookmarks.map(b => ({
            mal_id: b.mangaId,
            title: b.title,
            images: { jpg: { image_url: b.image_url } },
            score: b.score,
            type: 'Manga' // Default since we only store manga for now
        }));

        res.json({ data: formattedBookmarks });
    } catch (error) {
        console.error('Fetch Bookmarks Error:', error);
        handleError(res, error);
    }
});

// Get Manga Details
router.get('/:id', apiKeyAuth, cache, async (req, res) => {
    try {
        const { id } = req.params;
        const response = await axios.get(`${BASE_URL}/${id}`);
        res.json(response.data);
    } catch (error) {
        handleError(res, error);
    }
});

// Get Manga Reviews
router.get('/:id/reviews', apiKeyAuth, cache, async (req, res) => {
    try {
        const { id } = req.params;
        const response = await axios.get(`${BASE_URL}/${id}/reviews`);
        res.json(response.data);
    } catch (error) {
        handleError(res, error);
    }
});

// Get Manga Recommendations
router.get('/:id/recommendations', apiKeyAuth, cache, async (req, res) => {
    try {
        const { id } = req.params;
        const response = await axios.get(`${BASE_URL}/${id}/recommendations`);
        res.json(response.data);
    } catch (error) {
        handleError(res, error);
    }
});
// POST Bookmark (Server Side)
router.post('/:id/bookmark', apiKeyAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, image_url, score } = req.body;
        const userId = req.user.id; // From apiKeyAuth

        console.log(`[BOOKMARK ATTEMPT] User: ${userId}, Manga: ${id}, Title: ${title}`);

        // Toggle Bookmark
        const existing = await Bookmark.findOne({ where: { userId, mangaId: id } });

        if (existing) {
            console.log(`[BOOKMARK] Removing existing bookmark for ${id}`);
            await existing.destroy();
            return res.json({ bookmarked: false });
        } else {
            console.log(`[BOOKMARK] Creating new bookmark for ${id}`);
            await Bookmark.create({
                userId,
                mangaId: id,
                title,
                image_url,
                score
            });
            return res.json({ bookmarked: true });
        }
    } catch (error) {
        console.error('Bookmark Error:', error);
        res.status(500).json({ error: 'Failed to bookmark' });
    }
});

// Helper to update title for analytics if it was unknown
router.post('/:id/track', apiKeyAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { title } = req.body;
        await MangaStat.update({ title }, { where: { mangaId: id } });
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: 'Tracking error' }); }
});

module.exports = router;
