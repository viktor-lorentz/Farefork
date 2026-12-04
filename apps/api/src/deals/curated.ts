import type { Deal, DealKind, ProviderId } from '@repo/shared';
import { resolveMemberships } from '../memberships/pricing';
import { catalogFor } from '../memberships/registry';

export type DealsQuery = {
  kind?: DealKind;
  membershipIds: readonly string[];
  now: Date;
};

export type DealsSource = {
  readonly simulated: boolean;
  list(query: DealsQuery): Promise<Deal[]>;
};

type CuratedDeal = {
  id: string;
  providerId: ProviderId;
  kind: DealKind;
  title: string;
  detail: string;
  estimatedSavingsCents: number;
  minSubtotalCents: number | null;
  newCustomersOnly: boolean;
  membershipProgramId: string | null;
  requirement: string | null;
  sourceName: string;
  sourceUrl: string;
  verifiedOn: string;
  startsAt: string;
  expiresAt: string | null;
};

export const curatedDeals: readonly CuratedDeal[] = [
  {
    id: 'grubhub-plus-prime',
    providerId: 'grubhub',
    kind: 'food',
    title: 'Grubhub+ free with Amazon Prime',
    detail:
      '$0 delivery fees on eligible orders and lower service fees. Activate once on Amazon; it stops if Prime ends.',
    estimatedSavingsCents: 999,
    minSubtotalCents: null,
    newCustomersOnly: false,
    membershipProgramId: null,
    requirement: 'Amazon Prime',
    sourceName: 'Amazon',
    sourceUrl: 'https://www.aboutamazon.com/news/retail/amazon-prime-grubhub',
    verifiedOn: '2026-12-03',
    startsAt: '2026-01-01T00:00:00.000Z',
    expiresAt: null,
  },
  {
    id: 'dashpass-chase-sapphire',
    providerId: 'doordash',
    kind: 'food',
    title: 'Free DashPass with Chase Sapphire',
    detail:
      'Complimentary DashPass when you activate it with an eligible Sapphire or Sapphire Preferred card and pay with that card. Activate by Dec 31, 2029.',
    estimatedSavingsCents: 999,
    minSubtotalCents: null,
    newCustomersOnly: false,
    membershipProgramId: null,
    requirement: 'Chase Sapphire card',
    sourceName: 'Chase',
    sourceUrl: 'https://www.chase.com/digital/resources/terms-of-use/sapphire-doordash.html',
    verifiedOn: '2026-12-03',
    startsAt: '2026-01-01T00:00:00.000Z',
    expiresAt: '2029-12-31T23:59:59.000Z',
  },
  {
    id: 'dashpass-disney-perks',
    providerId: 'doordash',
    kind: 'food',
    title: '6 months of DashPass with Disney+ Perks',
    detail:
      'Free trial for Disney+ subscribers who haven’t had DashPass in the last 3 months. Redeem by Feb 28, 2027, then $9.99 a month unless cancelled.',
    estimatedSavingsCents: 5994,
    minSubtotalCents: null,
    newCustomersOnly: false,
    membershipProgramId: null,
    requirement: 'Disney+ subscription',
    sourceName: 'Disney+',
    sourceUrl: 'https://perks.disneyplus.com/en_us/terms-and-conditions-direct-redemption',
    verifiedOn: '2026-12-03',
    startsAt: '2026-01-01T00:00:00.000Z',
    expiresAt: '2027-02-28T23:59:59.000Z',
  },
  {
    id: 'lyft-go-trial',
    providerId: 'lyft',
    kind: 'ride',
    title: '1 month of Lyft Go free',
    detail:
      '8% back in Lyft credits on rides, with DashPass included. Then $9.99 a month unless cancelled.',
    estimatedSavingsCents: 999,
    minSubtotalCents: null,
    newCustomersOnly: false,
    membershipProgramId: null,
    requirement: null,
    sourceName: 'Lyft',
    sourceUrl: 'https://www.lyft.com/blog/posts/lyft-announces-lyftgo-membership-doordash',
    verifiedOn: '2026-12-03',
    startsAt: '2026-11-05T00:00:00.000Z',
    expiresAt: null,
  },
  {
    id: 'uber-one-trial',
    providerId: 'uber',
    kind: 'ride',
    title: 'Uber One free trial',
    detail:
      'For first-time members: credits back on rides and $0 delivery fees on eligible Uber Eats orders. Trial length varies by account, then $9.99 a month.',
    estimatedSavingsCents: 999,
    minSubtotalCents: null,
    newCustomersOnly: true,
    membershipProgramId: null,
    requirement: null,
    sourceName: 'Uber',
    sourceUrl: 'https://www.uber.com/us/en/u/uber-one/',
    verifiedOn: '2026-12-03',
    startsAt: '2026-01-01T00:00:00.000Z',
    expiresAt: null,
  },
];

export function createCuratedDealsSource(entries: readonly CuratedDeal[] = curatedDeals): DealsSource {
  return {
    simulated: false,
    list({ kind, membershipIds, now }) {
      const active = resolveMemberships(catalogFor(now), membershipIds);
      const time = now.getTime();
      const deals = entries
        .filter((entry) => kind === undefined || entry.kind === kind)
        .filter(
          (entry) =>
            new Date(entry.startsAt).getTime() <= time &&
            (entry.expiresAt === null || new Date(entry.expiresAt).getTime() > time),
        )
        .map((entry): Deal => {
          const program = active.find((item) => item.program.id === entry.membershipProgramId);
          return {
            id: entry.id,
            providerId: entry.providerId,
            kind: entry.kind,
            title: entry.title,
            detail: entry.detail,
            code: null,
            estimatedSavingsCents: entry.estimatedSavingsCents,
            minSubtotalCents: entry.minSubtotalCents,
            newCustomersOnly: entry.newCustomersOnly,
            membershipProgramId: entry.membershipProgramId,
            membershipName: program?.program.name ?? null,
            eligible: entry.membershipProgramId === null || program !== undefined,
            requirement: entry.requirement,
            sourceName: entry.sourceName,
            sourceUrl: entry.sourceUrl,
            verifiedOn: entry.verifiedOn,
            startsAt: entry.startsAt,
            expiresAt: entry.expiresAt,
          };
        })
        .sort(
          (a, b) =>
            Number(b.eligible) - Number(a.eligible) ||
            b.estimatedSavingsCents - a.estimatedSavingsCents,
        );
      return Promise.resolve(deals);
    },
  };
}
