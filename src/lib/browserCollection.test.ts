import { describe, expect, it } from 'vitest';
import { pageOf } from './browserCollection';
import type { CollectionRecord } from '@/services/collectionService';

const record = (id: number, artist: string, year: number | null, day: number): CollectionRecord => ({
  id,
  title: `Record ${id}`,
  artist,
  year,
  created_at: `2026-01-0${day}T00:00:00.000Z`,
});

const records = [
  record(1, 'The Beta', 1994, 1),
  record(2, 'alpha', null, 3),
  record(3, 'Gamma', 2001, 2),
  record(4, 'Alpha', 1994, 4),
];
const ids = (query: Parameters<typeof pageOf>[1]) => pageOf(records, query).records.map((r) => r.id);

describe('pageOf', () => {
  it('shows the newest additions first by default', () => {
    expect(ids(undefined)).toEqual([4, 2, 3, 1]);
  });

  it('sorts artists without case or a leading "The", with id as the tiebreaker', () => {
    expect(ids({ sort: 'artist' })).toEqual([2, 4, 1, 3]);
    expect(ids({ sort: 'artist', dir: 'desc' })).toEqual([3, 1, 4, 2]);
  });

  it('keeps unknown years last in both directions', () => {
    expect(ids({ sort: 'year', dir: 'asc' })).toEqual([1, 4, 3, 2]);
    expect(ids({ sort: 'year', dir: 'desc' })).toEqual([3, 4, 1, 2]);
  });

  it('pages without skipping or repeating, and reports the full total', () => {
    expect(ids({ from: 0, limit: 3 })).toEqual([4, 2, 3]);
    expect(ids({ from: 3, limit: 3 })).toEqual([1]);
    expect(pageOf(records, { from: 0, limit: 1 }).total).toBe(4);
  });
});
