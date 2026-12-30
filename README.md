This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The app needs a server for the Discogs token, so static hosting such as GitHub Pages won't work.

1. Import this repository on [vercel.com/new](https://vercel.com/new). The defaults are right for Next.js.
2. Add one environment variable, `DISCOGS_TOKEN`, from [discogs.com/settings/developers](https://www.discogs.com/settings/developers).
3. Deploy.

Leave the Supabase variables out of a public deployment. Without them, each visitor's collection is kept in
their own browser. With them, everyone shares one database, which needs a login and Row Level Security first.

To run it locally, copy `.env.example` to `.env.local` and fill it in.
