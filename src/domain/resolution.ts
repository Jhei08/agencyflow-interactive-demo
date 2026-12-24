import type { StoredLead, ReplayLead } from './lead';

type Decision =
  | { kind: 'create' }
  | { kind: 'replay'; original: StoredLead }
  | { kind: 'IDEMPOTENCY_CONFLICT' | 'DUPLICATE_LEAD' };

export function resolveExisting(rows: readonly StoredLead[], candidate: StoredLead): Decision {
  const valid = rows.filter((row) => row.lead_id);
  const original = candidate.idempotency_key
    ? valid.find((row) => row.idempotency_key === candidate.idempotency_key)
    : undefined;
  if (original) {
    return original.payload_hash === candidate.payload_hash
      ? { kind: 'replay', original }
      : { kind: 'IDEMPOTENCY_CONFLICT' };
  }
  return valid.some((row) => row.dedup_key === candidate.dedup_key)
    ? { kind: 'DUPLICATE_LEAD' }
    : { kind: 'create' };
}

// Only public lead fields belong in the replay response.
export function replayLead(row: StoredLead): ReplayLead {
  const {
    lead_id,
    created_at,
    name,
    email,
    company,
    country,
    service,
    budget,
    source,
    message,
    score,
    priority,
  } = row;
  return {
    lead_id,
    created_at,
    name,
    email,
    company,
    country,
    service,
    budget,
    source,
    message,
    score,
    priority,
  };
}
