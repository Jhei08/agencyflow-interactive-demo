import { Session } from './session';
import { example } from './scenarios';

export const scenes = ['inbox', 'clean', 'rank', 'repeat', 'follow'] as const;
export type Scene = (typeof scenes)[number];
const sample = example('qualified', 0);
export const inquiry = {
  company: sample.company,
  service: sample.service,
  country: sample.country,
  source: sample.source,
  message: sample.message,
  budget: Number(sample.budget),
  name: 'Avery   Stone',
  email: 'AVERY@EXAMPLE.COM',
};
export async function prepareTour(cancel: AbortSignal) {
  const session = new Session();
  async function submit(body: object, key = 'tour-01') {
    if (cancel.aborted) throw new Error('Cancelled');
    await session.run({ raw: JSON.stringify(body, null, 2), key, failure: 'none' });
    return session.snapshot();
  }
  const invalid = await submit({ ...inquiry, email: 'avery@' });
  const created = await submit(inquiry);
  const replay = await submit(inquiry);
  const duplicate = await submit(inquiry, 'tour-02');
  const conflict = await submit({ ...inquiry, budget: 0 });
  return { created, invalid, replay, duplicate, conflict };
}
export type Tour = Awaited<ReturnType<typeof prepareTour>>;

export const sceneDuration = 12000;
export function scheduleScene(
  scene: Scene,
  speed: number,
  advance: (next: Scene) => void,
  remaining = sceneDuration,
) {
  const next = scenes[scenes.indexOf(scene) + 1];
  if (!next) return () => {};
  const timer = setTimeout(() => advance(next), remaining / speed);
  return () => clearTimeout(timer);
}
