const LessonService = require('../services/LessonService');

class LessonController {
  constructor() {
    this.lessonService = new LessonService();
  }

  create = async (req, res, next) => {
    try {
      const lesson = await this.lessonService.create(req.user.userId, req.body);
      res.status(201).json(lesson);
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new LessonController();
