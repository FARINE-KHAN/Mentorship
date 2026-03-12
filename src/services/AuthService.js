const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserRepository = require('../repositories/UserRepository');
const config = require('../config');

class AuthService {
  constructor() {
    this.userRepository = new UserRepository();
  }

  async signup({ email, password, name, role }) {
    if (!['parent', 'mentor'].includes(role)) {
      const error = new Error('Only parent or mentor can sign up');
      error.statusCode = 400;
      throw error;
    }
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      const error = new Error('Email already registered');
      error.statusCode = 409;
      throw error;
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await this.userRepository.create({
      email,
      password: hashed,
      name,
      role,
    });
    const token = this._generateToken(user);
    const safeUser = await this.userRepository.findByIdWithoutPassword(user._id);
    return { user: safeUser, token };
  }

  async login({ email, password }) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }
    const token = this._generateToken(user);
    const safeUser = await this.userRepository.findByIdWithoutPassword(user._id);
    return { user: safeUser, token };
  }

  async getMe(userId) {
    const user = await this.userRepository.findByIdWithoutPassword(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  _generateToken(user) {
    return jwt.sign(
      { userId: user._id.toString(), role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
  }
}

module.exports = AuthService;
