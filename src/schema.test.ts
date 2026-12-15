import { z } from 'zod';
import raw from './data.json';
import { data } from './schema';

const weekSchema = z.object({
  id: z.string(),
  label: z.string(),
  range: z.string(),
  monday: z.string(),
  sunday: z.string(),
  cards: z.number(),
  commits: z.number(),
  inProgress: z.boolean(),
});

const siteDataSchema = z.object({
  asOf: z.string(),
  asOfLabel: z.string(),
  timezone: z.string(),
  stats: z.object({
    completedCards: z.number(),
    openOnBoard: z.number(),
    unflagged: z.number(),
    needsDecision: z.number(),
    crt: z.number(),
    publicCommits: z.number(),
  }),
  weeks: z.array(weekSchema),
  byDay: z.array(
    z.object({
      date: z.string(),
      label: z.string(),
      cards: z.number(),
      commits: z.number(),
    }),
  ),
  cards: z.array(
    z.object({
      id: z.string(),
      repo: z.string(),
      summary: z.string(),
      date: z.string(),
      week: z.string(),
      url: z.string().nullable(),
      linkLabel: z.string().nullable(),
      fileOnly: z.boolean(),
    }),
  ),
  plans: z.object({
    next: z.array(
      z.object({ id: z.string(), repo: z.string(), size: z.string(), summary: z.string() }),
    ),
    later: z.array(
      z.object({ id: z.string(), repo: z.string(), size: z.string(), summary: z.string() }),
    ),
    needsDecision: z.array(
      z.object({ id: z.string(), repo: z.string(), size: z.string(), summary: z.string() }),
    ),
    crt: z.array(
      z.object({ id: z.string(), repo: z.string(), size: z.string(), summary: z.string() }),
    ),
    fileOnly: z.array(
      z.object({
        id: z.string(),
        repo: z.string(),
        needsDecision: z.boolean(),
        summary: z.string(),
      }),
    ),
  }),
  openDecisions: z.array(z.object({ id: z.string(), title: z.string(), detail: z.string() })),
  notes: z.array(z.string()),
});

describe('public site data', () => {
  it('matches the Zod schema', () => {
    expect(siteDataSchema.parse(raw)).toEqual(data);
  });

  it('has matching card and week totals', () => {
    const fromWeeks = data.weeks.reduce((n, w) => n + w.cards, 0);
    expect(fromWeeks).toBe(data.stats.completedCards);
    expect(data.cards).toHaveLength(data.stats.completedCards);
  });

  it('never includes a private portfolio URL', () => {
    for (const card of data.cards) {
      expect(card.url ?? '').not.toMatch(/portfolio-next/);
    }
  });

  it('omits the unmerged private portfolio card PF-01', () => {
    expect(data.cards.some((c) => c.id === 'PF-01')).toBe(false);
  });
});
