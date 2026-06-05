const { body } = require('express-validator');

const registerValidator = [
  body('nama').trim().notEmpty().withMessage('Nama wajib diisi.').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('Format email tidak valid.').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password minimal 6 karakter.'),
  body('no_telepon')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^(\+62|62|0)[0-9]{8,13}$/)
    .withMessage('Nomor telepon tidak valid. Contoh: 08123456789'),
];

const loginValidator = [
  body('email').trim().isEmail().withMessage('Format email tidak valid.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password wajib diisi.'),
];

const updateProfileValidator = [
  body('nama').optional().trim().notEmpty().withMessage('Nama tidak boleh kosong.').isLength({ max: 100 }),
  body('no_telepon')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^(\+62|62|0)[0-9]{8,13}$/)
    .withMessage('Nomor telepon tidak valid.'),
];

const changePasswordValidator = [
  body('password_lama').notEmpty().withMessage('Password lama wajib diisi.'),
  body('password_baru').isLength({ min: 6 }).withMessage('Password baru minimal 6 karakter.'),
];

module.exports = {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  changePasswordValidator,
};
