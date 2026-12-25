import { controlledStore, parseSubmission, withinLimits, type Submission } from './http';
import { MemoryLeadStore } from '../infrastructure/memoryLeadStore';
import { simulateLead } from './simulateLead';
import { example, followUp, guided, toRequest, type Scenario, type Draft } from './scenarios';
import type { ExecutionTrace, SimulationResult } from './contracts';
import type { SimulationRequest, StoredLead } from '../domain/lead';

export const stages = [
  'receive',
  'validation',
  'scoring',
  'fingerprint',
  'lookup',
  'idempotency',
  'deduplication',
  'storage',
  'response',
] as const;
export type Stage = (typeof stages)[number];
export type Status = ExecutionTrace[keyof ExecutionTrace] | 'pending' | 'processing';
export const historyLimit = 50;
type Attempt = {
  id: number;
  date: string;
  request: SimulationRequest | Submission;
  rejection?: 422;
  result?: SimulationResult;
};
type SessionState = {
  draft: Draft;
  scenario: Scenario;
  prepared: boolean;
  edited: boolean;
  busy: boolean;
  attempt: Attempt | null;
  history: readonly Attempt[];
  records: readonly StoredLead[];
  processed: number;
  duplicates: number;
  replays: number;
  errors: number;
};
function initial(): SessionState {
  return {
    draft: example('qualified', 0),
    scenario: 'qualified',
    prepared: false,
    edited: false,
    busy: false,
    attempt: null,
    history: [],
    records: [],
    processed: 0,
    duplicates: 0,
    replays: 0,
    errors: 0,
  };
}
export function metrics(s: SessionState) {
  return {
    stored: s.records.length,
    high: s.records.filter((r) => r.priority === 'high').length,
    processed: s.processed,
    duplicates: s.duplicates,
    replays: s.replays,
    errors: s.errors,
  };
}
export function stageStatus(stage: Stage, { attempt, busy }: SessionState): Status {
  if (!attempt) return 'pending';
  if (attempt.rejection)
    return stage === 'receive' ? 'failed' : stage === 'response' ? 'completed' : 'skipped';
  if (stage === 'receive') return busy ? 'processing' : 'completed';
  if (!attempt.result) return busy ? 'pending' : stage === 'response' ? 'failed' : 'skipped';
  return stage === 'response' ? 'completed' : attempt.result.trace[stage];
}

// One controller per mounted session. Busy is set before the first await.
export class Session {
  private store = new MemoryLeadStore();
  private state = initial();
  private listeners = new Set<() => void>();
  private execute: typeof simulateLead;
  constructor(execute = simulateLead) {
    this.execute = execute;
  }
  snapshot = () => this.state;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  private publish(state: SessionState) {
    this.state = state;
    this.listeners.forEach((fn) => fn());
  }
  reset() {
    if (!this.state.busy) {
      this.store.reset();
      this.publish(initial());
    }
  }
  choose(scenario: Scenario) {
    if (this.state.busy) return;
    this.publish({
      ...this.state,
      scenario,
      edited: false,
      prepared: false,
      attempt: null,
      draft: example(scenario, this.state.processed + 1),
    });
  }
  edit(draft: Draft) {
    if (!this.state.busy && !guided(this.state.scenario))
      this.publish({ ...this.state, edited: true, draft: { ...draft }, attempt: null });
  }
  async run(input?: Submission) {
    const before = this.state;
    if (before.busy || (input && !withinLimits(input))) return false;
    const submission = input && { ...input };
    const payload = submission ?? toRequest(before.draft);
    const request = 'raw' in payload ? parseSubmission(payload) : payload;
    const attempt: Attempt = {
      id: before.processed + 1,
      date: new Date().toISOString(),
      request: payload,
    };
    this.publish({ ...before, busy: true, attempt });
    let result: SimulationResult | undefined;
    try {
      if (!request) await Promise.resolve();
      else
        result = await this.execute(
          request,
          submission ? controlledStore(this.store, submission.failure) : this.store,
        );
    } catch {
      result = undefined;
    } finally {
      const response = result?.response;
      const duplicate = response?.status === 'error' && response.error_code === 'DUPLICATE_LEAD';
      const prepare =
        !submission &&
        guided(before.scenario) &&
        !before.prepared &&
        response?.status === 'created';
      const completed: Attempt = request
        ? result
          ? { ...attempt, result }
          : attempt
        : { ...attempt, rejection: 422 };
      this.publish({
        ...before,
        busy: false,
        attempt: completed,
        history: [completed, ...before.history].slice(0, historyLimit),
        records: this.store.read(),
        processed: before.processed + 1,
        errors: before.errors + Number(!response || (response.status === 'error' && !duplicate)),
        replays: before.replays + Number(response?.status === 'replayed'),
        duplicates: before.duplicates + Number(duplicate),
        prepared: before.prepared || prepare,
        draft: prepare ? followUp(before.scenario, before.draft) : before.draft,
      });
    }
    return true;
  }
}
export type Snapshot = ReturnType<Session['snapshot']>;
