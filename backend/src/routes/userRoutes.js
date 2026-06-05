const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { verifyToken } = require('../middleware/auth');
const { isSuperAdmin } = require('../middleware/role');
const { createUserValidator, updateUserValidator } = require('../validators/userValidator');

// Semua route user hanya untuk super_admin
router.use(verifyToken, isSuperAdmin);

// GET /api/users
router.get('/', getAllUsers);

// GET /api/users/:id
router.get('/:id', getUserById);

// POST /api/users
router.post('/', createUserValidator, createUser);

// PUT /api/users/:id
router.put('/:id', updateUserValidator, updateUser);

// DELETE /api/users/:id
router.delete('/:id', deleteUser);

module.exports = router;
