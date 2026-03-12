const config = require('../config');

const SUMMARY_PROMPT = `Summarize the following text in 3-6 concise bullet points. Each point should be one line. Keep the total summary under 120 words.`;

class LLMService {
  async summarize(text) {
    const apiKey = config.llm.apiKey;
    if (!apiKey) {
      const err = new Error('LLM API key not configured');
      err.statusCode = 503;
      throw err;
    }
    // Single provider implementation: Grok (xAI)
    return this._grok(text, apiKey);
  }

  async _grok(text, apiKey) {
    const model = "llama-3.3-70b-versatile";
  
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SUMMARY_PROMPT },
          { role: "user", content: text }
        ],
        max_tokens: 300
      }),
    });
  
    if (!res.ok) {
      const errorBody = await res.text();
      console.log("LLM ERROR:", errorBody);
      throw new Error("LLM request failed");
    }
  
    const data = await res.json();
  
    const summary =
      data.choices?.[0]?.message?.content?.trim() || "";
  
    return { summary, model };
  }
}

module.exports = LLMService;
