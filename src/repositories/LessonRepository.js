const BaseRepository = require('../core/BaseRepository');
const Lesson = require('../models/Lesson');

class LessonRepository extends BaseRepository {
  constructor() {
    super(Lesson);
  }

  async findByMentorId(mentorId, options = {}) {
    return this.find({ mentorId }, options);
  }
}

module.exports = LessonRepository;
