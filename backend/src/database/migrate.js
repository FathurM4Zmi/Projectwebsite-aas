require('dotenv').config();
const { sequelize } = require('../models');

const migrate = async () => {
  try {
    console.log('Menghubungkan ke database...');
    await sequelize.authenticate();
    console.log('Koneksi berhasil.');

    console.log('Menjalankan migrasi (sync)...');
    await sequelize.sync({ alter: true });
    console.log('Migrasi selesai. Semua tabel telah dibuat/diperbarui.');

    process.exit(0);
  } catch (error) {
    console.error('Migrasi gagal:', error);
    process.exit(1);
  }
};

migrate();
