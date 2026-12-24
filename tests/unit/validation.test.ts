import { it, expect } from 'vitest';
import { validate } from '../../src/domain/validation';
const body = { name: 'Demo', email: 'a@example.com', service: 'CRM' };
it('normalizes Unicode whitespace and ignores unrecognized fields', () => {
  expect(
    validate({
      body: {
        name: ' Zoë\t \n李 ',
        email: ' A@EXAMPLE.COM ',
        service: ' CRM   Sync ',
        company: '   ',
        source: '\u00a0web ',
        other: 123,
      },
    }),
  ).toEqual({
    ok: true,
    key: '',
    lead: {
      name: 'Zoë 李',
      email: 'a@example.com',
      service: 'CRM Sync',
      company: '',
      country: '',
      message: '',
      source: 'web',
      budget: null,
    },
  });
});
it('accumulates issues in node order', () => {
  const result = validate({
    idempotencyKey: ' ',
    body: { name: '  ', email: 'a@@b.c', company: null, source: 1, budget: null },
  });
  if (result.ok) throw Error('Expected rejection');
  expect(result.details.map((x) => x.field)).toEqual([
    'Idempotency-Key',
    'name',
    'company',
    'service',
    'source',
    'email',
    'budget',
  ]);
  expect(result.details[1]?.issue).toBe('Required non-empty string.');
});
it('reports only body for non-objects, including arrays', () => {
  for (const value of [undefined, null, 42, [], false, '{}'])
    expect(validate({ body: value, idempotencyKey: '' })).toEqual({
      ok: false,
      details: [{ field: 'body', issue: 'Must be a JSON object.' }],
    });
});
it('enforces required strings and rejects optional nulls', () => {
  for (const f of ['name', 'email', 'service'])
    for (const v of [null, undefined, '', ' ', 123])
      expect(validate({ body: { ...body, [f]: v } }).ok).toBe(false);
  for (const f of ['company', 'country', 'message', 'source'])
    for (const v of [null, false, [], {}])
      expect(validate({ body: { ...body, [f]: v } }).ok).toBe(false);
});
it('retains the exact workflow email pattern', () => {
  for (const email of ['a@b', 'x@a.', 'a b@x.c', '@x.y'])
    expect(validate({ body: { ...body, email } }).ok).toBe(false);
  expect(validate({ body: { ...body, email: '例@x.y' } }).ok).toBe(true);
});
for (const [field, max] of Object.entries({
  name: 120,
  email: 254,
  company: 160,
  country: 100,
  service: 120,
  source: 100,
  message: 2000,
})) {
  it.each([-1, 0, 1])(field + ' boundary offset %i', (offset) => {
    const suffix = field === 'email' ? '@x.y' : '';
    const value = '  ' + 'x'.repeat(max + offset - suffix.length) + suffix + '  ';
    const result = validate({ body: { ...body, [field]: value } });
    expect(result.ok).toBe(offset <= 0);
    if (!result.ok)
      expect(result.details).toEqual([{ field, issue: 'Exceeds maximum length of ' + max + '.' }]);
  });
}
it('counts UTF-16 code units', () => {
  expect(validate({ body: { ...body, name: '😀'.repeat(60) } }).ok).toBe(true);
  expect(validate({ body: { ...body, name: '😀'.repeat(61) } }).ok).toBe(false);
});
it.each([null, '', '500', -1, NaN, Infinity, -Infinity, true])('rejects budget %s', (budget) => {
  expect(validate({ body: { ...body, budget } })).toEqual({
    ok: false,
    details: [{ field: 'budget', issue: 'Must be a finite non-negative number.' }],
  });
});
it.each([0, 0.25, 199.99, 500])('preserves numeric budget %s', (budget) => {
  expect(validate({ body: { ...body, budget } })).toMatchObject({ ok: true, lead: { budget } });
});
it('accepts absent or exact ASCII keys', () => {
  for (const key of ['A', 'Aa0._:-', 'b'.repeat(128), undefined])
    expect(validate({ body, idempotencyKey: key })).toMatchObject({ ok: true, key: key ?? '' });
});
it.each(['', ' key', 'key ', 'a/b', 'é', 'b'.repeat(129), 1, null])(
  'rejects key %s',
  (idempotencyKey) => {
    expect(validate({ body, idempotencyKey })).toMatchObject({
      ok: false,
      details: [{ field: 'Idempotency-Key' }],
    });
  },
);
