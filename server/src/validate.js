/**
 * Validates the request body for the /api/summarize endpoint.
 * @param {object} body - The parsed request body
 * @returns {{ valid: boolean, error?: string }}
 */
function validateInput(body) {
  const { inputText } = body || {};

  if (inputText === undefined || inputText === null) {
    return { valid: false, error: 'inputText is required' };
  }

  if (typeof inputText !== 'string') {
    return { valid: false, error: 'inputText must be a string' };
  }

  if (inputText.trim() === '') {
    return { valid: false, error: 'inputText is required' };
  }

  if (inputText.length > 50000) {
    return { valid: false, error: 'inputText exceeds 50,000 character limit' };
  }

  return { valid: true };
}

/**
 * Validates that an object conforms to the SummaryResult schema.
 * @param {object} obj - The object to validate
 * @returns {{ valid: boolean, error?: string }}
 */
function validateSummaryResult(obj) {
  if (!obj || typeof obj !== 'object') {
    return { valid: false, error: 'Response is not an object' };
  }

  if (typeof obj.summary !== 'string') {
    return { valid: false, error: 'summary must be a string' };
  }

  if (
    !Array.isArray(obj.keyPoints) ||
    obj.keyPoints.length !== 3 ||
    !obj.keyPoints.every((kp) => typeof kp === 'string')
  ) {
    return { valid: false, error: 'keyPoints must be an array of exactly 3 strings' };
  }

  const validSentiments = ['positive', 'neutral', 'negative'];
  if (!validSentiments.includes(obj.sentiment)) {
    return { valid: false, error: 'sentiment must be one of "positive", "neutral", "negative"' };
  }

  return { valid: true };
}

module.exports = { validateInput, validateSummaryResult };
