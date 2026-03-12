const express = require('express');
const sessionController = require('../controllers/SessionController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.post('/', auth, requireRole('mentor'), sessionController.create);

module.exports = router;
