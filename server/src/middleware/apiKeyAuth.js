const { User, MangaStat } = require('../database');

const apiKeyAuth = async (req, res, next) => {
    try {
        const apiKey = req.header('x-api-key') || req.query.api_key;

        console.log(`[AUTH] URL: ${req.originalUrl}, Method: ${req.method}`);
        console.log(`[AUTH] Received Key: ${apiKey ? apiKey.substring(0, 10) + '...' : 'NONE'}`);

        if (!apiKey) {
            console.warn('[AUTH] Missing API Key');
            return res.status(401).json({ error: 'API Key is missing. Access denied.' });
        }

        // Validate Key
        const user = await User.findOne({ where: { api_key: apiKey } });

        if (!user) {
            console.warn(`[AUTH] Invalid API Key: ${apiKey}`);
            return res.status(401).json({ error: 'Invalid API Key' });
        }

        console.log(`[AUTH] Authenticated User: ${user.email} (${user.id})`);

        // Attach user to request
        req.user = user;

        // TRACKING LOGIC (Only for Manga Details endpoints)
        // If the route is accessing a specific manga (e.g. /:id), increment view count
        // We can detect this if 'id' param exists
        if (req.params.id) {
            const mangaId = req.params.id;
            // Simple check to ensure it's a number (ID)
            if (!isNaN(mangaId)) {
                // Find or Create Stat
                // Note: We might not have the title here easily if it's just a GET /id
                // So we usually upsert. For simplicity, we just increment if exists, 
                // or create if we can get title later. 
                // Actually, let's just create if not exists with a placeholder or fetch it? 
                // For performance, we'll just upsert the ID and increment. 
                // The title might be updated when we actually fetch the data in the route handler.
                // But since this is middleware, we run BEFORE the handler. 
                // Let's just track the ID for now.

                const [stat] = await MangaStat.findOrCreate({
                    where: { mangaId: mangaId },
                    defaults: { title: 'Unknown', viewCount: 0 }
                });
                await stat.increment('viewCount');
            }
        }

        next();
    } catch (error) {
        console.error('API Auth Error:', error);
        res.status(500).json({ error: 'Server error during authentication' });
    }
};

module.exports = apiKeyAuth;

