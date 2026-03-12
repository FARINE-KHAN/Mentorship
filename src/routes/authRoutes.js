const express = require('express');
const authController = require('../controllers/AuthController');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/me', auth, authController.getMe);

module.exports = router;
