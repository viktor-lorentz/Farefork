import { dealSchema } from '@repo/shared';
import { describe, expect, it } from 'vitest';
import { createCuratedDealsSource, curatedDeals } from './curated';

const now = new Date('2026-12-03T18:00:00Z');

describe('curated deals', () => {
  it('returns only live deals that match the schema, highest savings first', async () => {
    const deals = await createCuratedDealsSource().list({ membershipIds: [], now });
    expect(deals.length).toBeGreaterThan(0);
    for (const deal of deals) {
      expect(dealSchema.safeParse(deal).success).toBe(true);
      expect(new Date(deal.startsAt).getTime()).toBeLessThanOrEqual(now.getTime());
      if (deal.expiresAt !== null) {
        expect(new Date(deal.expiresAt).getTime()).toBeGreaterThan(now.getTime());
      }
    }
    const savings = deals.map((deal) => deal.estimatedSavingsCents);
    expect(savings).toEqual([...savings].sort((a, b) => b - a));
  });

  it('drops expired deals and filters by kind', async () => {
    const source = createCuratedDealsSource();
    const later = await source.list({ membershipIds: [], now: new Date('2027-03-01T00:00:00Z') });
    expect(later.some((deal) => deal.id === 'dashpass-disney-perks')).toBe(false);
    const rides = await source.list({ membershipIds: [], now, kind: 'ride' });
    expect(rides.every((deal) => deal.kind === 'ride')).toBe(true);
  });

  it('links every deal to an https source with a check date', () => {
    for (const deal of curatedDeals) {
      expect(deal.sourceUrl.startsWith('https://')).toBe(true);
      expect(deal.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
