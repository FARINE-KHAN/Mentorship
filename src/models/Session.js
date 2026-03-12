const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    date: { type: Date, required: true },
    topic: { type: String, required: true, trim: true },
    summary: { type: String, trim: true },
  },
  { timestamps: true }
);

sessionSchema.index({ lessonId: 1 });
sessionSchema.index({ lessonId: 1, date: 1 });

module.exports = mongoose.model('Session', sessionSchema);
