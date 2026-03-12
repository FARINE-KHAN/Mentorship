const LessonRepository = require('../repositories/LessonRepository');
const UserRepository = require('../repositories/UserRepository');

class LessonService {
  constructor() {
    this.lessonRepository = new LessonRepository();
    this.userRepository = new UserRepository();
  }

  async create(mentorId, data) {
    const mentor = await this.userRepository.findById(mentorId);
    if (!mentor || mentor.role !== 'mentor') {
      const error = new Error('Only mentors can create lessons');
      error.statusCode = 403;
      throw error;
    }
    return this.lessonRepository.create({ ...data, mentorId });
  }

  async getById(id) {
    const lesson = await this.lessonRepository.findById(id);
    if (!lesson) {
      const error = new Error('Lesson not found');
      error.statusCode = 404;
      throw error;
    }
    return lesson;
  }
}

module.exports = LessonService;
