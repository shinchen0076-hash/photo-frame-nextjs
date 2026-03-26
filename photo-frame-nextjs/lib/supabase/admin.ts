import { createClient } from '@supabase/supabase-js';
import { getSupabaseServiceRoleKey, getSupabaseUrl, requireEnv } from '@/lib/supabase/env';

export function createAdminClient() {
  return createClient(
    requireEnv(getSupabaseUrl(), 'NEXT_PUBLIC_SUPABASE_URL'),
    requireEnv(getSupabaseServiceRoleKey(), 'SUPABASE_SERVICE_ROLE_KEY'),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}
