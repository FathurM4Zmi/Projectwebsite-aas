const express = require('express');
const router = express.Router();
const { register, login, getMe, updateMe, changePassword } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');
const {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  changePasswordValidator,
} = require('../validators/authValidator');

// POST /api/auth/register
router.post('/register', registerValidator, register);

// POST /api/auth/login
router.post('/login', loginValidator, login);

// GET /api/auth/me  (protected)
router.get('/me', verifyToken, getMe);

// PUT /api/auth/me  (protected)
router.put('/me', verifyToken, updateProfileValidator, updateMe);

// PUT /api/auth/change-password  (protected)
router.put('/change-password', verifyToken, changePasswordValidator, changePassword);

module.exports = router;
