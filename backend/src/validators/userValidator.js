const { body } = require('express-validator');

const createUserValidator = [
  body('nama').trim().notEmpty().withMessage('Nama wajib diisi.'),
  body('email').trim().isEmail().withMessage('Format email tidak valid.').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter.'),
  body('role')
    .optional()
    .isIn(['user', 'admin', 'super_admin'])
    .withMessage('Role tidak valid.'),
  body('no_telepon').optional().trim(),
];

const updateUserValidator = [
  body('nama').optional().trim().notEmpty().withMessage('Nama tidak boleh kosong.'),
  body('email').optional().trim().isEmail().withMessage('Format email tidak valid.').normalizeEmail(),
  body('password').optional().isLength({ min: 6 }).withMessage('Password minimal 6 karakter.'),
  body('role')
    .optional()
    .isIn(['user', 'admin', 'super_admin'])
    .withMessage('Role tidak valid.'),
  body('is_active').optional().isBoolean().withMessage('is_active harus boolean.'),
];

module.exports = { createUserValidator, updateUserValidator };
