import { renderToStaticMarkup } from 'react-dom/server';
import { it, expect } from 'vitest';
import { Session, stages, stageStatus } from '../../src/application/session';
import { StageDetails, Workflow, motionPath } from '../../src/components/Workflow';
import { messages } from '../../src/i18n/messages';
import { inquiry } from '../../src/application/tour';

it.each(['none', 'lookup', 'storage'] as const)(
  'follows executed stages only for %s',
  async (failure) => {
    const session = new Session();
    await session.run({ raw: JSON.stringify(inquiry), key: '', failure });
    const state = session.snapshot();
    const path = motionPath(state);
    expect(path).not.toContain('idempotency');
    expect(path.at(-1)).toBe('response');
    if (failure === 'lookup') expect(path).not.toContain('storage');
    for (const stage of stages)
      expect(path.includes(stage)).toBe(stageStatus(stage, state) !== 'skipped');
    const html = renderToStaticMarkup(<Workflow state={state} c={messages.en} />);
    expect(html.match(/class="stageButton"/g)).toHaveLength(stages.length);
    const details = renderToStaticMarkup(
      <StageDetails stage="idempotency" state={state} c={messages.en} />,
    );
    expect(details).toContain(failure === 'lookup' ? messages.en.LOOKUP_ERROR : messages.en.noKey);
  },
);
it('reports syntax rejection without fabricated intermediate data', async () => {
  const session = new Session();
  await session.run({ raw: '{', key: '', failure: 'none' });
  const state = session.snapshot();
  expect(motionPath(state)).toEqual(['receive', 'response']);
  for (const c of Object.values(messages)) {
    const html = renderToStaticMarkup(<StageDetails stage="scoring" state={state} c={c} />);
    expect(html).toContain(c.malformed);
    expect(html).toContain(c.missing);
    expect(html).toContain(c.scoringPurpose);
  }
});
it('retains real breakdown after a failed write and recovers on next run', async () => {
  const session = new Session();
  await session.run({ raw: JSON.stringify(inquiry), key: 'key', failure: 'storage' });
  const state = session.snapshot();
  const html = renderToStaticMarkup(<StageDetails stage="scoring" state={state} c={messages.en} />);
  expect(html).toContain('budget');
  expect(stageStatus('storage', state)).toBe('failed');
  const first = session.run();
  expect(await session.run()).toBe(false);
  await first;
  expect(stageStatus('storage', session.snapshot())).toBe('completed');
});
