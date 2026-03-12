const express = require('express');
const lessonController = require('../controllers/LessonController');
const sessionController = require('../controllers/SessionController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.post('/', auth, requireRole('mentor'), lessonController.create);
router.get('/:id/sessions', auth, sessionController.listByLesson);

module.exports = router;
