import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { APP_NAME } from '@/lib/constants';

export const metadata: Metadata = {
  title: APP_NAME,
  description: '手機相簿照片套用活動邊框，儲存後自動上傳到後台。',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>
        <div className="app-shell">
          <header className="topbar">
            <div className="topbar-inner">
              <div className="brand">{APP_NAME}</div>
              <nav className="nav-links" aria-label="主要導覽">
                <Link className="nav-link" href="/">
                  前台使用頁
                </Link>
                <Link className="nav-link" href="/admin">
                  管理後台
                </Link>
                <Link className="nav-link" href="/login">
                  管理員登入
                </Link>
              </nav>
            </div>
          </header>
          <main className="page-container">{children}</main>
        </div>
      </body>
    </html>
  );
}
