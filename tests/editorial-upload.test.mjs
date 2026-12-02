import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const read=(path)=>readFileSync(new URL(path,root),'utf8');

test('editorial image uses local file picker with preview, not a text path box',()=>{
  const fields=read('src/components/admin/catalog-fields.tsx');
  const picker=read('src/components/admin/editorial-image-field.tsx');
  assert.match(fields,/EditorialImageField/);
  assert.doesNotMatch(fields,/Editorial\/detail image path/);
  assert.match(picker,/type="file"/);
  assert.match(picker,/name="detail_image_file"/);
  assert.match(picker,/URL\.createObjectURL/);
  assert.match(picker,/URL\.revokeObjectURL/);
});

test('admin upload uses signed-in, RLS-scoped client and validates file bytes',()=>{
 const s=read('src/app/admin/(secured)/catalog/actions.ts');
 assert.match(s,/await requireStaff\(\['owner','manager'\]\)/);
 assert.match(s,/createAdminClient\(\)/);
 assert.match(s,/8 \* 1024 \* 1024/);
 assert.match(s,/bytes\[0\] === 0xff/);
 assert.match(s,/storage\.from\(MEDIA_BUCKET\)/);
 assert.match(s,/upsert: false/);
 assert.doesNotMatch(s,/service_role|SUPABASE_SERVICE_ROLE_KEY|SECRET_KEY/);
});

test('create and edit actions upload to the intended draft and preserve old media on failure',()=>{
 const s=read('src/app/admin/(secured)/catalog/actions.ts');
 assert.match(s,/Draft created but the photograph could not be saved/);
 assert.match(s,/uploaded\.publicUrl/);
 assert.match(s,/cleanupPhoto\(client, uploaded\.path\)/);
 assert.match(s,/eq\('updated_at', revision\)/);
 assert.match(s,/detail_image_path:uploaded\.publicUrl/);
});

test('file uploads fit Next Server Action limit and existing staff-only storage policy',()=>{
 const cfg=read('next.config.ts');
 const sql=read('supabase/migrations/20261117000100_harlen_west_commerce.sql');
 assert.match(cfg,/bodySizeLimit: '9mb'/);
 assert.match(sql,/harlen-product-media/);
 assert.match(sql,/HW staff upload product photos/);
 assert.match(sql,/private\.hw_catalog_editor\(\)/);
});

test('upload error is visible on the new product form',()=>{
 const page=read('src/app/admin/(secured)/catalog/new/page.tsx');
 const action=read('src/app/admin/(secured)/catalog/actions.ts');
 assert.match(page,/feedback.error/);
 assert.match(action,/return '\/admin\/catalog\/new';/);
});
