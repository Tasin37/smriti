This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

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

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

## Shareable card storage

Share links store the complete card configuration in Vercel Blob and put only a compact reference in the URL. Create a Blob store in the Vercel project and connect it to the Production and Development environments so the server receives `BLOB_READ_WRITE_TOKEN` or the Vercel Blob OIDC variables. Set `NEXT_PUBLIC_SITE_URL` to `https://smriti-beta-ruby.vercel.app` in Vercel and, for local development, in `.env.local`. To pull the connected local variables, run `vercel env pull .env.local`.

The stored card data is public to anyone with its share link. If Blob storage is not connected, link creation displays an error instead of copying a broken localhost URL.

## Visual assets

The floral background photo is by [Christina Dahl](https://unsplash.com/@chrissyvalley) and is used under the [Unsplash License](https://unsplash.com/license).

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
"# smriti" 
