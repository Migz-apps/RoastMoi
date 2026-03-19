const express = require('express');
const router = express.Router();
const { createRoast, getFeed } = require('../controllers/roastController');
const auth = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/upload', auth, upload.single('image'), createRoast);
router.get('/feed', getFeed);

module.exports = router;