const { sequelize, User } = require('./src/database');
async function getKeys() {
    await sequelize.authenticate();
    const user = await User.findOne({ where: { email: 'fatan123@gmail.com' } });
    if (user) console.log(`KEY: ${user.api_key}`);
    else console.log('User not found');
    await sequelize.close();
}
getKeys();
