import type { NextRequest } from 'next/server';
import { updateAdminSession } from '@/lib/supabase/admin-proxy';

export async function proxy(request: NextRequest) {
  return updateAdminSession(request);
}

// Do not execute Auth session refreshes on public catalog pages or static assets.
export const config = { matcher: ['/admin/:path*'] };
