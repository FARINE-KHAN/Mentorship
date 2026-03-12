const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    email: { type: String, trim: true, lowercase: true },
  },
  { timestamps: true }
);

studentSchema.index({ parentId: 1 });

module.exports = mongoose.model('Student', studentSchema);
