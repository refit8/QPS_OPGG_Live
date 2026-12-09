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

The portal is plain HTML/JS/CSS. `npm run build` runs `scripts/prepare-public.mjs dist`, which
copies the files the portal loads into `dist/` (generated and git-ignored; edit the originals in the
repo root) and shrinks the asset photos there to fit Amplify's size limit. `dist/` is the static site.
If the portal starts loading a new file or folder, add it to `ITEMS` in that script.

- `amplify.yml` runs `npm ci` then `npm run build` and publishes `dist/`.
- To test locally: `npm run build`, then `npx serve dist` and open the address it prints.
- **This is the `basic-auth` branch** (static, no Next.js). See "Branches and hosting" below for
  how it differs from `main`.

## Branches and hosting

The portal is hosted twice, on purpose (decided 2026-12-09):

| Branch | Hosted on | Password | Address |
|--------|-----------|----------|---------|
| `main` | Amplify **Gen 3** app `qps-opgg-live` | **None**: anyone with the URL can see the data and photos | Gen 3 default URL |
| `basic-auth` | **Classic** Amplify app | One shared username/password (Hosting > Access control, set per branch) | `https://qps-refit.sitescan8.com` |

**Why two:** Gen 3 hosting has no equivalent of classic basic auth (its Access control offers only
IAM Identity Center users or a locked "Pro" identity provider), and the Gen 3 app is not reachable
by `aws amplify update-branch`. The client needs one shared login for all stakeholders, so a classic
app on its own branch is the temporary workaround. `main` is kept as-is in case a colleague finds a
Gen 3 solution or unlocks Pro.

**What each branch contains**
- `main`: portal + the Next.js wrapper (`app/`, `next.config.js`, `proxy.js`, `next`/`react` in
  `package.json`). The wrapper was added only so Gen 3 could build the repo.
- `basic-auth`: the same portal, **minus** the Next.js wrapper, with `amplify.yml` publishing `dist/`.
  The wrapper is removed because Amplify detects Next.js and then tries to create an IAM role
  (`AmplifySSRLoggingRole`) that the deploying AWS user is not allowed to create. As a plain static
  site it needs no role.
- The password itself lives in the classic Amplify app's settings, not in the code.

**Day to day:** make portal changes on `main`, then bring them across:
`git checkout basic-auth && git merge main`. If package.json, package-lock.json or amplify.yml
conflict, keep the `basic-auth` versions (no Next.js, `dist`). Never push the Next.js removal to `main`
by accident. The Gen 3 URL is unprotected, so do not share it with stakeholders.

**When `basic-auth` is no longer needed**
1. Confirm Gen 3 (or something else) now protects `main`'s site.
2. Either keep it simple: delete the classic Amplify app and the `basic-auth` branch; `main` needs no
   change. Or, if you also want `main` to drop the Next.js wrapper (Gen 3 builds the same `dist/`
   output, per commit e1a876e, but check its build settings first): merge `basic-auth` into `main`,
   then confirm the Gen 3 build still succeeds.
3. Release the `qps-refit.sitescan8.com` mapping (Amplify > Custom domains) if the classic app goes.
4. If no hosted option offers a shared login, the fallback is a Supabase shared user plus private
   Storage for photos and data (the chart pages embed copies of the data inline, so protecting the
   JSON files alone is not enough). Design notes are not written up yet.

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
