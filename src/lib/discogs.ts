// Server only: DISCOGS_TOKEN must never reach the browser. Call this from API routes.

const DISCOGS_API_BASE = 'https://api.discogs.com'

// All visitors share one token and its rate limit, so repeated lookups are cached for an hour.
const CACHE_SECONDS = 3600

export async function discogsFetch(endpoint: string, options: RequestInit = {}) {
  const DISCOGS_TOKEN = process.env.DISCOGS_TOKEN


  if (!DISCOGS_TOKEN) {
    throw new Error('Missing DISCOGS_TOKEN environment variable')
  }
  
  const url = `${DISCOGS_API_BASE}${endpoint}`
  
  const headers = {
    'User-Agent': 'SetlisterApp/1.0',
    'Authorization': `Discogs token=${DISCOGS_TOKEN}`,
    'Content-Type': 'application/json',
    ...options.headers,
  }

  const response = await fetch(url, {
    next: { revalidate: CACHE_SECONDS },
    ...options,
    headers,
  })

  if (!response.ok) {
    throw new Error(`Discogs API error: ${response.status} ${response.statusText}`)
  }

  return response.json()
}
