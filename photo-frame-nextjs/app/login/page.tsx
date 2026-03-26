import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { LoginForm } from '@/components/auth/login-form';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="stack">
        <section className="hero">
          <h1>登入後台</h1>
          <p>請先在 `.env.local` 完成 Supabase 設定，之後才能使用管理員帳號登入。</p>
        </section>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect('/admin');
  }

  return <LoginForm />;
}
