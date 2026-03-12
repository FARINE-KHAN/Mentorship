const express = require('express');
const rateLimit = require('express-rate-limit');
const llmController = require('../controllers/LLMController');

const router = express.Router();
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Too many requests, please try again later' },
});
router.post('/summarize', limiter, llmController.summarize);

module.exports = router;
