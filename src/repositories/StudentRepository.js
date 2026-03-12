const BaseRepository = require('../core/BaseRepository');
const Student = require('../models/Student');

class StudentRepository extends BaseRepository {
  constructor() {
    super(Student);
  }

  async findByParentId(parentId, options = {}) {
    return this.find({ parentId }, options);
  }
}

module.exports = StudentRepository;
