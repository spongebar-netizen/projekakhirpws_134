const { sequelize, User, Bookmark } = require('./server/src/database');

async function inspect() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const users = await User.findAll();
        console.log('--- USERS ---');
        users.forEach(u => console.log(`ID: ${u.id}, Email: ${u.email}, API_KEY: ${u.api_key}`));

        const bookmarks = await Bookmark.findAll();
        console.log('--- BOOKMARKS ---');
        bookmarks.forEach(b => console.log(`ID: ${b.id}, UserID: ${b.userId}, MangaID: ${b.mangaId}, Title: ${b.title}`));

    } catch (error) {
        console.error('Unable to connect to the database:', error);
    } finally {
        await sequelize.close();
    }
}


inspect();
