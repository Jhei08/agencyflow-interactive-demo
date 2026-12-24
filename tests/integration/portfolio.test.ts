import { it, expect } from 'vitest';
import { simulateLead } from '../../src/application/simulateLead';
import { MemoryLeadStore } from '../../src/infrastructure/memoryLeadStore';
import examples from './portfolio.json';

it.each(examples)(
  'matches synthetic portfolio case $body.name',
  async ({ body, expected_score, expected_priority }) => {
    const store = new MemoryLeadStore();
    const result = await simulateLead({ body }, store);
    expect(result).toMatchObject({
      httpStatus: 201,
      response: { lead: { score: expected_score, priority: expected_priority } },
    });
    expect(store.read()).toHaveLength(1);
  },
);
