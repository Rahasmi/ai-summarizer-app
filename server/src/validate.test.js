import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { validateInput, validateSummaryResult } = require('./validate');

describe('validateInput', () => {
  it('rejects empty string', () => {
    expect(validateInput({ inputText: '' }).valid).toBe(false);
  });

  it('rejects whitespace-only string', () => {
    expect(validateInput({ inputText: '   ' }).valid).toBe(false);
  });

  it('rejects missing field', () => {
    expect(validateInput({}).valid).toBe(false);
  });

  it('rejects text over 50000 characters', () => {
    expect(validateInput({ inputText: 'a'.repeat(50001) }).valid).toBe(false);
  });

  it('accepts a valid string', () => {
    expect(validateInput({ inputText: 'Hello world' }).valid).toBe(true);
  });
});

describe('validateSummaryResult', () => {
  const valid = {
    summary: 'A brief summary.',
    keyPoints: ['Point one', 'Point two', 'Point three'],
    sentiment: 'positive',
  };

  it('accepts a valid object', () => {
    expect(validateSummaryResult(valid).valid).toBe(true);
  });

  it('rejects missing summary', () => {
    const { summary, ...rest } = valid;
    expect(validateSummaryResult(rest).valid).toBe(false);
  });

  it('rejects keyPoints with wrong length', () => {
    expect(validateSummaryResult({ ...valid, keyPoints: ['only one'] }).valid).toBe(false);
  });

  it('rejects invalid sentiment', () => {
    expect(validateSummaryResult({ ...valid, sentiment: 'happy' }).valid).toBe(false);
  });
});
