const BaseRepository = require('../core/BaseRepository');
const Booking = require('../models/Booking');

class BookingRepository extends BaseRepository {
  constructor() {
    super(Booking);
  }

  async findOneByStudentAndLesson(studentId, lessonId) {
    return this.findOne({ studentId, lessonId });
  }
}

module.exports = BookingRepository;
