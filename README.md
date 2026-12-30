# Setlister

A web app for vinyl DJs. Look up a record on Discogs, keep a collection, and collect tracks for a set.

[Open the live demo](https://setlister-ecru.vercel.app) · [Read the case study](https://annasadocha.github.io/#setlister)

Setlister is a work in progress. The live demo has no login, so your collection stays in your own browser.

## What works today

- Search Discogs and open a record to see its tracklist
- Add records to a collection, and remove them again
- Sort the collection by artist, date added or release year
- Load a large collection in batches, and return to the same place after opening a record
- Add tracks to setlists
- Switch between three themes: Techno, Acid and Trance

Next is the setlist editor: reordering tracks and writing transition notes. The planned flows and screens
are in [docs/features.md](docs/features.md).

## Built with

Next.js 16 (App Router), React 19, TypeScript, CSS Modules, Supabase (optional), Storybook and Vitest.

## How it's put together

- **Discogs data is cleaned in one place.** To add a record, the browser sends only its ID. The server fetches
  the release, and [`normalizeRelease.ts`](src/lib/normalizeRelease.ts) decides what gets stored.
- **Sorting rules are shared.** The API and the interface both read the sort fields, defaults and limits from
  [`collectionQuery.ts`](src/lib/collectionQuery.ts).
- **The URL holds the view.** Sort field and direction are in the address, so a sorted collection can be
  bookmarked or reloaded.
- **Storage can be swapped.** Without Supabase variables, the collection is kept in the browser. With them, it
  goes through the API to a database. The screens work the same way with both.
- **Themes are design tokens.** Components use named tokens for colour, type and shape, and each theme gives
  those tokens new values.

## Working with AI

I build Setlister with Claude Code. I define the flows, split features into small steps, review the changes and
decide what gets merged. Commits written with Claude name it as co-author.

## Run it locally

You need Node.js 20.19 or newer and a free [Discogs token](https://www.discogs.com/settings/developers).

```bash
git clone https://github.com/minimal-butterfly/setlister.git
cd setlister
npm install
cp .env.example .env.local   # then add your DISCOGS_TOKEN
npm run dev
```

Open [localhost:3000](http://localhost:3000).

| Command | What it does |
|---|---|
| `npm test` | Runs the unit tests |
| `npm run storybook` | Shows the components, with a theme switch in the toolbar |
| `npm run lint` | Checks the code style |
| `npm run build` | Makes a production build |

## Deploy on Vercel

The app needs a server for the Discogs token, so static hosting such as GitHub Pages won't work.

1. Import this repository on [vercel.com/new](https://vercel.com/new). The defaults are right for Next.js.
2. Add one environment variable, `DISCOGS_TOKEN`, from [discogs.com/settings/developers](https://www.discogs.com/settings/developers).
3. Deploy.

Leave the Supabase variables out of a public deployment. Without them, each visitor's collection is kept in
their own browser. With them, everyone shares one database, which needs a login and Row Level Security first.
