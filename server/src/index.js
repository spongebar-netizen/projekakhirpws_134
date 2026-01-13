const express = require('express');
const cors = require('cors');
const scanner = require('swagger-ui-express');
const yaml = require('yamljs');
const mangaRoutes = require('./routes/manga.routes');
const authRoutes = require('./routes/auth');
const apiLimiter = require('./middleware/rateLimit');
const { sequelize } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;
// Restart trigger: Port change to 3001

console.log('--- SERVER STARTING ON PORT ' + PORT + ' ---');

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key']
}));
app.use(express.json());

// Swagger Documentation
const swaggerDocument = yaml.load('./src/swagger.yaml');
app.use('/api/docs', scanner.serve, scanner.setup(swaggerDocument, {
    customCss: '.swagger-ui .topbar { display: none } .swagger-ui { background-color: #0a0a0a; color: white } .swagger-ui .info .title { color: white } .swagger-ui .info p { color: #ccc }',
    customSiteTitle: "MangaCloud API Docs"
}));

// Routes
app.use('/api/manga', apiLimiter, mangaRoutes);
app.use('/api/auth', authRoutes);

// Root Endpoint
app.get('/', (req, res) => {
    res.send({
        message: 'Welcome to Portal Komik API',
        documentation: '/api/docs',
        endpoints: {
            manga: '/api/manga',
            search: '/api/manga?q={query}'
        }
    });
});

app.listen(PORT, async () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Documentation available at http://localhost:${PORT}/api/docs`);

    try {
        await sequelize.sync({ alter: true });
        console.log('Database synced successfully.');
    } catch (error) {
        console.error('Database sync failed:', error);
    }
});
