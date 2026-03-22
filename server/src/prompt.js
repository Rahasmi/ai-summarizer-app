/**
 * Builds the system and user messages for the LLM summarization prompt.
 * @param {string} inputText - The text to summarize
 * @returns {{ systemMessage: string, userMessage: string }}
 */
function buildPrompt(inputText) {
  const systemMessage = `You are a text summarization assistant. You must respond with ONLY a valid JSON object and nothing else — no markdown, no code fences, no explanation.

The JSON object must have exactly these fields:
- "summary": a single sentence summarizing the text
- "keyPoints": an array of exactly 3 strings, each a key point from the text
- "sentiment": exactly one of "positive", "neutral", or "negative"`;

  const userMessage = inputText;

  return { systemMessage, userMessage };
}

module.exports = { buildPrompt };
