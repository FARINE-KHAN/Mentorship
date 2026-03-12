const BookingService = require('../services/BookingService');

class BookingController {
  constructor() {
    this.bookingService = new BookingService();
  }

  create = async (req, res, next) => {
    try {
      const booking = await this.bookingService.create(req.user.userId, req.body);
      res.status(201).json(booking);
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new BookingController();
