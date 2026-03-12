const BaseRepository = require('../core/BaseRepository');
const Session = require('../models/Session');

class SessionRepository extends BaseRepository {
  constructor() {
    super(Session);
  }

  async findByLessonId(lessonId, options = {}) {
    return this.find({ lessonId }, { ...options, sort: { date: 1 } });
  }
}

module.exports = SessionRepository;
