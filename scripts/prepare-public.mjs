// Copies the files the portal loads into public/, which Next.js serves as-is at the site root.
// Runs automatically before `npm run dev` and `npm run build`. public/ is generated, so it is
// git-ignored: edit the originals in the repo root, never the copies in public/.
//
// Only the files listed here are published. Working files (Python tools, backups, review logs,
// PLANS.md, TRANSFER.md, old Chifley data) are deliberately left out.
// If the portal starts loading a new file or folder, add it to ITEMS below.
import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';

const ITEMS = [
  // Pages and scripts
  'index.html', 'opgg-bri-portal.html', 'app.js', 'review.js', 'styles.css',
  'charts', 'vendor', 'Reports',
  // Data the portal loads
  'data/assets.json', 'data/partners.json', 'data/ald_report.json',
  // Images: asset photos, logos, sketches, isometric figure
  'data/images/images_assets', 'data/images/logos', 'data/images/Sketches',
  'data/images/Refit8_asset_isometric.webp',
  // Charts' shared stylesheet and the fonts it loads
  'Refit8_dashboard_mockup/shared.css',
  'Refit8_dashboard_mockup/Refit8 Design System/assets/fonts',
];

// If any of these is missing, fail the build rather than publish a broken site.
const REQUIRED = [
  'opgg-bri-portal.html', 'data/assets.json', 'data/images/images_assets',
  'Refit8_dashboard_mockup/shared.css',
];

rmSync('public', { recursive: true, force: true });
mkdirSync('public', { recursive: true });

for (const item of ITEMS) {
  if (!existsSync(item)) { console.error(`Missing: ${item}`); process.exit(1); }
  cpSync(item, `public/${item}`, { recursive: true });
}
for (const item of REQUIRED) {
  if (!existsSync(`public/${item}`)) { console.error(`Required file missing from public/: ${item}`); process.exit(1); }
}
console.log(`prepare-public: copied ${ITEMS.length} items into public/`);
