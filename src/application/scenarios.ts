import type { LeadInput, SimulationRequest } from '../domain/lead';
export const scenarios = [
  'qualified',
  'medium',
  'low',
  'invalid',
  'duplicate',
  'replay',
  'conflict',
] as const;
export type Scenario = (typeof scenarios)[number];
export const fields = [
  'name',
  'email',
  'service',
  'company',
  'country',
  'source',
  'message',
  'budget',
  'key',
] as const;
export type Field = (typeof fields)[number];
export type Draft = Record<Field, string>;

export const choices = {
  name: ['Demo Chen', 'Demo Sol', 'Demo Vega'],
  email: ['chen@example.com', 'sol@example.com', 'vega@example.com', 'invalid@'],
  service: ['CRM', 'Analytics', 'Support'],
  company: ['Northstar Studio', 'Orbit Labs', 'Meridian', ''],
  country: ['Canada', 'Colombia', 'Spain', ''],
  source: ['Website', 'Referral', 'Event', ''],
  message: ['Please automate follow-up for new leads.', 'Send a quote.', ''],
  key: ['demo-01', 'demo-02', 'demo-03', '', 'invalid key'],
} as const;
export const guided = (scenario: Scenario) =>
  ['duplicate', 'replay', 'conflict'].includes(scenario);

export function example(scenario: Scenario, sequence: number): Draft {
  const draft = {
    name: choices.name[0],
    email: choices.email[0],
    service: 'CRM',
    company: 'Northstar Studio',
    country: 'Canada',
    source: 'Website',
    message: choices.message[0],
    budget: '1200',
    key: 'demo-01',
  };
  switch (scenario) {
    case 'medium':
      return {
        ...draft,
        name: 'Demo Sol',
        email: 'sol@example.com',
        service: 'Analytics',
        company: 'Orbit Labs',
        country: 'Colombia',
        source: '',
        message: '',
        budget: '250',
        key: 'demo-02',
      };
    case 'low':
      return {
        ...draft,
        name: 'Demo Vega',
        email: 'vega@example.com',
        service: 'Support',
        company: 'Meridian',
        country: 'Spain',
        source: '',
        message: '',
        budget: '100',
        key: 'demo-03',
      };
    case 'invalid':
      return { ...draft, email: 'invalid@', key: '' };
    case 'qualified':
      return draft;
    default:
      return { ...draft, email: 'demo+' + sequence + '@example.com', key: 'case-' + sequence };
  }
}
export function followUp(scenario: Scenario, first: Draft): Draft {
  if (scenario === 'duplicate') return { ...first, key: first.key + '-next' };
  if (scenario === 'conflict') return { ...first, budget: '0' };
  return { ...first };
}
export function toRequest({ key, budget, ...rest }: Draft): SimulationRequest {
  const body: LeadInput = { ...rest, ...(budget.trim() === '' ? {} : { budget: Number(budget) }) };
  return { body, ...(key === '' ? {} : { idempotencyKey: key }) };
}
