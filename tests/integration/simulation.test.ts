import { expect, it, vi } from 'vitest';
import { simulateLead } from '../../src/application/simulateLead';
import { MemoryLeadStore } from '../../src/infrastructure/memoryLeadStore';
import type { LeadInput } from '../../src/domain/lead';

const body: LeadInput = { name: 'Demo', email: ' A@Example.com ', service: 'CRM' };
const request = { body, idempotencyKey: 'K' };
const time = '2026-01-01T00:00:00.000Z';
function session() {
  const store = new MemoryLeadStore();
  let id = 0;
  const runtime = { uuid: () => 'id-' + ++id, now: () => new Date(time) };
  return { store, runtime };
}
it('creates, then replays reordered normalized input without internal columns', async () => {
  const { store, runtime } = session();
  const result = await simulateLead(request, store, runtime);
  const lead = {
    name: 'Demo',
    email: 'a@example.com',
    company: '',
    country: '',
    source: '',
    message: '',
    service: 'CRM',
    budget: null,
    lead_id: 'id-2',
    created_at: time,
    priority: 'low',
    score: 0,
  };
  expect(result).toEqual({
    mode: 'simulation',
    storage: 'memory',
    httpStatus: 201,
    trace: {
      validation: 'completed',
      scoring: 'completed',
      fingerprint: 'completed',
      lookup: 'completed',
      idempotency: 'completed',
      deduplication: 'completed',
      storage: 'completed',
    },
    response: {
      status: 'created',
      persisted: true,
      request_id: 'id-1',
      lead: { ...lead, processed_at: time },
    },
    breakdown: { budget: 0, company: 0, message: 0, source: 0 },
  });
  const before = store.read();
  expect(before[0]).not.toHaveProperty('processed_at');
  expect(Object.keys(before[0] ?? {})).toHaveLength(16);
  const replay = await simulateLead(
    {
      body: { service: 'CRM', email: 'a@example.com', name: ' Demo ', extra: 1 },
      idempotencyKey: 'K',
    },
    store,
    runtime,
  );
  expect(replay.httpStatus).toBe(200);
  expect(replay.response).toEqual({
    status: 'replayed',
    persisted: true,
    request_id: 'id-3',
    original_request_id: 'id-1',
    lead,
  });
  expect(replay.trace).toMatchObject({
    idempotency: 'completed',
    deduplication: 'skipped',
    storage: 'skipped',
  });
  expect(store.read()).toEqual(before);
});
it('uses standard v4 UUIDs and ISO timestamps', async () => {
  const result = await simulateLead({ body }, new MemoryLeadStore());
  if (result.httpStatus !== 201) throw Error('Expected creation');
  const { request_id, lead } = result.response;
  for (const id of [request_id, lead.lead_id])
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(request_id).not.toBe(lead.lead_id);
  expect(new Date(lead.created_at).toISOString()).toBe(lead.processed_at);
});
it.each([{ budget: 0 }, { service: 'crm' }, { email: 'other@example.com' }, { name: 'Changed' }])(
  'prioritizes same-key conflict %j',
  async (change) => {
    const { store } = session();
    await simulateLead(request, store);
    const before = store.read();
    expect(await simulateLead({ ...request, body: { ...body, ...change } }, store)).toMatchObject({
      httpStatus: 409,
      response: { error_code: 'IDEMPOTENCY_CONFLICT' },
      trace: { idempotency: 'failed', deduplication: 'skipped', storage: 'skipped' },
    });
    expect(store.read()).toEqual(before);
  },
);
it.each(['different', 'k', undefined])(
  'blocks normalized duplicates with key %s',
  async (idempotencyKey) => {
    const { store } = session();
    await simulateLead(request, store);
    const before = store.read();
    expect(
      await simulateLead(
        { body: { ...body, service: ' crm ', email: 'a@example.com' }, idempotencyKey },
        store,
      ),
    ).toMatchObject({
      httpStatus: 409,
      response: { error_code: 'DUPLICATE_LEAD' },
      trace: { deduplication: 'failed', storage: 'skipped' },
    });
    expect(store.read()).toEqual(before);
  },
);
it('allows a distinct service and never replays absent keys', async () => {
  const { store } = session();
  const first = await simulateLead({ body }, store);
  expect(first.trace.idempotency).toBe('skipped');
  expect((await simulateLead({ body }, store)).httpStatus).toBe(409);
  const result = await simulateLead({ body: { ...body, service: 'Analytics', budget: 0 } }, store);
  expect(result).toMatchObject({ httpStatus: 201, response: { lead: { budget: 0 } } });
  expect(store.read().map((r) => r.budget)).toEqual([null, 0]);
});
it('preserves formula-like strings as plain data', async () => {
  const { store } = session();
  const fields = { name: '=1+1', service: '+1', company: '-1', message: '@SUM(1,2)' };
  await simulateLead({ body: { ...body, ...fields } }, store);
  expect(store.read()[0]).toMatchObject(fields);
});
it('drops invalid rows and uses the first valid key match', async () => {
  const { store } = session();
  await simulateLead(request, store);
  const row = store.read()[0];
  if (!row) throw Error('Missing row');
  store.reset();
  store.append({ ...row, lead_id: '', payload_hash: 'invalid' });
  store.append(row);
  store.append({ ...row, payload_hash: 'later' });
  expect(await simulateLead(request, store)).toMatchObject({
    httpStatus: 200,
    response: { lead: { lead_id: row.lead_id } },
  });
});
it('isolates snapshots, incoming rows and response references, then resets', async () => {
  const { store } = session();
  const result = await simulateLead(request, store);
  if (result.httpStatus !== 201) throw Error('Expected creation');
  result.response.lead.name = 'modified';
  const row = store.read()[0];
  if (!row) throw Error('Missing row');
  expect(row.name).toBe('Demo');
  store.append(row);
  row.name = 'edited';
  expect(store.read().map((r) => r.name)).toEqual(['Demo', 'Demo']);
  store.reset();
  expect(store.read()).toEqual([]);
  expect((await simulateLead(request, store)).httpStatus).toBe(201);
});
it('rejects before lookup and does not modify existing records', async () => {
  const { store } = session();
  await simulateLead(request, store);
  const before = store.read();
  const read = vi.spyOn(store, 'read');
  expect(await simulateLead({ body: {} }, store)).toMatchObject({
    httpStatus: 400,
    response: { status: 'error', error_code: 'INVALID_INPUT', message: 'Invalid lead data.' },
    trace: { validation: 'failed', scoring: 'skipped', lookup: 'skipped', storage: 'skipped' },
  });
  expect(read).not.toHaveBeenCalled();
  expect(store.read()).toEqual(before);
});
it('fails closed on rejected lookup before append', async () => {
  const append = vi.fn();
  const result = await simulateLead(request, {
    read: async () => {
      throw Error('hidden');
    },
    append,
  });
  expect(result).toMatchObject({
    httpStatus: 500,
    response: { error_code: 'LOOKUP_ERROR', message: 'Unable to check existing leads.' },
    trace: { lookup: 'failed', storage: 'skipped' },
  });
  expect(append).not.toHaveBeenCalled();
  expect(JSON.stringify(result)).not.toContain('hidden');
});
it('reports unconfirmed storage without retrying', async () => {
  const append = vi.fn(async () => {
    throw Error('hidden');
  });
  const result = await simulateLead(request, { read: () => [], append });
  expect(result).toMatchObject({
    httpStatus: 500,
    response: { error_code: 'STORAGE_ERROR', message: 'Unable to confirm lead storage.' },
    trace: { storage: 'failed' },
  });
  expect(append).toHaveBeenCalledTimes(1);
});
it('sanitizes unexpected validation errors', async () => {
  const { store, runtime } = session();
  const result = await simulateLead(request, store, { ...runtime, now: () => new Date(NaN) });
  expect(result).toMatchObject({
    httpStatus: 500,
    response: { error_code: 'INTERNAL_ERROR' },
    trace: { validation: 'failed', lookup: 'skipped' },
  });
  expect(store.read()).toEqual([]);
});
