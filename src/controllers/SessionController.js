const SessionService = require('../services/SessionService');

class SessionController {
  constructor() {
    this.sessionService = new SessionService();
  }

  create = async (req, res, next) => {
    try {
      const session = await this.sessionService.create(req.user.userId, req.body);
      res.status(201).json(session);
    } catch (err) {
      next(err);
    }
  };

  listByLesson = async (req, res, next) => {
    try {
      const sessions = await this.sessionService.listByLessonId(
        req.params.id,
        req.user.userId,
        req.user.role
      );
      res.json(sessions);
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new SessionController();
