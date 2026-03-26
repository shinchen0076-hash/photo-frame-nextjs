import { redirect } from 'next/navigation';
import { AdminDashboard } from '@/components/admin/admin-dashboard';
import { getAdminFrames, getAdminUploads } from '@/lib/data';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="stack">
        <section className="hero">
          <h1>管理後台</h1>
          <p>請先在 `.env.local` 填入 Supabase 環境變數，完成後就能登入後台管理相框與照片。</p>
        </section>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const [frames, uploads] = await Promise.all([getAdminFrames(), getAdminUploads()]);

  return <AdminDashboard initialFrames={frames} initialUploads={uploads} adminEmail={user.email ?? ''} />;
}
