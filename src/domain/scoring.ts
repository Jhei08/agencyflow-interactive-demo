import type { NormalizedLead, Priority, ScoringResult } from './lead';
export function classify(score: number): Priority {
  return score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low';
}
export function scoreLead(lead: NormalizedLead): ScoringResult {
  const budget = lead.budget ?? 0;
  const breakdown = {
    budget: budget >= 500 ? 50 : budget >= 200 ? 30 : 0,
    company: lead.company ? 20 : 0,
    message: lead.message.length >= 20 ? 20 : 0,
    source: lead.source ? 10 : 0,
  };
  const score = Object.values(breakdown).reduce((total, value) => total + value, 0);
  return { score, priority: classify(score), breakdown };
}
