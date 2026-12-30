/**
 * Where the collection lives.
 *
 * With Supabase configured, it is one shared database: right for running the app
 * for yourself, unsafe in public until there is a login and Row Level Security.
 * Without it, every visitor keeps their own collection in their browser.
 */
export const COLLECTION_IN_BROWSER = !process.env.NEXT_PUBLIC_SUPABASE_URL;
