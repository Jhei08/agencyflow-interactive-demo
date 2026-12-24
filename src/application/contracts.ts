import type {
  CreatedLead,
  FieldIssue,
  ReplayLead,
  ScoreBreakdown,
  StoredLead,
} from '../domain/lead';

export interface LeadStore {
  read(): readonly StoredLead[] | Promise<readonly StoredLead[]>;
  append(row: StoredLead): void | Promise<void>;
}
export interface Runtime {
  uuid(): string;
  now(): Date;
}

export type ExecutionTrace = Record<
  'validation' | 'scoring' | 'fingerprint' | 'lookup' | 'idempotency' | 'deduplication' | 'storage',
  'completed' | 'failed' | 'skipped'
>;
type Success = { request_id: string; persisted: true };
export type CreationResponse = Success & { status: 'created'; lead: CreatedLead };
export type ReplayResponse = Success & {
  status: 'replayed';
  original_request_id: string;
  lead: ReplayLead;
};
type Conflict = 'IDEMPOTENCY_CONFLICT' | 'DUPLICATE_LEAD';
type Failure = 'LOOKUP_ERROR' | 'STORAGE_ERROR' | 'INTERNAL_ERROR';
type ErrorBase = { status: 'error'; request_id: string; message: string };
export type ErrorResponse = ErrorBase &
  ({ error_code: 'INVALID_INPUT'; details: FieldIssue[] } | { error_code: Conflict | Failure });
type Scored = { breakdown: ScoreBreakdown };
export type SimulationResult = {
  mode: 'simulation';
  storage: 'memory';
  trace: ExecutionTrace;
} & (
  | (Scored & { httpStatus: 201; response: CreationResponse })
  | (Scored & { httpStatus: 200; response: ReplayResponse })
  | { httpStatus: 400; response: ErrorResponse & { error_code: 'INVALID_INPUT' } }
  | (Scored & { httpStatus: 409; response: ErrorResponse & { error_code: Conflict } })
  | {
      httpStatus: 500;
      response: ErrorResponse & { error_code: Failure };
      breakdown?: ScoreBreakdown;
    }
);
