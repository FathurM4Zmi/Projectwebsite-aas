const express = require('express');
const router = express.Router();
const { updateKomentar, deleteKomentar } = require('../controllers/komentarController');
const { verifyToken } = require('../middleware/auth');
const { updateKomentarValidator } = require('../validators/komentarValidator');

router.use(verifyToken);

// PUT /api/komentar/:id
router.put('/:id', updateKomentarValidator, updateKomentar);

// DELETE /api/komentar/:id
router.delete('/:id', deleteKomentar);

module.exports = router;
