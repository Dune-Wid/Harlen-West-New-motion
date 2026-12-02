import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const read = (name) => readFile(path.join(root, name), 'utf8');
const exists = async(name) => { try { await access(path.join(root, name)); return true; } catch { return false; } };

test('admin login and protected pages exist', async () => {
  for (const f of [
    'src/app/admin/login/page.tsx','src/app/admin/login/actions.ts',
    'src/app/admin/(secured)/layout.tsx','src/app/admin/(secured)/page.tsx',
    'src/app/admin/(secured)/catalog/page.tsx','src/app/admin/(secured)/team/page.tsx',
    'src/lib/supabase/admin-server.ts','src/proxy.ts',
    'src/components/admin/admin-shell.tsx',
  ]) assert.ok(await exists(f), `${f} missing`);
});

test('auth is verified and staff role checked server-side', async () => {
  const src = await read('src/lib/supabase/admin-server.ts');
  assert.match(src, /\.auth\.getUser\(\)/);
  assert.match(src, /\.from\('staff_members'\)/);
  assert.match(src, /\.eq\('user_id', user\.id\)/);
  assert.match(src, /notFound\(\)/);
  assert.doesNotMatch(src, /getSession\(/);
});

test('owner-only team and role-gated catalogue use server access checks', async () => {
  assert.match(await read('src/app/admin/(secured)/team/page.tsx'), /requireStaff\(\['owner'\]\)/);
  assert.match(await read('src/app/admin/(secured)/catalog/page.tsx'), /requireStaff\(\['owner','manager'\]\)/);
  assert.match(await read('src/app/admin/(secured)/layout.tsx'), /await requireStaff\(\)/);
});

test('SQL restricts RLS membership lookups and grants no writes', async () => {
  const sql = await read('supabase/migrations/20261102000200_harlen_west_admin_rls.sql');
  assert.match(sql, /grant select on table public\.staff_members to authenticated/i);
  assert.match(sql, /user_id = \(select auth\.uid\(\)\)/);
  assert.doesNotMatch(sql, /grant (?:all|insert|update|delete) on table/i);
  assert.match(sql, /revoke all on table public\.inventory_levels, public\.orders, public\.order_items/i);
});

test('admin proxy scoped only to /admin and uses getClaims', async () => {
  assert.match(await read('src/proxy.ts'), /matcher: \['\/admin\/:path\*'\]/);
  assert.match(await read('src/lib/supabase/admin-proxy.ts'), /\.auth\.getClaims\(\)/);
});

test('no service role or secret keys included in admin runtime', async () => {
  const files = [
    'src/lib/supabase/admin-server.ts', 'src/lib/supabase/admin-proxy.ts',
    'src/app/admin/login/actions.ts','src/app/admin/(secured)/page.tsx',
  ];
  const contents = (await Promise.all(files.map(read))).join('\n');
  assert.doesNotMatch(contents, /process\.env\.(?:SUPABASE_SERVICE_ROLE_KEY|SUPABASE_SECRET_KEY)/);
  assert.doesNotMatch(contents, /\.auth\.admin\./);
});
