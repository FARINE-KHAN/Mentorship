/**
 * Base class for all repositories. Wraps Mongoose model with common CRUD.
 */
class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    const doc = new this.model(data);
    return doc.save();
  }

  async findById(id) {
    return this.model.findById(id).exec();
  }

  async findOne(filter) {
    return this.model.findOne(filter).exec();
  }

  async find(filter = {}, options = {}) {
    return this.model.find(filter).sort(options.sort || {}).limit(options.limit).skip(options.skip).exec();
  }

  async updateById(id, data) {
    return this.model.findByIdAndUpdate(id, { $set: data }, { new: true }).exec();
  }

  async deleteById(id) {
    const result = await this.model.findByIdAndDelete(id).exec();
    return !!result;
  }

  async count(filter = {}) {
    return this.model.countDocuments(filter).exec();
  }
}

module.exports = BaseRepository;
