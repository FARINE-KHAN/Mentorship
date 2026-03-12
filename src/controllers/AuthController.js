const AuthService = require('../services/AuthService');

class AuthController {
  constructor() {
    this.authService = new AuthService();
  }

  signup = async (req, res, next) => {
    try {
      const { email, password, name, role } = req.body;
      const result = await this.authService.signup({ email, password, name, role });
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  login = async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const result = await this.authService.login({ email, password });
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  getMe = async (req, res, next) => {
    try {
      const user = await this.authService.getMe(req.user.userId);
      res.json(user);
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new AuthController();
