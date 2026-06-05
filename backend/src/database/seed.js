require('dotenv').config();
const { sequelize, User, Laporan, Komentar } = require('../models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('Koneksi berhasil. Memulai seeding...');

    // Buat super admin
    const superAdmin = await User.findOrCreate({
      where: { email: 'superadmin@pelaporan.com' },
      defaults: {
        nama: 'Super Admin',
        email: 'superadmin@pelaporan.com',
        password: 'superadmin123',
        role: 'super_admin',
        no_telepon: '081234567890',
      },
    });
    console.log('Super Admin:', superAdmin[1] ? 'dibuat' : 'sudah ada');

    // Buat admin
    const admin = await User.findOrCreate({
      where: { email: 'admin@pelaporan.com' },
      defaults: {
        nama: 'Admin Pelaporan',
        email: 'admin@pelaporan.com',
        password: 'admin123',
        role: 'admin',
        no_telepon: '081234567891',
      },
    });
    console.log('Admin:', admin[1] ? 'dibuat' : 'sudah ada');

    // Buat user biasa
    const user = await User.findOrCreate({
      where: { email: 'user@pelaporan.com' },
      defaults: {
        nama: 'Budi Santoso',
        email: 'user@pelaporan.com',
        password: 'user123',
        role: 'user',
        no_telepon: '081234567892',
        alamat: 'Jl. Contoh No. 1, Jakarta',
      },
    });
    console.log('User:', user[1] ? 'dibuat' : 'sudah ada');

    // Buat contoh laporan
    const laporan = await Laporan.findOrCreate({
      where: { judul: 'Jalan Berlubang di Jl. Sudirman' },
      defaults: {
        judul: 'Jalan Berlubang di Jl. Sudirman',
        deskripsi: 'Terdapat lubang besar di tengah jalan yang membahayakan pengendara.',
        kategori: 'infrastruktur',
        status: 'menunggu',
        lokasi: 'Jl. Sudirman No. 10, Jakarta Pusat',
        user_id: user[0].id,
        gambar: [],
      },
    });
    console.log('Laporan contoh:', laporan[1] ? 'dibuat' : 'sudah ada');

    // Buat contoh komentar
    if (laporan[1]) {
      await Komentar.create({
        isi: 'Laporan Anda telah kami terima dan sedang dalam proses penanganan.',
        laporan_id: laporan[0].id,
        user_id: admin[0].id,
        is_internal: false,
      });
      console.log('Komentar contoh dibuat.');
    }

    console.log('\n=== Seeding selesai ===');
    console.log('Akun yang tersedia:');
    console.log('  Super Admin : superadmin@pelaporan.com / superadmin123');
    console.log('  Admin       : admin@pelaporan.com / admin123');
    console.log('  User        : user@pelaporan.com / user123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding gagal:', error);
    process.exit(1);
  }
};

seed();
