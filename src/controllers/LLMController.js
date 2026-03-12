const LLMService = require('../services/LLMService');
const config = require('../config');

const llmService = new LLMService();

async function summarize(req, res, next) {
  try {
    let text = req.body?.text;
    if (text !== undefined && typeof text !== 'string') text = String(text).trim();
    if (text === undefined || text === '') {
      return res.status(400).json({ error: 'text is required and cannot be empty' });
    }
    if (text.length < config.llm.minTextLength) {
      return res.status(400).json({
        error: `text must be at least ${config.llm.minTextLength} characters`,
      });
    }
    const maxLen = config.llm.maxTextLength || 10000;
    if (text.length > maxLen) {
      return res.status(413).json({
        error: `text must not exceed ${maxLen} characters`,
      });
    }
    const result = await llmService.summarize(text);
    res.json(result);
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({ error: err.message || 'Summarization failed' });
  }
}

module.exports = { summarize };
