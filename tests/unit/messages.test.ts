import { expect, it } from 'vitest';
import { initialLocale, messages } from '../../src/i18n/messages';

it('starts in English with complete Spanish copy', () => {
  expect(initialLocale).toBe('en');
  expect(Object.keys(messages.es).sort()).toEqual(Object.keys(messages.en).sort());
  for (const value of Object.values(messages.es)) expect(value.trim()).not.toBe('');
});
