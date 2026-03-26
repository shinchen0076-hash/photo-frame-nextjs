# 拍貼機相框產生器

這是一個用 Next.js 16 製作的拍貼機網站，使用者可以上傳照片、套用相框、下載合成圖，並把成品保存到 Supabase。

## 已完成的 Supabase 整合

- Supabase Auth：後台登入
- Supabase Database：儲存相框與上傳紀錄
- Supabase Storage：儲存相框圖、原圖與合成圖
- `proxy.ts`：保護 `/admin` 與 `/login` 路由
- 未設定 Supabase 時，首頁會退回示範相框資料

## 專案結構

```text
app/
  api/upload/route.ts
  admin/page.tsx
  login/page.tsx
  page.tsx
components/
  admin/admin-dashboard.tsx
  auth/login-form.tsx
  public/photo-booth.tsx
lib/
  data.ts
  image.ts
  supabase/
    admin.ts
    browser.ts
    env.ts
    proxy.ts
    server.ts
proxy.ts
sql/setup.sql
```

## 如何配置到 Supabase

### 1. 建立 Supabase 專案

在 Supabase 後台建立一個新專案。

### 2. 填入環境變數

把 [`.env.local`](/C:/Users/user/OneDrive%20-%20Foy365/%E6%A1%8C%E9%9D%A2/photo-frame-nextjs/photo-frame-nextjs/.env.local) 改成你的實際值：

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

來源位置：

- `Project Settings > API > Project URL`
- `Project Settings > API > Publishable key`
- `Project Settings > API > service_role key`

### 3. 建立資料表與 Storage bucket

到 Supabase 的 SQL Editor 執行 [`sql/setup.sql`](/C:/Users/user/OneDrive%20-%20Foy365/%E6%A1%8C%E9%9D%A2/photo-frame-nextjs/photo-frame-nextjs/sql/setup.sql)。

這會建立：

- `frames` 資料表
- `uploads` 資料表
- `frames`、`uploads-original`、`uploads-composed` 三個 bucket
- 對應的 RLS policy

### 4. 建立管理員帳號

到 Supabase 後台的 `Authentication > Users`，新增一組 Email / Password 使用者，之後用它登入 `/login`。

### 5. 啟動專案

```bash
npm run dev
```

## 使用流程

### 前台

1. 上傳一張照片
2. 選擇相框
3. 系統在瀏覽器端合成圖片
4. 下載輸出 JPG
5. 若已設定 Supabase，同步把原圖與成品上傳到雲端

### 後台

1. 到 `/login` 登入
2. 到 `/admin` 上傳 PNG 相框
3. 查看最近的使用者照片紀錄

## 注意事項

- 相框圖建議使用 `2160 x 2880` 的透明 PNG
- `SUPABASE_SERVICE_ROLE_KEY` 只能放在伺服器端，不可暴露到前端
- `frames` bucket 是公開讀取，前台才能顯示相框
- `uploads-original` 與 `uploads-composed` 保持私有，後台用 signed URL 檢視
