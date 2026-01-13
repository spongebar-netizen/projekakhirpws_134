const { sequelize, User, Bookmark } = require('./src/database');

async function inspect() {
    try {
        await sequelize.authenticate();
        const users = await User.findAll();
        console.log('USERS:');
        users.forEach(u => console.log(`${u.email} : ${u.id}`));

        const bookmarks = await Bookmark.findAll();
        console.log('BOOKMARKS:');
        bookmarks.forEach(b => console.log(`Manga ${b.mangaId} : User ${b.userId}`));

    } catch (error) { console.error(error); }
    finally { await sequelize.close(); }
}
inspect();

