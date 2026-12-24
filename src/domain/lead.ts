export interface LeadInput {
  name: string;
  email: string;
  company?: string;
  country?: string;
  service: string;
  budget?: number;
  source?: string;
  message?: string;
}
export type NormalizedLead = Required<Omit<LeadInput, 'budget'>> & { budget: number | null };
export type Priority = 'low' | 'medium' | 'high';
export interface ScoreBreakdown {
  budget: number;
  company: number;
  message: number;
  source: number;
}
export interface ScoringResult {
  score: number;
  priority: Priority;
  breakdown: ScoreBreakdown;
}
export type ReplayLead = NormalizedLead &
  Pick<ScoringResult, 'score' | 'priority'> & { lead_id: string; created_at: string };
export type CreatedLead = ReplayLead & { processed_at: string };
export type StoredLead = ReplayLead & {
  request_id: string;
  idempotency_key: string;
  payload_hash: string;
  dedup_key: string;
};
export interface FieldIssue {
  field: string;
  issue: string;
}
export interface SimulationRequest {
  body: unknown;
  idempotencyKey?: unknown;
}
