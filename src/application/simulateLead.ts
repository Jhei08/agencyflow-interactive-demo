import type { ExecutionTrace, LeadStore, Runtime, SimulationResult } from './contracts';
import type { SimulationRequest, StoredLead, ScoreBreakdown } from '../domain/lead';
import { validate } from '../domain/validation';
import { scoreLead } from '../domain/scoring';
import { businessKey, fingerprint } from '../domain/identity';
import { resolveExisting, replayLead } from '../domain/resolution';

const browserRuntime: Runtime = { uuid: () => crypto.randomUUID(), now: () => new Date() };

export async function simulateLead(
  request: SimulationRequest,
  store: LeadStore,
  runtime: Runtime = browserRuntime,
): Promise<SimulationResult> {
  const request_id = runtime.uuid();
  const trace: ExecutionTrace = {
    validation: 'skipped',
    scoring: 'skipped',
    fingerprint: 'skipped',
    lookup: 'skipped',
    idempotency: 'skipped',
    deduplication: 'skipped',
    storage: 'skipped',
  };
  const context = { mode: 'simulation', storage: 'memory', trace } as const;
  const error = { status: 'error', request_id } as const;
  let stage: keyof ExecutionTrace = 'validation';
  let breakdown: ScoreBreakdown | undefined;
  try {
    const parsed = validate(request);
    if (!parsed.ok) {
      trace.validation = 'failed';
      return {
        ...context,
        httpStatus: 400,
        response: {
          ...error,
          error_code: 'INVALID_INPUT',
          message: 'Invalid lead data.',
          details: parsed.details,
        },
      };
    }
    const created_at = runtime.now().toISOString();
    trace.validation = 'completed';
    stage = 'scoring';
    const scored = scoreLead(parsed.lead);
    breakdown = scored.breakdown;
    const lead = {
      ...parsed.lead,
      lead_id: runtime.uuid(),
      created_at,
      score: scored.score,
      priority: scored.priority,
    };
    trace.scoring = 'completed';
    stage = 'fingerprint';
    const row: StoredLead = {
      ...lead,
      request_id,
      idempotency_key: parsed.key,
      payload_hash: await fingerprint(parsed.lead),
      dedup_key: businessKey(parsed.lead),
    };
    trace.fingerprint = 'completed';
    stage = 'lookup';
    const decision = resolveExisting(await store.read(), row);
    trace.lookup = 'completed';
    if (parsed.key) trace.idempotency = 'completed';
    const result = { ...context, breakdown };
    switch (decision.kind) {
      case 'replay':
        return {
          ...result,
          httpStatus: 200,
          response: {
            status: 'replayed',
            persisted: true,
            request_id,
            original_request_id: decision.original.request_id,
            lead: replayLead(decision.original),
          },
        };
      case 'IDEMPOTENCY_CONFLICT':
        trace.idempotency = 'failed';
        return {
          ...result,
          httpStatus: 409,
          response: {
            ...error,
            error_code: decision.kind,
            message: 'Idempotency key is already associated with different data.',
          },
        };
      case 'DUPLICATE_LEAD':
        trace.deduplication = 'failed';
        return {
          ...result,
          httpStatus: 409,
          response: {
            ...error,
            error_code: decision.kind,
            message: 'A lead already exists for this email and service.',
          },
        };
      case 'create':
        trace.deduplication = 'completed';
        stage = 'storage';
        await store.append(row);
        trace.storage = 'completed';
        return {
          ...result,
          httpStatus: 201,
          response: {
            status: 'created',
            persisted: true,
            request_id,
            lead: { ...lead, processed_at: created_at },
          },
        };
    }
  } catch {
    trace[stage] = 'failed';
    const failure =
      stage === 'lookup'
        ? ({ error_code: 'LOOKUP_ERROR', message: 'Unable to check existing leads.' } as const)
        : stage === 'storage'
          ? ({ error_code: 'STORAGE_ERROR', message: 'Unable to confirm lead storage.' } as const)
          : ({ error_code: 'INTERNAL_ERROR', message: 'Unable to process request.' } as const);
    return {
      ...context,
      httpStatus: 500,
      ...(breakdown ? { breakdown } : {}),
      response: { ...error, ...failure },
    };
  }
}
