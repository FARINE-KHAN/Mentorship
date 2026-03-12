const StudentRepository = require('../repositories/StudentRepository');
const UserRepository = require('../repositories/UserRepository');

class StudentService {
  constructor() {
    this.studentRepository = new StudentRepository();
    this.userRepository = new UserRepository();
  }

  async create(parentId, data) {
    const parent = await this.userRepository.findById(parentId);
    if (!parent || parent.role !== 'parent') {
      const error = new Error('Only parents can create students');
      error.statusCode = 403;
      throw error;
    }
    return this.studentRepository.create({ ...data, parentId });
  }

  async listByParent(parentId) {
    const parent = await this.userRepository.findById(parentId);
    if (!parent || parent.role !== 'parent') {
      const error = new Error('Only parents can list their students');
      error.statusCode = 403;
      throw error;
    }
    return this.studentRepository.findByParentId(parentId);
  }
}

module.exports = StudentService;
