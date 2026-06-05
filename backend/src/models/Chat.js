const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Chat = sequelize.define(
  'Chat',
  {
    id: {
      type: DataTypes.CHAR(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // format: user_{userId}
    room_id: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    sender_id: {
      type: DataTypes.CHAR(36),
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },

    pesan: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    is_read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: 'chat',
    timestamps: true,
  }
);

module.exports = Chat;