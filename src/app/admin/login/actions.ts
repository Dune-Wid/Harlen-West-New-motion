'use server';

import { redirect } from 'next/navigation';
import { createAdminClient, STAFF_ROLES, type StaffRole } from '@/lib/supabase/admin-server';

export async function adminSignIn(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  if (!email || email.length > 254 || !password || password.length > 1024) {
    redirect('/admin/login?error=invalid');
  }

  const supabase = await createAdminClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) redirect('/admin/login?error=invalid');

  // No public sign-up. Successful Auth login must still have a verified staff row.
  const { data: staff, error: staffError } = await supabase.from('staff_members')
    .select('role').eq('user_id', data.user.id).maybeSingle();
  if (staffError || !staff || !STAFF_ROLES.includes(staff.role as StaffRole)) {
    await supabase.auth.signOut();
    redirect('/admin/login?error=restricted');
  }
  redirect('/admin');
}

export async function adminSignOut() {
  const supabase = await createAdminClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}
