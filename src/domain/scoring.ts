import type { NormalizedLead, Priority, ScoringResult } from './lead';
export const rules = {
  high: 70,
  medium: 40,
  budget: [
    { minimum: 500, points: 50 },
    { minimum: 200, points: 30 },
  ],
  company: 20,
  messageLength: 20,
  message: 20,
  source: 10,
} as const;
export function classify(score: number): Priority {
  return score >= rules.high ? 'high' : score >= rules.medium ? 'medium' : 'low';
}
export function scoreLead(lead: NormalizedLead): ScoringResult {
  const budget = lead.budget ?? 0;
  const breakdown = {
    budget: rules.budget.find((tier) => budget >= tier.minimum)?.points ?? 0,
    company: lead.company ? rules.company : 0,
    message: lead.message.length >= rules.messageLength ? rules.message : 0,
    source: lead.source ? rules.source : 0,
  };
  const score = Object.values(breakdown).reduce((total, value) => total + value, 0);
  return { score, priority: classify(score), breakdown };
}
