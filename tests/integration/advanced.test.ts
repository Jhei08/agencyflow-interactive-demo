import { expect, it, vi } from 'vitest';
import { Session, historyLimit, stageStatus, metrics } from '../../src/application/session';
import { bodyLimit, keyLimit, controlledStore, type Submission } from '../../src/application/http';
import { simulateLead } from '../../src/application/simulateLead';
const valid: Submission = {
  raw: JSON.stringify({ name: 'Demo', email: 'demo@example.com', service: 'CRM' }),
  key: 'api-1',
  failure: 'none',
};
it('rejects syntax before execution and sends valid JSON including scalars to validation', async () => {
  const execute = vi.fn(simulateLead);
  const session = new Session(execute);
  await session.run({ ...valid, raw: '{' });
  expect(execute).not.toHaveBeenCalled();
  expect(session.snapshot().attempt?.rejection).toBe(422);
  expect(stageStatus('validation', session.snapshot())).toBe('skipped');
  for (const raw of ['null', '[]', '"x"', '{}']) {
    await session.run({ ...valid, raw });
    expect(session.snapshot().attempt?.result?.httpStatus).toBe(400);
  }
  await session.run(valid);
  expect(session.snapshot().attempt?.result?.httpStatus).toBe(201);
});
it('bounds input before counting and preserves domain key validation', async () => {
  const session = new Session();
  const raw = valid.raw.padEnd(bodyLimit);
  const key = 'x'.repeat(keyLimit);
  expect(await session.run({ ...valid, raw: raw + ' ' })).toBe(false);
  expect(await session.run({ ...valid, key: key + 'x' })).toBe(false);
  expect(await session.run({ ...valid, raw, key })).toBe(true);
  expect(session.snapshot().processed).toBe(1);
  expect(session.snapshot().attempt?.result?.httpStatus).toBe(400);
});
it.each(['lookup', 'storage'] as const)('isolates %s failure and recovers', async (failure) => {
  const session = new Session();
  await session.run({ ...valid, failure });
  expect(session.snapshot().attempt?.result).toMatchObject({
    httpStatus: 500,
    trace: { [failure]: 'failed', storage: failure === 'lookup' ? 'skipped' : 'failed' },
  });
  expect(session.snapshot().records).toHaveLength(0);
  await session.run(valid);
  expect(session.snapshot().attempt?.result?.httpStatus).toBe(201);
  const store = { read: vi.fn(() => []), append: vi.fn() };
  const adapter = controlledStore(store, failure);
  const lookup = vi.spyOn(adapter, 'read'),
    append = vi.spyOn(adapter, 'append');
  await simulateLead({ body: JSON.parse(valid.raw) }, adapter);
  expect(lookup).toHaveBeenCalledTimes(1);
  expect(append).toHaveBeenCalledTimes(failure === 'lookup' ? 0 : 1);
  expect(store.append).not.toHaveBeenCalled();
});
it('shares guard and evicts only history', async () => {
  const session = new Session();
  const pending = session.run(valid);
  expect(await session.run()).toBe(false);
  await pending;
  await session.run(valid);
  await session.run({ ...valid, key: '' });
  for (let i = 0; i < historyLimit; i++) await session.run({ ...valid, raw: '{' });
  const s = session.snapshot();
  expect(s.history).toHaveLength(historyLimit);
  expect(s.history.at(-1)?.id).toBe(4);
  expect(metrics(s)).toMatchObject({
    processed: historyLimit + 3,
    stored: 1,
    replays: 1,
    duplicates: 1,
    errors: historyLimit,
  });
  session.reset();
  expect(session.snapshot().history).toEqual([]);
});
