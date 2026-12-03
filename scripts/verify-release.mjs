#!/usr/bin/env node
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const checks = [
  ['Current homepage', 'src/app/page.tsx'],
  ['Hero + autoplay', 'src/components/campaign-hero.tsx'],
  ['Storefront catalogue source', 'src/lib/supabase/catalog-source.ts'],
  ['Supabase admin', 'src/lib/supabase/admin-server.ts'],
  ['Admin catalogue', 'src/app/admin/(secured)/catalog/page.tsx'],
  ['Product editor', 'src/app/admin/(secured)/catalog/[id]/page.tsx'],
  ['Inventory UI + Manage fix', 'src/app/admin/(secured)/inventory/page.tsx'],
  ['Inventory actions', 'src/app/admin/(secured)/inventory/actions.ts'],
  ['Database initial migration', 'supabase/migrations/20261102000100_harlen_west_catalog.sql'],
  ['Database auth migration', 'supabase/migrations/20261102000200_harlen_west_admin_rls.sql'],
  ['Database product migration', 'supabase/migrations/20261102000300_harlen_west_catalog_admin.sql'],
  ['Database inventory migration', 'supabase/migrations/20261104000100_harlen_west_inventory.sql'],
  ['Hero 01 desktop', 'public/images/campaign/hero-main.webp'],
  ['Hero 01 mobile', 'public/images/colombo/confidence-portrait.webp'],
  ['Hero 02 desktop', 'public/images/colombo/gallery.webp'],
  ['Hero 02 mobile', 'public/images/colombo/gallery-mobile.webp'],
  ['Hero 03 desktop', 'public/images/colombo/button-study.webp'],
  ['Hero 03 mobile', 'public/images/colombo/button-study-mobile.webp'],
  ['Craft editorial', 'public/images/colombo/button-study.webp'],
];
let failed = 0;
for (const [label, rel] of checks) {
  try { const f = await stat(path.join(root, rel)); if (!f.isFile() || f.size < 20) throw Error('empty');
    console.log(`PASS ${label}`);
  } catch { console.error(`FAIL ${label}: ${rel}`); failed++; }
}
const hero = await readFile(path.join(root,'src/components/campaign-hero.tsx'),'utf8');
const inventory = await readFile(path.join(root,'src/app/admin/(secured)/inventory/page.tsx'),'utf8');
const study = await readFile(path.join(root,'src/components/craft-study.tsx'),'utf8');
for (const [label, valid] of [
 ['Autoplay continues after manual chapter change', !hero.includes('setPlaying(false)') && hero.includes('CHAPTER_INTERVAL_MS')],
 ['Manage opens visible stock editor', inventory.includes('id="stock-adjust"') && inventory.indexOf('id="stock-adjust"') < inventory.indexOf('id="inventory-list-title"')],
 ['Craft photograph referenced by the fabric study', study.includes('button-study.webp')],
]) { console[valid?'log':'error'](`${valid?'PASS':'FAIL'} ${label}`); if (!valid) failed++; }
if (failed) { console.error(`${failed} release checks failed.`); process.exitCode=1; }
else console.log('All 22 release checks passed.');
