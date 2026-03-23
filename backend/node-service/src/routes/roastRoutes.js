const express = require('express');
const router = express.Router();
const { createRoast, getFeed, getRankings } = require('../controllers/roastController');
const auth = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/upload', auth, upload.fields([{ name: 'media', maxCount: 1 }, { name: 'opponentMedia', maxCount: 1 }]), createRoast);
router.get('/feed', getFeed);
router.get('/rankings', getRankings);

module.exports = router;