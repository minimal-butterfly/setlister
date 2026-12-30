import type { CollectionPage, CollectionRecord } from '@/services/collectionService';
import {
  addBrowserRecord,
  getBrowserIds,
  getBrowserPage,
  removeBrowserRecord,
} from '@/lib/browserCollection';
import type { CollectionQuery } from '@/lib/collectionQuery';
import { clearCollectionSnapshot } from '@/lib/collectionSnapshot';
import { COLLECTION_IN_BROWSER } from '@/lib/collectionStorage';
import { toCollectionRecord } from '@/lib/normalizeRelease';

// Every client-side call to the collection goes through here, so components
// don't need to know whether it is kept in the database or in the browser.

export type AddResult =
  | { status: 'added'; record: CollectionRecord }
  | { status: 'exists' }
  | { status: 'error'; message: string };

/** One page of the collection. Throws if it cannot be loaded. */
export async function fetchCollectionPage(query: CollectionQuery): Promise<CollectionPage> {
  if (COLLECTION_IN_BROWSER) return getBrowserPage(query);

  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) params.set(name, String(value));
  }
  const res = await fetch(`/api/collection?${params}`);
  if (!res.ok) throw new Error('Failed to load collection');
  return res.json();
}

/** Which of the given releases are in the collection. Throws if that cannot be checked. */
export async function fetchCollectedIds(ids: number[], signal?: AbortSignal): Promise<number[]> {
  if (COLLECTION_IN_BROWSER) return getBrowserIds(ids);

  const res = await fetch(`/api/collection/contains?ids=${ids.join(',')}`, { signal });
  if (!res.ok) throw new Error('Failed to check collection');
  const body: { ids: number[] } = await res.json();
  return body.ids;
}

async function addToBrowser(releaseId: number): Promise<AddResult> {
  const res = await fetch(`/api/releases/${releaseId}`);
  if (!res.ok) return { status: 'error', message: 'Could not load this release from Discogs' };

  const record = addBrowserRecord(toCollectionRecord(await res.json()));
  return record ? { status: 'added', record } : { status: 'exists' };
}

async function addToDatabase(releaseId: number): Promise<AddResult> {
  const res = await fetch('/api/collection', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: releaseId }),
  });

  if (res.status === 409) return { status: 'exists' };
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    return { status: 'error', message: body?.error ?? 'Could not add this record' };
  }
  return { status: 'added', record: await res.json() };
}

/** Adds a Discogs release to the collection. Never throws. */
export async function addToCollection(releaseId: number): Promise<AddResult> {
  try {
    const result = await (COLLECTION_IN_BROWSER ? addToBrowser(releaseId) : addToDatabase(releaseId));
    if (result.status === 'added') clearCollectionSnapshot();
    return result;
  } catch {
    return { status: 'error', message: 'Could not add this record' };
  }
}

/** Returns true if the record is gone from the collection. Never throws. */
export async function removeFromCollection(releaseId: number): Promise<boolean> {
  try {
    if (COLLECTION_IN_BROWSER) {
      removeBrowserRecord(releaseId);
    } else {
      const res = await fetch(`/api/collection/${releaseId}`, { method: 'DELETE' });
      if (!res.ok) return false;
    }
    clearCollectionSnapshot();
    return true;
  } catch {
    return false;
  }
}
