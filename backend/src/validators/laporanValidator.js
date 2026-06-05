const { body } = require('express-validator');

const createLaporanValidator = [
  body('judul').trim().notEmpty().withMessage('Judul wajib diisi.').isLength({ max: 200 }),
  body('deskripsi').trim().notEmpty().withMessage('Deskripsi wajib diisi.'),
  body('kategori')
    .optional()
    .isIn(['infrastruktur', 'lingkungan', 'keamanan', 'sosial', 'lainnya'])
    .withMessage('Kategori tidak valid.'),
  body('lokasi').optional().trim(),
  body('latitude').optional().isDecimal().withMessage('Latitude tidak valid.'),
  body('longitude').optional().isDecimal().withMessage('Longitude tidak valid.'),
];

const updateLaporanValidator = [
  body('judul').optional().trim().notEmpty().withMessage('Judul tidak boleh kosong.').isLength({ max: 200 }),
  body('deskripsi').optional().trim().notEmpty().withMessage('Deskripsi tidak boleh kosong.'),
  body('kategori')
    .optional()
    .isIn(['infrastruktur', 'lingkungan', 'keamanan', 'sosial', 'lainnya'])
    .withMessage('Kategori tidak valid.'),
  body('status')
    .optional()
    .isIn(['menunggu', 'diproses', 'selesai', 'ditolak'])
    .withMessage('Status tidak valid.'),
];

module.exports = { createLaporanValidator, updateLaporanValidator };
