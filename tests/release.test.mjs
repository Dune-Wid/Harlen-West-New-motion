import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const home=readFileSync(resolve(root,'src/app/page.tsx'),'utf8');
const css=readFileSync(resolve(root,'src/app/motion-edition.css'),'utf8');
const gallery=readFileSync(resolve(root,'src/components/product-purchase.tsx'),'utf8');
const header=readFileSync(resolve(root,'src/components/header.tsx'),'utf8');
const assets=['hero-main','hero-city','hero-detail','office-editorial','smart-editorial','weekend-editorial','portrait-white','portrait-blue','craft-close','fabric-close'];

test('all campaign assets exist and have substantive file sizes',()=>{
 for(const name of assets){const file=resolve(root,`public/images/campaign/${name}.webp`);assert.ok(existsSync(file),name);assert.ok(statSync(file).size>20_000,`${name}: too small`);}
});
test('cinematic homepage has approved key experience modules',()=>{
 for(const match of ['CampaignHero','OccasionEditorial','ProductCard','CraftStudy','edition-craft','edition-lookbook','edition-story','edition-finale'])assert.ok(home.includes(match),match);
});
test('all three occasions have unique responsive treatments',()=>{
 for(const occasion of ['office','smart-casual','weekend']) assert.ok(css.includes(`edition-cover--${occasion}`),occasion);
});
test('existing shopping experiences remain wired',()=>{
 assert.ok(gallery.includes('addToBag('));assert.ok(gallery.includes('chooseColour('));assert.ok(gallery.includes('pdp-gallery-rail'));
 assert.ok(header.includes('Shop by Occasion'));assert.ok(header.includes('Fit Guide'));assert.ok(header.includes('Our Story'));
});
test('reduced-motion fallback and mobile layouts are present',()=>{
 assert.ok(css.includes('prefers-reduced-motion: reduce'));
 assert.ok(css.includes('max-width: 760px'));
 assert.ok(css.includes('max-width: 580px'));
});
