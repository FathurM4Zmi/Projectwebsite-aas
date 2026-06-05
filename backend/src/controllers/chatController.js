const { Chat, User } = require('../models');
const { Op } = require('sequelize');

/**
 * GET /api/chat/:roomId — ambil riwayat chat
 */
const getRiwayat = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const user = req.user;

    // User biasa hanya boleh akses room miliknya sendiri
    if (user.role === 'user' && roomId !== `user_${user.id}`) {
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    const pesan = await Chat.findAll({
      where: { room_id: roomId },
      include: [{ model: User, as: 'pengirim', attributes: ['id', 'nama', 'role'] }],
      order: [['createdAt', 'ASC']],
      limit: 100,
    });

    // Tandai pesan sebagai sudah dibaca
    const otherSide = user.role === 'user'
      ? { sender_id: { [Op.ne]: user.id } }
      : { sender_id: { [Op.ne]: user.id } };

    await Chat.update(
      { is_read: true },
      { where: { room_id: roomId, is_read: false, ...otherSide } }
    );

    res.json({ success: true, data: { pesan } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/chat/rooms — daftar room (admin/super_admin only)
 */
const getRooms = async (req, res, next) => {
  try {
    // Ambil semua user yang pernah chat
    const rooms = await Chat.findAll({
      attributes: ['room_id'],
      group: ['room_id'],
    });

    const roomIds = rooms.map((r) => r.room_id);

    // Ambil info user dan unread count per room
    const result = await Promise.all(
      roomIds.map(async (roomId) => {
        const userId = roomId.replace('user_', '');
        const user = await User.findByPk(userId, {
          attributes: ['id', 'nama', 'email', 'role'],
        });
        const unread = await Chat.count({
          where: {
            room_id: roomId,
            is_read: false,
            sender_id: userId, // pesan dari user yang belum dibaca admin
          },
        });
        const lastMsg = await Chat.findOne({
          where: { room_id: roomId },
          order: [['createdAt', 'DESC']],
          attributes: ['pesan', 'createdAt', 'sender_id'],
        });
        return { room_id: roomId, user, unread, last_message: lastMsg };
      })
    );

    res.json({ success: true, data: { rooms: result.filter((r) => r.user) } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/chat/:roomId — kirim pesan via REST (fallback)
 */
const kirimPesan = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const { pesan } = req.body;
    const user = req.user;

    if (!pesan?.trim()) {
      return res.status(400).json({ success: false, message: 'Pesan tidak boleh kosong.' });
    }

    if (user.role === 'user' && roomId !== `user_${user.id}`) {
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    const chat = await Chat.create({
      room_id: roomId,
      sender_id: user.id,
      pesan: pesan.trim(),
    });

    const chatWithUser = await Chat.findByPk(chat.id, {
      include: [{ model: User, as: 'pengirim', attributes: ['id', 'nama', 'role'] }],
    });

    res.status(201).json({ success: true, data: { pesan: chatWithUser } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRiwayat, getRooms, kirimPesan };
