const { validationResult } = require('express-validator');
const { Laporan, User, Komentar } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');

/**
 * GET /api/laporan/semua  — semua laporan untuk user yang login (bisa lihat milik orang lain)
 */
const getAllLaporanPublik = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, status, kategori, search } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (status) where.status = status;
    if (kategori) where.kategori = kategori;
    if (search) {
      where[Op.or] = [
        { judul: { [Op.like]: `%${search}%` } },
        { deskripsi: { [Op.like]: `%${search}%` } },
        { lokasi: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Laporan.findAndCountAll({
      where,
      include: [{ model: User, as: 'pelapor', attributes: ['id', 'nama'] }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        laporan: rows,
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
 * GET /api/laporan
 * - user: hanya laporan milik sendiri
 * - admin/super_admin: semua laporan
 */
const getAllLaporan = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, kategori, search } = req.query;
    const offset = (page - 1) * limit;

    const where = {};

    // User biasa hanya lihat laporan sendiri
    if (req.user.role === 'user') {
      where.user_id = req.user.id;
    }

    if (status) where.status = status;
    if (kategori) where.kategori = kategori;
    if (search) {
      where[Op.or] = [
        { judul: { [Op.like]: `%${search}%` } },
        { deskripsi: { [Op.like]: `%${search}%` } },
        { lokasi: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Laporan.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'pelapor',
          attributes: ['id', 'nama', 'email'],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        laporan: rows,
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
 * GET /api/laporan/:id
 */
const getLaporanById = async (req, res, next) => {
  try {
    const laporan = await Laporan.findByPk(req.params.id, {
      include: [
        { model: User, as: 'pelapor', attributes: ['id', 'nama', 'email'] },
        {
          model: Komentar,
          as: 'komentar',
          where: req.user.role === 'user' ? { is_internal: false } : {},
          required: false,
          include: [
            { model: User, as: 'komentator', attributes: ['id', 'nama', 'role'] },
          ],
          order: [['createdAt', 'ASC']],
        },
      ],
    });

    if (!laporan) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    }

    // User biasa hanya bisa lihat laporan sendiri
    if (req.user.role === 'user' && laporan.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    res.json({ success: true, data: { laporan } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/laporan
 */
const createLaporan = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Hapus file yang sudah terupload jika validasi gagal
      if (req.files) {
        req.files.forEach((f) => fs.unlinkSync(f.path));
      }
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { judul, deskripsi, kategori, lokasi, latitude, longitude } = req.body;

    // Kumpulkan nama file gambar yang diupload
    const gambar = req.files ? req.files.map((f) => f.filename) : [];

    const laporan = await Laporan.create({
      judul,
      deskripsi,
      kategori,
      lokasi,
      latitude,
      longitude,
      gambar,
      user_id: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Laporan berhasil dibuat.',
      data: { laporan },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/laporan/:id
 * - user: hanya bisa edit laporan sendiri yang masih "menunggu"
 * - admin/super_admin: bisa edit semua field termasuk status
 */
const updateLaporan = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const laporan = await Laporan.findByPk(req.params.id);
    if (!laporan) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    }

    // User biasa: hanya bisa edit laporan sendiri yang masih menunggu
    if (req.user.role === 'user') {
      if (laporan.user_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Akses ditolak.' });
      }
      if (laporan.status !== 'menunggu') {
        return res.status(400).json({
          success: false,
          message: 'Laporan yang sudah diproses tidak dapat diedit.',
        });
      }
    }

    const { judul, deskripsi, kategori, lokasi, latitude, longitude, status, catatan_admin } =
      req.body;

    // Gambar baru jika ada upload
    let gambar = laporan.gambar;
    if (req.files && req.files.length > 0) {
      // Hapus gambar lama
      if (laporan.gambar && laporan.gambar.length > 0) {
        laporan.gambar.forEach((filename) => {
          const filePath = path.join(__dirname, '../../uploads', filename);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        });
      }
      gambar = req.files.map((f) => f.filename);
    }

    const updateData = { judul, deskripsi, kategori, lokasi, latitude, longitude, gambar };

    // Hanya admin/super_admin yang bisa ubah status dan catatan
    if (['admin', 'super_admin'].includes(req.user.role)) {
      if (status) updateData.status = status;
      if (catatan_admin !== undefined) updateData.catatan_admin = catatan_admin;
    }

    await laporan.update(updateData);

    res.json({
      success: true,
      message: 'Laporan berhasil diperbarui.',
      data: { laporan },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/laporan/:id
 * - user: hanya bisa hapus laporan sendiri yang masih "menunggu"
 * - admin/super_admin: bisa hapus semua
 */
const deleteLaporan = async (req, res, next) => {
  try {
    const laporan = await Laporan.findByPk(req.params.id);
    if (!laporan) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    }

    if (req.user.role === 'user') {
      if (laporan.user_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Akses ditolak.' });
      }
      if (laporan.status !== 'menunggu') {
        return res.status(400).json({
          success: false,
          message: 'Laporan yang sudah diproses tidak dapat dihapus.',
        });
      }
    }

    // Hapus file gambar
    if (laporan.gambar && laporan.gambar.length > 0) {
      laporan.gambar.forEach((filename) => {
        const filePath = path.join(__dirname, '../../uploads', filename);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      });
    }

    await laporan.destroy();

    res.json({ success: true, message: 'Laporan berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/laporan/:id/status  (admin/super_admin only)
 */
const updateStatus = async (req, res, next) => {
  try {
    const { status, catatan_admin } = req.body;

    const laporan = await Laporan.findByPk(req.params.id);
    if (!laporan) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    }

    await laporan.update({ status, catatan_admin });

    res.json({
      success: true,
      message: 'Status laporan berhasil diperbarui.',
      data: { laporan },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllLaporanPublik,
  getAllLaporan,
  getLaporanById,
  createLaporan,
  updateLaporan,
  deleteLaporan,
  updateStatus,
};
