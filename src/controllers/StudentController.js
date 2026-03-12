const StudentService = require('../services/StudentService');

class StudentController {
  constructor() {
    this.studentService = new StudentService();
  }

  create = async (req, res, next) => {
    try {
      const student = await this.studentService.create(req.user.userId, req.body);
      res.status(201).json(student);
    } catch (err) {
      next(err);
    }
  };

  list = async (req, res, next) => {
    try {
      const students = await this.studentService.listByParent(req.user.userId);
      res.json(students);
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new StudentController();
