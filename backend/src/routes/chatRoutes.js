const express = require('express');
const router = express.Router();
const { getRiwayat, getRooms, kirimPesan } = require('../controllers/chatController');
const { verifyToken } = require('../middleware/auth');
const { isAdmin } = require('../middleware/role');

router.use(verifyToken);

// GET /api/chat/rooms  (admin/super_admin)
router.get('/rooms', isAdmin, getRooms);

// GET /api/chat/:roomId  (user: room sendiri, admin: semua room)
router.get('/:roomId', getRiwayat);

// POST /api/chat/:roomId
router.post('/:roomId', kirimPesan);

module.exports = router;
