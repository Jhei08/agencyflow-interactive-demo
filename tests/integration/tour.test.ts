import { it, expect, vi } from 'vitest';
import { prepareTour, scheduleScene } from '../../src/application/tour';
import { Session } from '../../src/application/session';

it('prepares real sequential cases in an isolated resettable session', async () => {
  const main = new Session();
  await main.run();
  const snapshot = main.snapshot();
  const signal = new AbortController().signal;
  const tour = await prepareTour(signal);
  expect(tour.created.records[0]).toMatchObject({
    name: 'Avery Stone',
    email: 'avery@example.com',
    priority: 'high',
  });
  expect(tour.created.attempt?.result?.httpStatus).toBe(201);
  expect(tour.invalid.attempt?.result?.httpStatus).toBe(400);
  expect(tour.replay.attempt?.result?.response).toMatchObject({
    status: 'replayed',
    lead: { lead_id: tour.created.records[0]?.lead_id },
  });
  expect(tour.duplicate.attempt?.result?.response).toMatchObject({ error_code: 'DUPLICATE_LEAD' });
  expect(tour.conflict.attempt?.result?.response).toMatchObject({
    error_code: 'IDEMPOTENCY_CONFLICT',
  });
  expect(tour.conflict.records).toHaveLength(1);
  expect((await prepareTour(signal)).created.records[0]?.lead_id).not.toBe(
    tour.created.records[0]?.lead_id,
  );
  expect(main.snapshot()).toBe(snapshot);
});
it('stops preparing obsolete scenes', async () => {
  const controller = new AbortController();
  const work = prepareTour(controller.signal);
  controller.abort();
  await expect(work).rejects.toThrow('Cancelled');
});
it('cancels stale navigation and respects playback speed and the last scene', () => {
  vi.useFakeTimers();
  try {
    const move = vi.fn();
    const cancel = scheduleScene('inbox', 1, move);
    cancel();
    scheduleScene('clean', 2, move);
    vi.advanceTimersByTime(5999);
    expect(move).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(move).toHaveBeenCalledWith('rank');
    scheduleScene('follow', 1, move);
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});
