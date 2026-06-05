const { validationResult } = require('express-validator');
const { Komentar, Laporan, User } = require('../models');

/**
 * GET /api/laporan/:laporanId/komentar
 */
const getKomentar = async (req, res, next) => {
  try {
    const laporan = await Laporan.findByPk(req.params.laporanId);
    if (!laporan) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    }

    // User biasa hanya bisa lihat laporan sendiri
    if (req.user.role === 'user' && laporan.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    const where = { laporan_id: req.params.laporanId };

    // User biasa tidak bisa lihat komentar internal
    if (req.user.role === 'user') {
      where.is_internal = false;
    }

    const komentar = await Komentar.findAll({
      where,
      include: [
        { model: User, as: 'komentator', attributes: ['id', 'nama', 'role'] },
      ],
      order: [['createdAt', 'ASC']],
    });

    res.json({ success: true, data: { komentar } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/laporan/:laporanId/komentar
 */
const createKomentar = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const laporan = await Laporan.findByPk(req.params.laporanId);
    if (!laporan) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    }

    // User biasa hanya bisa komentar di laporan sendiri
    if (req.user.role === 'user' && laporan.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    const { isi, is_internal } = req.body;

    // Hanya admin/super_admin yang bisa buat komentar internal
    const isInternal =
      ['admin', 'super_admin'].includes(req.user.role) && is_internal === true;

    const komentar = await Komentar.create({
      isi,
      laporan_id: req.params.laporanId,
      user_id: req.user.id,
      is_internal: isInternal,
    });

    const komentarWithUser = await Komentar.findByPk(komentar.id, {
      include: [{ model: User, as: 'komentator', attributes: ['id', 'nama', 'role'] }],
    });

    res.status(201).json({
      success: true,
      message: 'Komentar berhasil ditambahkan.',
      data: { komentar: komentarWithUser },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/komentar/:id
 */
const updateKomentar = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const komentar = await Komentar.findByPk(req.params.id);
    if (!komentar) {
      return res.status(404).json({ success: false, message: 'Komentar tidak ditemukan.' });
    }

    // Hanya pemilik komentar atau admin/super_admin yang bisa edit
    if (
      komentar.user_id !== req.user.id &&
      !['admin', 'super_admin'].includes(req.user.role)
    ) {
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    const { isi } = req.body;
    await komentar.update({ isi });

    res.json({
      success: true,
      message: 'Komentar berhasil diperbarui.',
      data: { komentar },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/komentar/:id
 */
const deleteKomentar = async (req, res, next) => {
  try {
    const komentar = await Komentar.findByPk(req.params.id);
    if (!komentar) {
      return res.status(404).json({ success: false, message: 'Komentar tidak ditemukan.' });
    }

    // Hanya pemilik komentar atau admin/super_admin yang bisa hapus
    if (
      komentar.user_id !== req.user.id &&
      !['admin', 'super_admin'].includes(req.user.role)
    ) {
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    await komentar.destroy();

    res.json({ success: true, message: 'Komentar berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getKomentar, createKomentar, updateKomentar, deleteKomentar };
