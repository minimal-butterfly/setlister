import {
  resolveCollectionQuery,
  type CollectionQuery,
  type ResolvedCollectionQuery,
} from '@/lib/collectionQuery';
import type { CollectionPage, CollectionRecord, NewRecord } from '@/services/collectionService';

// The collection when there is no database: one list in localStorage.
// Sorting and paging follow the same rules as collectionService.

const STORAGE_KEY = 'setlister:collection';

function read(): CollectionRecord[] {
  try {
    const records: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

function write(records: CollectionRecord[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

/** Same key as the sort_artist column: lowercase, without a leading "The ". */
function artistKey(record: CollectionRecord): string {
  return record.artist.toLowerCase().replace(/^the\s+/, '');
}

function compareBy(sort: ResolvedCollectionQuery['sort'], a: CollectionRecord, b: CollectionRecord): number {
  if (sort === 'artist') return artistKey(a).localeCompare(artistKey(b));
  if (sort === 'year') return (a.year as number) - (b.year as number);
  return (a.created_at ?? '').localeCompare(b.created_at ?? '');
}

/** One sorted page. Unknown years come last in both directions, and id breaks ties. */
export function pageOf(records: CollectionRecord[], query?: CollectionQuery): CollectionPage {
  const { sort, dir, from, limit } = resolveCollectionQuery(query);
  const sign = dir === 'asc' ? 1 : -1;

  const sorted = [...records].sort((a, b) => {
    if (sort === 'year' && (a.year == null || b.year == null)) {
      if (a.year == null && b.year == null) return sign * (a.id - b.id);
      return a.year == null ? 1 : -1;
    }
    return sign * (compareBy(sort, a, b) || a.id - b.id);
  });

  return {
    records: limit === undefined ? sorted : sorted.slice(from, from + limit),
    total: records.length,
  };
}

export function getBrowserPage(query?: CollectionQuery): CollectionPage {
  return pageOf(read(), query);
}

export function getBrowserIds(ids: number[]): number[] {
  const saved = new Set(read().map((r) => r.id));
  return ids.filter((id) => saved.has(id));
}

/** Returns null if the record is already there. Throws if the browser refuses to store it. */
export function addBrowserRecord(record: NewRecord): CollectionRecord | null {
  const records = read();
  if (records.some((r) => r.id === record.id)) return null;
  const saved = { ...record, created_at: new Date().toISOString() };
  write([...records, saved]);
  return saved;
}

export function removeBrowserRecord(id: number): void {
  write(read().filter((r) => r.id !== id));
}
