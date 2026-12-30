import { NextRequest, NextResponse } from 'next/server';
import { searchReleases } from '@/services/discogsService';

const MAX_QUERY_LENGTH = 200;

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')?.trim();

  if (!query) {
    return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
  }

  if (query.length > MAX_QUERY_LENGTH) {
    return NextResponse.json({ error: `Query must be at most ${MAX_QUERY_LENGTH} characters` }, { status: 400 });
  }

  try {
    const results = await searchReleases(query);
    return NextResponse.json(results);
  } catch {
    return NextResponse.json({ error: 'Failed to search releases' }, { status: 500 });
  }
}
