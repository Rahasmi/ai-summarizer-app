import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { buildPrompt } = require('./prompt');

describe('buildPrompt', () => {
  const inputText = 'This is some sample text to summarize.';

  it('returns an object with systemMessage and userMessage', () => {
    const result = buildPrompt(inputText);
    expect(result).toHaveProperty('systemMessage');
    expect(result).toHaveProperty('userMessage');
  });

  it('systemMessage contains "keyPoints"', () => {
    const result = buildPrompt(inputText);
    expect(result.systemMessage).toContain('keyPoints');
  });

  it('systemMessage contains "positive"', () => {
    const result = buildPrompt(inputText);
    expect(result.systemMessage).toContain('positive');
  });

  it('systemMessage contains "neutral"', () => {
    const result = buildPrompt(inputText);
    expect(result.systemMessage).toContain('neutral');
  });

  it('systemMessage contains "negative"', () => {
    const result = buildPrompt(inputText);
    expect(result.systemMessage).toContain('negative');
  });

  it('userMessage equals the inputText', () => {
    const result = buildPrompt(inputText);
    expect(result.userMessage).toBe(inputText);
  });
});
