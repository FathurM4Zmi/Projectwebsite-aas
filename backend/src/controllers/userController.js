const { validationResult } = require('express-validator');
const { User, Laporan } = require('../models');
const { Op } = require('sequelize');

/**
 * GET /api/users  (super_admin only)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, role, is_active } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (search) {
      where[Op.or] = [
        { nama: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }
    if (role) where.role = role;
    if (is_active !== undefined) where.is_active = is_active === 'true';

    const { count, rows } = await User.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        users: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/:id  (super_admin only)
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [
        {
          model: Laporan,
          as: 'laporan',
          attributes: ['id', 'judul', 'status', 'createdAt'],
          limit: 5,
          order: [['createdAt', 'DESC']],
        },
      ],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/users  (super_admin only)
 */
const createUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { nama, email, password, role, no_telepon, alamat } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar.' });
    }

    const user = await User.create({ nama, email, password, role, no_telepon, alamat });

    res.status(201).json({
      success: true,
      message: 'User berhasil dibuat.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/users/:id  (super_admin only)
 */
const updateUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    const { nama, email, role, no_telepon, alamat, is_active, password } = req.body;

    // Cek email duplikat jika email diubah
    if (email && email !== user.email) {
      const existing = await User.findOne({ where: { email } });
      if (existing) {
        return res.status(409).json({ success: false, message: 'Email sudah digunakan.' });
      }
    }

    const updateData = { nama, email, role, no_telepon, alamat, is_active };
    if (password) updateData.password = password;

    await user.update(updateData);

    res.json({
      success: true,
      message: 'User berhasil diperbarui.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/users/:id  (super_admin only)
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    // Tidak boleh hapus diri sendiri
    if (user.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Tidak dapat menghapus akun sendiri.',
      });
    }

    await user.destroy();

    res.json({ success: true, message: 'User berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };
