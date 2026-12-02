/** Server-only Supabase client and staff authorization helpers.
 * A user's session is NOT sufficient for admin access: every protected request
 * verifies the user with Supabase Auth and the membership row under RLS.
 */
import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';

export const STAFF_ROLES = ['owner', 'manager', 'fulfilment'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

function config() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Supabase project URL and publishable key are required for /admin.');
  return { url, key };
}

export async function createAdminClient() {
  const cookieStore = await cookies();
  const { url, key } = config();
  return createServerClient(url, key, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet) {
        // Only server actions and proxy can write cookies; RSC is read-only.
        // Proxy refreshes tokens and passes new cookies to Server Components.
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch { /* Expected in read-only Server Components. */ }
      },
    },
  });
}

export type StaffSession = { userId: string; email: string; role: StaffRole };

export const requireStaff = cache(async (allowed?: readonly StaffRole[]): Promise<StaffSession> => {
  const supabase = await createAdminClient();
  // getUser() is verified against the Auth server; do not trust an unverified cookie session.
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect('/admin/login');

  const { data: membership, error: staffError } = await supabase
    .from('staff_members')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (staffError) throw new Error('Could not verify staff authorization. Access denied.');
  if (!membership || !STAFF_ROLES.includes(membership.role as StaffRole)) {
    redirect('/admin/login?error=restricted');
  }
  const role = membership.role as StaffRole;
  if (allowed && !allowed.includes(role)) notFound();
  return { userId: user.id, email: user.email ?? '', role };
});

export function roleLabel(role: StaffRole) {
  return role === 'owner' ? 'Owner' : role === 'manager' ? 'Manager' : 'Fulfilment';
}

export function mayManageCatalog(role: StaffRole) { return role === 'owner' || role === 'manager'; }
export function mayViewOperations(role: StaffRole) { return STAFF_ROLES.includes(role); }
export function mayManageTeam(role: StaffRole) { return role === 'owner'; }
