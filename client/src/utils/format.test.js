import { test, expect } from 'vitest';
import { pct, date } from './format';
test('formats values and missing data', () => {
  expect(pct(99.456)).toBe('99.46%');
  expect(pct(null)).toBe('—');
  expect(date()).toBe('—');
});
