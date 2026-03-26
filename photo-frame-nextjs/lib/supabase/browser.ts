import { createBrowserClient } from '@supabase/ssr';
import { getSupabasePublishableKey, getSupabaseUrl, requireEnv } from '@/lib/supabase/env';

export function createClient() {
  return createBrowserClient(
    requireEnv(getSupabaseUrl(), 'NEXT_PUBLIC_SUPABASE_URL'),
    requireEnv(getSupabasePublishableKey(), 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
  );
}
