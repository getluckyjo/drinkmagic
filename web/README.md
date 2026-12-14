# LOBY web (beta)

Next.js app for the LOBY beta. Deployed on Vercel with `web/` as the project root.
See `../plan/beta-week-plan.md` for scope.

```bash
npm install
npm run dev
```

During the beta the site is `noindex` and `public/robots.txt` blocks crawlers.

## Brand

"The People's Ledger": tokens in `app/globals.css` (copied from `public/brand/tokens.css`),
fonts via `next/font/google` (Barlow Condensed, Public Sans, IBM Plex Mono), logo and mark in
`public/brand/`, site icon in `app/icon.svg`. Square corners, 1px ink rules, no shadows or
gradients. Signal orange `#E74725` is an accent only: it is 3.5:1 on paper, so never use it for
body text. The default call to action is ink with paper text.
