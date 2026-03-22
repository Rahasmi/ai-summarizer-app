const OpenAI = require('openai');
const { buildPrompt } = require('./prompt');
const { validateSummaryResult } = require('./validate');

/**
 * Summarizes the given text using the configured LLM.
 * @param {string} inputText - The text to summarize
 * @returns {Promise<{ summary: string, keyPoints: string[], sentiment: string }>}
 */
async function summarize(inputText) {
  if (!process.env.OPENAI_API_KEY) {
    const err = new Error('API key is not configured');
    err.statusCode = 503;
    throw err;
  }

  const { systemMessage, userMessage } = buildPrompt(inputText);

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
  });

  let response;
  try {
    response = await client.chat.completions.create({
      
      model: process.env.OPENAI_MODEL || 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: userMessage },
      ],
    });
  } catch (e) {
    if (e.message && (e.message.includes('timeout') || e.code === 'ETIMEDOUT')) {
      const err = new Error('Request to LLM timed out');
      err.statusCode = 504;
      throw err;
    }
    if (e.status) {
      const err = new Error(`Upstream error: ${e.status}`);
      err.statusCode = 502;
      throw err;
    }
    throw e;
  }

  const raw = response.choices[0].message.content;
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (_) {
    const err = new Error('Malformed model response');
    err.statusCode = 502;
    throw err;
  }

  const validation = validateSummaryResult(parsed);
  if (!validation.valid) {
    const err = new Error('Malformed model response');
    err.statusCode = 502;
    throw err;
  }

  return parsed;
}

module.exports = { summarize };