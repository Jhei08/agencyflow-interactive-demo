import { it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Session, metrics, stages, stageStatus } from '../../src/application/session';
import { example, toRequest, fields } from '../../src/application/scenarios';
import { simulateLead } from '../../src/application/simulateLead';
import { messages, setDocumentLanguage } from '../../src/i18n/messages';
import { Simulator } from '../../src/components/Simulator';
import { Records } from '../../src/components/Records';
import { Inspector } from '../../src/components/Inspector';
import { Workflow } from '../../src/components/Workflow';

const zero = { stored: 0, high: 0, processed: 0, duplicates: 0, replays: 0, errors: 0 };
it('loads an editable sample without creating a row or inventing any metric', () => {
  const session = new Session();
  for (const scenario of [
    'qualified',
    'low',
    'medium',
    'invalid',
    'duplicate',
    'conflict',
    'replay',
  ] as const) {
    session.choose(scenario);
    expect(metrics(session.snapshot())).toEqual(zero);
    expect(stages.every((stage) => stageStatus(stage, session.snapshot()) === 'pending')).toBe(
      true,
    );
  }
});
it('omits absent key and budget while preserving numeric zero and decimals', () => {
  const draft = example('qualified', 1);
  expect(toRequest({ ...draft, budget: '', key: '' })).not.toHaveProperty('idempotencyKey');
  expect(toRequest({ ...draft, budget: '' }).body).not.toHaveProperty('budget');
  expect(toRequest({ ...draft, budget: '0' }).body).toMatchObject({ budget: 0 });
  expect(toRequest({ ...draft, budget: '199.99' }).body).toMatchObject({ budget: 199.99 });
});
it.each([
  ['qualified', 100, 'high'],
  ['medium', 50, 'medium'],
  ['low', 20, 'low'],
] as const)('runs %s via the real engine', async (scenario, score, priority) => {
  const session = new Session();
  session.choose(scenario);
  await session.run();
  const state = session.snapshot();
  expect(state.attempt?.result).toMatchObject({
    httpStatus: 201,
    response: { lead: { score, priority } },
  });
  expect(metrics(state)).toEqual({
    ...zero,
    processed: 1,
    stored: 1,
    high: priority === 'high' ? 1 : 0,
  });
  expect(renderToStaticMarkup(<Workflow state={state} c={messages.en} />)).toContain(
    messages.en[priority],
  );
});
it.each([
  ['replay', 200, 'replayed'],
  ['duplicate', 409, 'DUPLICATE_LEAD'],
  ['conflict', 409, 'IDEMPOTENCY_CONFLICT'],
] as const)('prepares %s with one explicit creation', async (scenario, httpStatus, status) => {
  const session = new Session();
  session.choose(scenario);
  await session.run();
  const first = session.snapshot();
  expect(first.prepared).toBe(true);
  expect(first.attempt?.result?.httpStatus).toBe(201);
  expect(first.records).toHaveLength(1);
  await session.run();
  const state = session.snapshot();
  const actual = state.attempt?.result;
  expect(actual?.httpStatus).toBe(httpStatus);
  expect(
    actual?.response.status === 'error' ? actual.response.error_code : actual?.response.status,
  ).toBe(status);
  expect(state.records).toEqual(first.records);
  expect(metrics(state)).toEqual({
    processed: 2,
    high: 1,
    stored: 1,
    errors: Number(scenario === 'conflict'),
    duplicates: Number(scenario === 'duplicate'),
    replays: Number(scenario === 'replay'),
  });
  expect(stageStatus('storage', state)).toBe('skipped');
  expect(stageStatus('deduplication', state)).toBe(scenario === 'duplicate' ? 'failed' : 'skipped');
  session.choose(scenario);
  await session.run();
  expect(metrics(session.snapshot()).stored).toBe(2);
});
it('maps a failed trace to accessible feedback without displaying a score', async () => {
  const session = new Session();
  session.choose('invalid');
  await session.run();
  const state = session.snapshot();
  expect(metrics(state)).toEqual({ ...zero, processed: 1, errors: 1 });
  expect(stages.map((stage) => stageStatus(stage, state))).toEqual([
    'completed',
    'failed',
    'skipped',
    'skipped',
    'skipped',
    'skipped',
    'skipped',
    'skipped',
    'completed',
  ]);
  const html = renderToStaticMarkup(
    <Simulator state={state} c={messages.es} session={session} run={() => {}} />,
  );
  expect(html).toContain('aria-describedby="error-email"');
  expect(html).toContain(messages.es.badEmail);
  expect(renderToStaticMarkup(<Workflow state={state} c={messages.es} />)).toContain(
    messages.es.noScore,
  );
  expect(renderToStaticMarkup(<Inspector state={state} c={messages.es} />)).toContain(
    'INVALID_INPUT',
  );
});
it('keeps counters and actual storage consistent across a reset', async () => {
  const session = new Session();
  await session.run();
  await session.run();
  session.choose('low');
  await session.run();
  expect(metrics(session.snapshot())).toEqual({
    ...zero,
    processed: 3,
    stored: 2,
    high: 1,
    replays: 1,
  });
  session.reset();
  expect(metrics(session.snapshot())).toEqual(zero);
  expect(session.snapshot().attempt).toBeNull();
  await session.run();
  expect(session.snapshot().attempt?.result?.httpStatus).toBe(201);
});
it('guards synchronously, refuses edits and reset in flight and removes subscriptions', async () => {
  let release = () => {};
  const barrier = new Promise<void>((resolve) => {
    release = resolve;
  });
  const execute = vi.fn<typeof simulateLead>(async (...args) => {
    await barrier;
    return simulateLead(...args);
  });
  const session = new Session(execute);
  const notify = vi.fn();
  const unsubscribe = session.subscribe(notify);
  const run = session.run();
  const pending = session.snapshot();
  expect(stageStatus('receive', pending)).toBe('processing');
  expect(stageStatus('storage', pending)).toBe('pending');
  expect(await session.run()).toBe(false);
  session.choose('invalid');
  session.edit(example('low', 1));
  session.reset();
  expect(session.snapshot()).toBe(pending);
  expect(execute).toHaveBeenCalledTimes(1);
  unsubscribe();
  release();
  expect(await run).toBe(true);
  expect(notify).toHaveBeenCalledTimes(1);
  expect(session.snapshot().busy).toBe(false);
  expect(session.snapshot().records).toHaveLength(1);
});
it('recovers after an unexpected rejection without exposing error details or stale output', async () => {
  const execute = vi.fn(simulateLead).mockRejectedValueOnce(Error('hidden'));
  const session = new Session(execute);
  await session.run();
  expect(metrics(session.snapshot())).toEqual({ ...zero, errors: 1, processed: 1 });
  expect(stageStatus('response', session.snapshot())).toBe('failed');
  expect(JSON.stringify(session.snapshot())).not.toContain('hidden');
  await session.run();
  expect(session.snapshot().attempt?.result?.httpStatus).toBe(201);
  session.edit(example('medium', 1));
  expect(session.snapshot().attempt).toBeNull();
});
it('renders synthetic controls, real records and technical output in both languages', async () => {
  const root = { lang: '' };
  const session = new Session();
  await session.run();
  const state = session.snapshot();
  for (const locale of ['es', 'en'] as const) {
    setDocumentLanguage(root, locale);
    expect(root.lang).toBe(locale);
    const c = messages[locale];
    const form = renderToStaticMarkup(
      <Simulator state={state} c={c} session={session} run={() => {}} />,
    );
    for (const f of fields) expect(form).toContain('for="field-' + f + '"');
    expect(form).toContain(c.run);
    const rows = renderToStaticMarkup(<Records state={state} c={c} locale={locale} />);
    expect(rows).toContain(c.high);
    expect(rows).toContain(state.records[0]?.lead_id);
    expect(renderToStaticMarkup(<Inspector state={state} c={c} />)).toContain('HTTP 201');
  }
});
it('escapes JSON even when a caller supplies markup', async () => {
  const session = new Session();
  session.edit({ ...session.snapshot().draft, message: '<script>alert(1)</script>' });
  await session.run();
  const html = renderToStaticMarkup(<Inspector state={session.snapshot()} c={messages.en} />);
  expect(html).not.toContain('<script>');
  expect(html).toContain('&lt;script&gt;');
});
