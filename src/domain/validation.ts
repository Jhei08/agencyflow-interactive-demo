import type { FieldIssue, NormalizedLead, SimulationRequest } from './lead';

type Validation =
  { ok: true; lead: NormalizedLead; key: string } | { ok: false; details: FieldIssue[] };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validate({ body, idempotencyKey: key }: SimulationRequest): Validation {
  if (!isObject(body))
    return { ok: false, details: [{ field: 'body', issue: 'Must be a JSON object.' }] };
  const details: FieldIssue[] = [];
  if (key !== undefined && (typeof key !== 'string' || !/^[A-Za-z0-9._:-]{1,128}$/.test(key))) {
    details.push({
      field: 'Idempotency-Key',
      issue: 'Use 1-128 characters: letters, digits, dot, underscore, colon or hyphen.',
    });
  }
  function text(
    field: Exclude<keyof NormalizedLead, 'budget'>,
    value: unknown,
    max: number,
    required = false,
  ) {
    const missing = value === undefined || value === null || value === '';
    if ((!missing && typeof value !== 'string') || (!required && value === null)) {
      details.push({ field, issue: 'Must be a string.' });
      return '';
    }
    const normalized = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
    if (required && !normalized) details.push({ field, issue: 'Required non-empty string.' });
    if (normalized.length > max)
      details.push({ field, issue: 'Exceeds maximum length of ' + max + '.' });
    return normalized;
  }
  const fields = {
    name: text('name', body.name, 120, true),
    email: text('email', body.email, 254, true).toLowerCase(),
    company: text('company', body.company, 160),
    country: text('country', body.country, 100),
    service: text('service', body.service, 120, true),
    source: text('source', body.source, 100),
    message: text('message', body.message, 2000),
  };
  if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))
    details.push({ field: 'email', issue: 'Invalid email format.' });
  const budget = body.budget;
  if (
    budget !== undefined &&
    (typeof budget !== 'number' || !Number.isFinite(budget) || budget < 0)
  ) {
    details.push({ field: 'budget', issue: 'Must be a finite non-negative number.' });
  }
  if (details.length) return { ok: false, details };
  return {
    ok: true,
    lead: { ...fields, budget: typeof budget === 'number' ? budget : null },
    key: typeof key === 'string' ? key : '',
  };
}
