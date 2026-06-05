const express = require('express');
const router = express.Router();
const {
  getAllLaporanPublik,
  getAllLaporan,
  getLaporanById,
  createLaporan,
  updateLaporan,
  deleteLaporan,
  updateStatus,
} = require('../controllers/laporanController');
const { getKomentar, createKomentar } = require('../controllers/komentarController');
const { verifyToken } = require('../middleware/auth');
const { isAdmin } = require('../middleware/role');
const upload = require('../middleware/upload');
const { createLaporanValidator, updateLaporanValidator } = require('../validators/laporanValidator');
const { createKomentarValidator } = require('../validators/komentarValidator');

// Semua route laporan butuh autentikasi
router.use(verifyToken);

// GET /api/laporan/semua — semua laporan (user bisa lihat milik orang lain)
// HARUS sebelum /:id agar tidak tertangkap sebagai ID
router.get('/semua', getAllLaporanPublik);

// GET /api/laporan — laporan milik sendiri (user) atau semua (admin)
router.get('/', getAllLaporan);

// POST /api/laporan
router.post('/', upload.array('gambar', 5), createLaporanValidator, createLaporan);

// GET /api/laporan/:id
router.get('/:id', getLaporanById);

// PUT /api/laporan/:id
router.put('/:id', upload.array('gambar', 5), updateLaporanValidator, updateLaporan);

// DELETE /api/laporan/:id
router.delete('/:id', deleteLaporan);

// PATCH /api/laporan/:id/status  (admin/super_admin only)
router.patch('/:id/status', isAdmin, updateStatus);

// GET /api/laporan/:laporanId/komentar
router.get('/:laporanId/komentar', getKomentar);

// POST /api/laporan/:laporanId/komentar
router.post('/:laporanId/komentar', createKomentarValidator, createKomentar);

module.exports = router;
