const SessionRepository = require('../repositories/SessionRepository');
const LessonRepository = require('../repositories/LessonRepository');
const UserRepository = require('../repositories/UserRepository');

class SessionService {
  constructor() {
    this.sessionRepository = new SessionRepository();
    this.lessonRepository = new LessonRepository();
    this.userRepository = new UserRepository();
  }

  async create(mentorId, data) {
    const mentor = await this.userRepository.findById(mentorId);
    if (!mentor || mentor.role !== 'mentor') {
      const error = new Error('Only mentors can create sessions');
      error.statusCode = 403;
      throw error;
    }
    const lesson = await this.lessonRepository.findById(data.lessonId);
    if (!lesson) {
      const error = new Error('Lesson not found');
      error.statusCode = 404;
      throw error;
    }
    if (lesson.mentorId.toString() !== mentorId) {
      const error = new Error('You can only add sessions to your own lessons');
      error.statusCode = 403;
      throw error;
    }
    return this.sessionRepository.create(data);
  }

  async listByLessonId(lessonId, userId, userRole) {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      const error = new Error('Lesson not found');
      error.statusCode = 404;
      throw error;
    }
    return this.sessionRepository.findByLessonId(lessonId);
  }
}

module.exports = SessionService;
