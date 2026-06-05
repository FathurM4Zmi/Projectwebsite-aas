const sequelize = require('../config/database');
const User = require('./User');
const Laporan = require('./Laporan');
const Komentar = require('./Komentar');
const Chat = require('./Chat');

// User - Laporan (one to many)
User.hasMany(Laporan, { foreignKey: 'user_id', as: 'laporan' });
Laporan.belongsTo(User, { foreignKey: 'user_id', as: 'pelapor' });

// Laporan - Komentar (one to many)
Laporan.hasMany(Komentar, { foreignKey: 'laporan_id', as: 'komentar' });
Komentar.belongsTo(Laporan, { foreignKey: 'laporan_id', as: 'laporan' });

// User - Komentar (one to many)
User.hasMany(Komentar, { foreignKey: 'user_id', as: 'komentar' });
Komentar.belongsTo(User, { foreignKey: 'user_id', as: 'komentator' });

// User - Chat (one to many)
User.hasMany(Chat, { foreignKey: 'sender_id', as: 'pesan_terkirim' });
Chat.belongsTo(User, { foreignKey: 'sender_id', as: 'pengirim' });

module.exports = { sequelize, User, Laporan, Komentar, Chat };
