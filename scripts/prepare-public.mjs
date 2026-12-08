// Copies the files the portal loads into an output folder: public/ by default (served as-is by
// Next.js), or the folder named on the command line. `npm run build` uses `dist`, the static site
// that Amplify publishes. The output folder is generated and git-ignored: edit the originals in
// the repo root, never the copies.
//
// Only the files listed here are published. Working files (Python tools, backups, review logs,
// PLANS.md, TRANSFER.md, old Chifley data) are deliberately left out.
// If the portal starts loading a new file or folder, add it to ITEMS below.
import { cpSync, rmSync, mkdirSync, existsSync, readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';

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

const OUT = process.argv[2] || 'public';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

for (const item of ITEMS) {
  if (!existsSync(item)) { console.error(`Missing: ${item}`); process.exit(1); }
  cpSync(item, `${OUT}/${item}`, { recursive: true });
}
for (const item of REQUIRED) {
  if (!existsSync(`${OUT}/${item}`)) { console.error(`Required file missing from ${OUT}/: ${item}`); process.exit(1); }
}
console.log(`prepare-public: copied ${ITEMS.length} items into ${OUT}/`);

// ── Shrink the asset photos in the output folder (the originals in the repo are left untouched) ──
// Amplify limits a Next.js deployment to about 220 MB, and the full-size photos are ~500 MB.
// Same filenames and formats (assets.json refers to them by name), just resized and recompressed.
const PHOTO_DIR = `${OUT}/data/images/images_assets`;
const MAX_EDGE = 1400;   // longest side in px; plenty for the detail panel and gallery
const MB = (n) => (n / 1048576).toFixed(0);
const dirSize = (d) => readdirSync(d).reduce((t, f) => t + statSync(join(d, f)).size, 0);

let sharp;
try { sharp = (await import('sharp')).default; }
catch (e) { console.warn('prepare-public: sharp not available, photos left at full size:', e.message); }

if (sharp) {
  const before = dirSize(PHOTO_DIR);
  const files = readdirSync(PHOTO_DIR).filter((f) => ['.jpg', '.jpeg', '.png'].includes(extname(f).toLowerCase()));
  let done = 0, failed = 0;
  const worker = async (queue) => {
    for (let f; (f = queue.pop()); ) {
      const path = join(PHOTO_DIR, f);
      for (let attempt = 1; attempt <= 4; attempt++) try {   // retry: Windows can briefly lock freshly copied files
        const input = readFileSync(path);
        let img = sharp(input).rotate().resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true });
        img = extname(f).toLowerCase() === '.png'
          ? img.png({ palette: true, quality: 80, compressionLevel: 9, effort: 7 })
          : img.jpeg({ quality: 80, mozjpeg: true });
        const out = await img.toBuffer();
        if (out.length < input.length) writeFileSync(path, out);   // never make a file bigger
        done++;
        break;
      } catch (e) {
        if (attempt === 4) { failed++; console.warn(`prepare-public: could not shrink ${f}: ${e.message}`); }
        else await new Promise((r) => setTimeout(r, 250 * attempt));
      }
    }
  };
  const queue = files.slice();
  await Promise.all([worker(queue), worker(queue), worker(queue), worker(queue)]);
  console.log(`prepare-public: shrank ${done} photos (${failed} failed): ${MB(before)} MB -> ${MB(dirSize(PHOTO_DIR))} MB`);
}
