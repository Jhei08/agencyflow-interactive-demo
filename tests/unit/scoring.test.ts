import { it, expect } from 'vitest';
import { scoreLead, classify } from '../../src/domain/scoring';
import { businessKey, canonicalPayload, fingerprint } from '../../src/domain/identity';
import { validate } from '../../src/domain/validation';

const lead = {
  name: 'Zoë',
  email: 'a@example.com',
  company: '',
  country: '',
  service: 'CRM',
  budget: null,
  source: '',
  message: '',
};
it.each([
  [199.99, 0],
  [200, 30],
  [499.99, 30],
  [500, 50],
] as const)('budget %s gives %s points', (budget, points) => {
  expect(scoreLead({ ...lead, budget }).breakdown.budget).toBe(points);
});
it.each([
  [19, 0],
  [20, 20],
  [21, 20],
] as const)('normalized message length %i', (length, points) => {
  const parsed = validate({
    body: { ...lead, budget: 0, message: ' ' + 'm'.repeat(length - 2) + '   z ' },
  });
  if (!parsed.ok) throw Error('Expected valid input');
  expect(scoreLead(parsed.lead).breakdown.message).toBe(points);
});
it.each([
  [0, 'low'],
  [39, 'low'],
  [40, 'medium'],
  [69, 'medium'],
  [70, 'high'],
  [100, 'high'],
] as const)('classifies %i', (score, priority) => {
  expect(classify(score)).toBe(priority);
});
for (const [budget, expected] of [
  [null, [0, 10, 20, 30, 20, 30, 40, 50]],
  [200, [30, 40, 50, 60, 50, 60, 70, 80]],
  [500, [50, 60, 70, 80, 70, 80, 90, 100]],
] as const) {
  expected.forEach((score, index) => {
    it('scores budget ' + budget + ' with flags ' + index, () => {
      const actual = scoreLead({
        ...lead,
        budget,
        company: index & 4 ? 'Company' : '',
        message: index & 2 ? 'm'.repeat(20) : '',
        source: index & 1 ? 'web' : '',
      });
      expect(actual.score).toBe(score);
      expect(actual.breakdown).toEqual({
        budget: expected[0],
        company: index & 4 ? 20 : 0,
        message: index & 2 ? 20 : 0,
        source: index & 1 ? 10 : 0,
      });
    });
  });
}
it('serializes all eight fields in order and folds service only for business identity', () => {
  expect(
    canonicalPayload({
      ...lead,
      company: 'C',
      country: 'ES',
      budget: 0,
      source: 'web',
      message: 'hi',
    }),
  ).toBe('["Zoë","a@example.com","C","ES","CRM",0,"web","hi"]');
  expect(businessKey(lead)).toBe('["a@example.com","crm"]');
});
it('matches the independently computed Node createHash UTF-8 vector', async () => {
  expect(canonicalPayload(lead)).toBe('["Zoë","a@example.com","","","CRM",null,"",""]');
  expect(await fingerprint(lead)).toBe(
    '5064331f677af8009e6c7f25ee56f5cd1da84328b40bf1e495ca115301d9d321',
  );
});
