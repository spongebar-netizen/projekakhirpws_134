const NodeCache = require('node-cache');

// StdTTL: 300 seconds (5 minutes)
const cache = new NodeCache({ stdTTL: 300 });

const cacheMiddleware = (req, res, next) => {
    // Generate cache key based on the request URL (e.g., /api/manga?q=naruto)
    const key = req.originalUrl || req.url;

    // Check if key exists in cache
    const cachedResponse = cache.get(key);

    if (cachedResponse) {
        // Serve from cache
        console.log(`[CACHE HIT] ${key}`);
        res.set('X-Cache', 'HIT'); // Add header for verification
        return res.json(cachedResponse);
    }

    // If not in cache, intercept response to store it
    console.log(`[CACHE MISS] ${key}`);
    res.set('X-Cache', 'MISS');

    // Override res.json to capture the data before sending
    const originalJson = res.json;
    res.json = (body) => {
        // Store in cache
        cache.set(key, body);
        res.json = originalJson; // Restore original function
        return res.json(body); // Send response
    };

    next();
};

module.exports = cacheMiddleware;
