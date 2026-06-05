const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Komentar = sequelize.define(
  'Komentar',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    isi: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    laporan_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    is_internal: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Komentar internal hanya terlihat oleh admin/super_admin',
    },
  },
  {
    tableName: 'komentar',
    timestamps: true,
  }
);

module.exports = Komentar;
