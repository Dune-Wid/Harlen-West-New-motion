import { requireStaff } from '@/lib/supabase/admin-server';
import { AdminShell } from '@/components/admin/admin-shell';

export const dynamic = 'force-dynamic';
export default async function SecuredAdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  return <AdminShell staff={staff}>{children}</AdminShell>;
}
