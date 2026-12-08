# Olympic and Paralympic Games Accommodation Portal

Material intelligence portal for the Olympic and Paralympic Games Accommodation defit. Built by Refit8 for BVN, QPS Headquarters.

This is a fully static site — no backend, no build step. `opgg-bri-portal.html` fetches
`data/assets.json`, `data/partners.json`, and `data/ald_report.json` at runtime via relative
paths, and embeds the pages under `charts/` as iframes. `index.html` just redirects to
`opgg-bri-portal.html` so the site has a sensible root route.

## Local preview

Browsers block `fetch()` on `file://` URLs, so don't open `opgg-bri-portal.html` directly —
serve the folder instead:

```
npx serve -l 3000
```

or

```
python3 -m http.server 3000
```

then visit `http://localhost:3000/opgg-bri-portal.html`.

## Deploying

The portal itself is plain HTML/JS/CSS, but it is wrapped in a minimal Next.js project so that
AWS Amplify Hosting can build it from the repo (no prebuilt files).

- `npm run build` first runs `scripts/prepare-public.mjs`, which copies the files the portal loads
  into `public/` (generated and git-ignored; edit the originals in the repo root), then runs
  `next build`. If the portal starts loading a new file or folder, add it to `ITEMS` in that script.
- `next.config.js` redirects `/` to `/opgg-bri-portal.html`.
- `proxy.js` works around Next.js's production server returning 404 for photos with a comma in
  the filename.
- `amplify.yml` runs `npm ci` then `npm run build`. Connect this repo to an Amplify app (Next.js
  / SSR hosting) and it will deploy on every push to the connected branch.

To test as Amplify will run it: `npm run build`, then `npm start`, and open `http://localhost:3000`.
(`npx serve` no longer reproduces the deployed site.)

## Structure

| Path | What it is |
|------|------------|
| `opgg-bri-portal.html` | The portal's markup — links `styles.css` and `app.js` |
| `styles.css` | All portal styling |
| `app.js` | All portal logic (data loading, rendering, interactions) |
| `data/assets.json` | Asset inventory — primary data source |
| `data/partners.json` | Partner network and project team |
| `data/ald_report.json` | ALD Resource Recovery report line items |
| `data/images/` | Asset photography and site photos |
| `charts/` | Individual chart pages, embedded in the portal as iframes |
| `Reports/` | Document repository (PDFs and supporting files) |
| `Refit8_dashboard_mockup/shared.css` + `Refit8 Design System/` | Brand design tokens, fonts, logos |
