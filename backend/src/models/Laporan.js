const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Laporan = sequelize.define(
  'Laporan',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    judul: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    kategori: {
      type: DataTypes.ENUM(
        'infrastruktur',
        'lingkungan',
        'keamanan',
        'sosial',
        'lainnya'
      ),
      defaultValue: 'lainnya',
    },
    status: {
      type: DataTypes.ENUM(
        'menunggu',
        'diproses',
        'selesai',
        'ditolak'
      ),
      defaultValue: 'menunggu',
    },
    lokasi: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true,
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true,
    },
    gambar: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
      comment: 'Array of image filenames',
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    catatan_admin: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'laporan',
    timestamps: true,
  }
);

module.exports = Laporan;
