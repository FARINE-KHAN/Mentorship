const express = require('express');
const bookingController = require('../controllers/BookingController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.post('/', auth, requireRole('parent'), bookingController.create);

module.exports = router;
