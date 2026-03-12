const BookingRepository = require('../repositories/BookingRepository');
const StudentRepository = require('../repositories/StudentRepository');
const LessonRepository = require('../repositories/LessonRepository');
const UserRepository = require('../repositories/UserRepository');

class BookingService {
  constructor() {
    this.bookingRepository = new BookingRepository();
    this.studentRepository = new StudentRepository();
    this.lessonRepository = new LessonRepository();
    this.userRepository = new UserRepository();
  }

  async create(parentId, { studentId, lessonId }) {
    const parent = await this.userRepository.findById(parentId);
    if (!parent || parent.role !== 'parent') {
      const error = new Error('Only parents can create bookings');
      error.statusCode = 403;
      throw error;
    }
    const student = await this.studentRepository.findById(studentId);
    if (!student) {
      const error = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }
    if (student.parentId.toString() !== parentId) {
      const error = new Error('Student does not belong to you');
      error.statusCode = 403;
      throw error;
    }
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      const error = new Error('Lesson not found');
      error.statusCode = 404;
      throw error;
    }
    const existing = await this.bookingRepository.findOneByStudentAndLesson(studentId, lessonId);
    if (existing) {
      const error = new Error('Student is already booked for this lesson');
      error.statusCode = 409;
      throw error;
    }
    return this.bookingRepository.create({ studentId, lessonId });
  }
}

module.exports = BookingService;
