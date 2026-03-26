'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push('/admin');
      router.refresh();
    } catch (error) {
      console.error(error);
      setMessage(error instanceof Error ? error.message : '登入失敗，請檢查帳號密碼。');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="grid" style={{ justifyContent: 'center' }}>
      <div className="card" style={{ width: 'min(100%, 520px)' }}>
        <div className="stack">
          <div>
            <h1 className="card-title">登入後台</h1>
            <p className="card-subtitle">使用 Supabase Auth 建立的管理員帳號登入，管理相框與查看上傳紀錄。</p>
          </div>

          <form className="stack" onSubmit={handleSubmit}>
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                className="input"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@example.com"
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="password">
                密碼
              </label>
              <input
                id="password"
                className="input"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="請輸入密碼"
                required
              />
            </div>

            <button className="button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? '登入中...' : '登入後台'}
            </button>
          </form>

          {message ? <div className="notice warning">{message}</div> : null}
        </div>
      </div>
    </section>
  );
}
