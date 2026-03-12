const BaseRepository = require('../core/BaseRepository');
const User = require('../models/User');

class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  async findByEmail(email) {
    return this.model.findOne({ email: email.toLowerCase() }).select('+password').exec();
  }

  async findByIdWithoutPassword(id) {
    return this.model.findById(id).select('-password').exec();
  }
}

module.exports = UserRepository;
