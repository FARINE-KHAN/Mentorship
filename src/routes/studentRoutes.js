const express = require('express');
const studentController = require('../controllers/StudentController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(auth, requireRole('parent'));
router.post('/', studentController.create);
router.get('/', studentController.list);

module.exports = router;
