require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwt: {
    secret: process.env.JWT_SECRET || 'change-me-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  mongo: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/mentorship',
  },
  llm: {
    // Single LLM provider: Grok (xAI).
    // Sign up for an API key and set GROK_API_KEY.
    apiKey: process.env.GROK_API_KEY,
    provider: 'grok',
    maxTextLength: parseInt(process.env.LLM_MAX_TEXT_LENGTH, 10) || 10000,
    minTextLength: 50,
  },
};
