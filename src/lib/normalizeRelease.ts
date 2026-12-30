import type { DiscogsRelease, DiscogsSearchResult } from '@/types';
import type { NewRecord } from '@/services/collectionService';

// Discogs appends " (2)", " (3)" … to tell apart artists/labels that share a name.
const DISAMBIGUATION_SUFFIX = /\s\(\d+\)$/;
const MIN_YEAR = 1900;

function cleanName(name: string): string {
  return name.replace(DISAMBIGUATION_SUFFIX, '').trim();
}

function formatArtists(artists: DiscogsRelease['artists']): string {
  if (!artists || artists.length === 0) return 'Unknown Artist';

  return artists
    .map((artist, i) => {
      const name = cleanName(artist.name);
      if (i === artists.length - 1) return name;
      const join = artist.join?.trim();
      return !join || join === ',' ? `${name}, ` : `${name} ${join} `;
    })
    .join('');
}

// Discogs uses year 0 for "unknown", so anything outside a plausible range is dropped.
function validYear(year: unknown): number | undefined {
  const maxYear = new Date().getFullYear() + 1;
  return Number.isInteger(year) && (year as number) >= MIN_YEAR && (year as number) <= maxYear
    ? (year as number)
    : undefined;
}

function coverImage(release: DiscogsRelease): string | undefined {
  const url =
    release.images?.find((image) => image.type === 'primary')?.uri ??
    release.images?.[0]?.uri ??
    release.thumb;
  return url && url.startsWith('https://') ? url : undefined;
}

/**
 * Turns a full Discogs release (GET /releases/:id) into the record we store.
 * This is the only place that decides what a record's metadata looks like.
 */
export function toCollectionRecord(release: DiscogsRelease): NewRecord {
  const label = release.labels?.[0]?.name;

  return {
    id: release.id,
    title: release.title?.trim() || 'Untitled',
    artist: formatArtists(release.artists),
    year: validYear(release.year),
    label: label ? cleanName(label) : undefined,
    cover_image: coverImage(release),
  };
}

/**
 * Turns one Discogs search result into the shape the cards expect. Search results
 * have no artist field ("Artist - Title" is one string), list every company
 * involved as a label, and send the year as text.
 */
export function toSearchRelease(result: DiscogsSearchResult): DiscogsRelease {
  const separator = result.title.indexOf(' - ');
  const artist = separator > 0 ? result.title.slice(0, separator) : '';
  const title = separator > 0 ? result.title.slice(separator + 3) : result.title;

  return {
    id: result.id,
    title,
    // " (2)" can follow any of several artists here, not only the last one.
    artist: artist.replace(/\s\(\d+\)(?=$|[\s,/&*])/g, '').trim(),
    year: validYear(Number(result.year)) ?? 0,
    label: cleanName(result.label?.[0] ?? ''),
    resource_url: result.resource_url,
    thumb: result.thumb,
    cover_image: result.cover_image,
    tracklist: [],
  };
}
