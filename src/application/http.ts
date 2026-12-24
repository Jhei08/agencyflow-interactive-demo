import type { LeadStore } from './contracts';
import type { SimulationRequest } from '../domain/lead';

export const bodyLimit = 16384;
export const keyLimit = 256;
export const failures = ['none', 'lookup', 'storage'] as const;
export type Submission = { raw: string; key: string; failure: (typeof failures)[number] };
export function withinLimits({ raw, key }: Submission) {
  return raw.length <= bodyLimit && key.length <= keyLimit;
}
export function parseSubmission({ raw, key }: Submission): SimulationRequest | null {
  try {
    const body: unknown = JSON.parse(raw);
    return key ? { body, idempotencyKey: key } : { body };
  } catch {
    return null;
  }
}
export function controlledStore(store: LeadStore, failure: Submission['failure']): LeadStore {
  return {
    read() {
      if (failure === 'lookup') throw new Error('Simulated lookup failure');
      return store.read();
    },
    append(row) {
      if (failure === 'storage') throw new Error('Simulated storage failure');
      return store.append(row);
    },
  };
}
