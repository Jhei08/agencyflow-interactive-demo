import type { NormalizedLead } from './lead';
export function canonicalPayload(lead: NormalizedLead) {
  return JSON.stringify([
    lead.name,
    lead.email,
    lead.company,
    lead.country,
    lead.service,
    lead.budget,
    lead.source,
    lead.message,
  ]);
}
export function businessKey(lead: NormalizedLead) {
  return JSON.stringify([lead.email, lead.service.toLowerCase()]);
}
export async function fingerprint(lead: NormalizedLead) {
  const bytes = new TextEncoder().encode(canonicalPayload(lead));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
