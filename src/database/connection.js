const mongoose = require('mongoose');
const config = require('../config');

async function connect() {
  try {
    await mongoose.connect(config.mongo.uri);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}

module.exports = { connect };
