const { body } = require('express-validator');

const createKomentarValidator = [
  body('isi').trim().notEmpty().withMessage('Isi komentar wajib diisi.'),
  body('is_internal').optional().isBoolean().withMessage('is_internal harus boolean.'),
];

const updateKomentarValidator = [
  body('isi').trim().notEmpty().withMessage('Isi komentar tidak boleh kosong.'),
];

module.exports = { createKomentarValidator, updateKomentarValidator };
