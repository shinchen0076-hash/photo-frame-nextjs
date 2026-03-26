'use client';

import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { BUCKETS, MAX_FRAME_FILE_SIZE, TABLES } from '@/lib/constants';
import { createClient } from '@/lib/supabase/browser';
import type { FrameItem, FrameRow, UploadItem, UploadRow } from '@/lib/types';
import { buildSafeName, formatDateTime, getFileExtension, randomId } from '@/lib/utils';

export function AdminDashboard({
  initialFrames,
  initialUploads,
  adminEmail,
}: {
  initialFrames: FrameItem[];
  initialUploads: UploadItem[];
  adminEmail: string;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const supabase = useMemo(() => createClient(), []);
  const [frames, setFrames] = useState(initialFrames);
  const [uploads, setUploads] = useState(initialUploads);
  const [newFrameName, setNewFrameName] = useState('');
  const [isUploadingFrame, setIsUploadingFrame] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [message, setMessage] = useState('');

  async function refreshAll() {
    setIsRefreshing(true);
    setMessage('');

    try {
      const { data: frameRows, error: frameError } = await supabase
        .from(TABLES.frames)
        .select('id, name, image_path, is_active, created_at')
        .order('created_at', { ascending: false });

      if (frameError) throw frameError;

      const mappedFrames = ((frameRows ?? []) as FrameRow[]).map((frame) => ({
        ...frame,
        previewUrl: supabase.storage.from(BUCKETS.frames).getPublicUrl(frame.image_path).data.publicUrl,
      }));
      setFrames(mappedFrames);

      const { data: uploadRows, error: uploadError } = await supabase
        .from(TABLES.uploads)
        .select('id, frame_id, frame_name, original_file_name, original_path, composed_path, created_at')
        .order('created_at', { ascending: false })
        .limit(60);

      if (uploadError) throw uploadError;

      const mappedUploads = await Promise.all(
        ((uploadRows ?? []) as UploadRow[]).map(async (item) => {
          const [originalSigned, composedSigned] = await Promise.all([
            supabase.storage.from(BUCKETS.uploadsOriginal).createSignedUrl(item.original_path, 60 * 60),
            supabase.storage.from(BUCKETS.uploadsComposed).createSignedUrl(item.composed_path, 60 * 60),
          ]);

          return {
            ...item,
            originalUrl: originalSigned.data?.signedUrl,
            composedUrl: composedSigned.data?.signedUrl,
          } satisfies UploadItem;
        }),
      );

      setUploads(mappedUploads);
      setMessage('資料已重新整理。');
      router.refresh();
    } catch (error) {
      console.error(error);
      setMessage(error instanceof Error ? error.message : '重新整理失敗。');
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleAddFrame(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploadingFrame(true);
    setMessage('');

    try {
      if (file.type !== 'image/png') {
        throw new Error('邊框檔案必須是 PNG。');
      }

      if (file.size > MAX_FRAME_FILE_SIZE) {
        throw new Error('邊框檔案不可超過 5MB。');
      }

      const frameName = newFrameName.trim() || file.name.replace(/\.[^.]+$/, '');
      const filePath = `${new Date().toISOString().slice(0, 10)}/${randomId()}-${buildSafeName(frameName)}.${getFileExtension(file.name, 'png')}`;

      const { error: uploadError } = await supabase.storage.from(BUCKETS.frames).upload(filePath, file, {
        upsert: false,
        contentType: 'image/png',
      });
      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase.from(TABLES.frames).insert({
        name: frameName,
        image_path: filePath,
        is_active: true,
      });
      if (insertError) throw insertError;

      setNewFrameName('');
      setMessage('邊框已成功上傳。');
      await refreshAll();
    } catch (error) {
      console.error(error);
      setMessage(error instanceof Error ? error.message : '邊框上傳失敗。');
    } finally {
      event.target.value = '';
      setIsUploadingFrame(false);
    }
  }

  async function handleDeleteFrame(frame: FrameItem) {
    const confirmed = window.confirm(`確定要刪除邊框「${frame.name}」嗎？`);
    if (!confirmed) return;

    setMessage('');

    try {
      const { error: deleteDbError } = await supabase.from(TABLES.frames).delete().eq('id', frame.id);
      if (deleteDbError) throw deleteDbError;

      const { error: deleteFileError } = await supabase.storage.from(BUCKETS.frames).remove([frame.image_path]);
      if (deleteFileError) {
        console.warn(deleteFileError);
      }

      setFrames((current: FrameItem[]) => current.filter((item: FrameItem) => item.id !== frame.id));
      setMessage('邊框已刪除。');
      router.refresh();
    } catch (error) {
      console.error(error);
      setMessage(error instanceof Error ? error.message : '刪除邊框失敗。');
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="stack">
      <section className="hero">
        <div className="page-title-row">
          <div>
            <h1>管理後台</h1>
            <p>你可以在這裡上傳新的相框、查看最近的使用紀錄，並管理 Supabase 中保存的照片資料。登入帳號：{adminEmail}</p>
          </div>
          <div className="stats-grid" style={{ minWidth: 280 }}>
            <div className="stat-card">
              <span className="muted small">相框數量</span>
              <strong>{frames.length}</strong>
              <span className="small muted">目前可供前台使用</span>
            </div>
            <div className="stat-card">
              <span className="muted small">上傳紀錄</span>
              <strong>{uploads.length}</strong>
              <span className="small muted">顯示最近 60 筆</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-admin">
        <div className="card stack">
          <div>
            <h2 className="card-title">相框管理</h2>
            <p className="card-subtitle">上傳 3:4 比例的透明 PNG 相框，建議尺寸為 2160 x 2880。</p>
          </div>

          <div className="stack upload-panel">
            <div>
              <label className="label" htmlFor="frameName">
                相框名稱
              </label>
              <input
                id="frameName"
                className="input"
                type="text"
                value={newFrameName}
                onChange={(event) => setNewFrameName(event.target.value)}
                placeholder="例如：春日花框、生日限定"
              />
            </div>

            <div className="actions">
              <button className="button" type="button" disabled={isUploadingFrame} onClick={() => fileInputRef.current?.click()}>
                {isUploadingFrame ? '上傳中…' : '上傳 PNG 邊框'}
              </button>
              <button className="button-secondary" type="button" disabled={isRefreshing} onClick={() => void refreshAll()}>
                {isRefreshing ? '整理中…' : '重新整理資料'}
              </button>
              <button className="button-secondary" type="button" onClick={handleSignOut}>
                登出
              </button>
            </div>
            <input ref={fileInputRef} type="file" accept="image/png" hidden onChange={handleAddFrame} />
          </div>

          {message ? <div className="notice success">{message}</div> : null}

          {frames.length === 0 ? (
            <div className="empty-state">目前還沒有任何相框，先上傳第一張透明 PNG 邊框吧。</div>
          ) : (
            <div className="frame-grid">
              {frames.map((frame) => (
                <div key={frame.id} className="frame-card">
                  <div className="frame-preview">
                    <img src={frame.previewUrl} alt={frame.name} />
                  </div>
                  <div className="frame-card-body stack" style={{ gap: 10 }}>
                    <div>
                      <strong>{frame.name}</strong>
                      <div className="small muted spacer-top">建立時間：{formatDateTime(frame.created_at)}</div>
                    </div>
                    <div className="actions">
                      <button className="button-danger" type="button" onClick={() => void handleDeleteFrame(frame)}>
                        刪除邊框
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card stack">
          <div>
            <h2 className="card-title">照片紀錄</h2>
            <p className="card-subtitle">這裡會顯示最近保存到 Supabase 的使用者合成照片與原始照片。</p>
          </div>

          {uploads.length === 0 ? (
            <div className="empty-state">目前還沒有任何照片紀錄。</div>
          ) : (
            <div className="upload-grid">
              {uploads.map((item) => (
                <div key={item.id} className="upload-card">
                  <div className="upload-preview">
                    {item.composedUrl ? <img src={item.composedUrl} alt={item.frame_name} /> : null}
                  </div>
                  <div className="upload-card-body stack" style={{ gap: 10 }}>
                    <div>
                      <strong>{item.frame_name}</strong>
                      <div className="small muted spacer-top">上傳時間：{formatDateTime(item.created_at)}</div>
                      <div className="small muted">原始檔名：{item.original_file_name || '未提供'}</div>
                    </div>
                    <div className="actions">
                      {item.composedUrl ? (
                        <a className="link-button" href={item.composedUrl} target="_blank" rel="noreferrer">
                          查看成品
                        </a>
                      ) : null}
                      {item.originalUrl ? (
                        <a className="link-button" href={item.originalUrl} target="_blank" rel="noreferrer">
                          查看原圖
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
