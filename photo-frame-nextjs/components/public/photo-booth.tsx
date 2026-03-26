'use client';

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { composeFramedImage, dataUrlToFile, downloadDataUrl } from '@/lib/image';
import { PREVIEW_HEIGHT, PREVIEW_WIDTH } from '@/lib/constants';
import type { FrameItem } from '@/lib/types';

function drawPreview(canvas: HTMLCanvasElement, dataUrl: string) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const image = new window.Image();
  image.onload = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  };
  image.src = dataUrl;
}

export function PhotoBooth({
  initialFrames,
  cloudReady,
}: {
  initialFrames: FrameItem[];
  cloudReady: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState('');
  const [selectedFrameId, setSelectedFrameId] = useState(initialFrames[0]?.id ?? '');
  const [composedDataUrl, setComposedDataUrl] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const selectedFrame = useMemo(
    () => initialFrames.find((frame) => frame.id === selectedFrameId) ?? initialFrames[0],
    [initialFrames, selectedFrameId],
  );

  useEffect(() => {
    if (!selectedFrameId && initialFrames[0]) {
      setSelectedFrameId(initialFrames[0].id);
    }
  }, [initialFrames, selectedFrameId]);

  useEffect(() => {
    return () => {
      if (selectedPhotoUrl) {
        URL.revokeObjectURL(selectedPhotoUrl);
      }
    };
  }, [selectedPhotoUrl]);

  useEffect(() => {
    if (!selectedPhotoUrl || !selectedFrame?.previewUrl) return;

    let cancelled = false;

    async function run() {
      setIsComposing(true);
      setStatusMessage('');
      try {
        const result = await composeFramedImage(selectedPhotoUrl, selectedFrame.previewUrl);
        if (!cancelled) {
          setComposedDataUrl(result);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setComposedDataUrl('');
          setStatusMessage('合成照片失敗，請重新選擇照片後再試一次。');
        }
      } finally {
        if (!cancelled) {
          setIsComposing(false);
        }
      }
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [selectedPhotoUrl, selectedFrame]);

  useEffect(() => {
    if (!previewCanvasRef.current || !composedDataUrl) return;
    drawPreview(previewCanvasRef.current, composedDataUrl);
  }, [composedDataUrl]);

  function handleChooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (selectedPhotoUrl) {
      URL.revokeObjectURL(selectedPhotoUrl);
    }

    setSelectedFile(file);
    setSelectedPhotoUrl(URL.createObjectURL(file));
    setStatusMessage('');
  }

  async function handleSave() {
    if (!selectedFile || !selectedFrame || !composedDataUrl) return;

    setIsSaving(true);
    setStatusMessage('');

    try {
      const fileName = `framed-photo-${Date.now()}.jpg`;
      downloadDataUrl(composedDataUrl, fileName);

      const composedFile = dataUrlToFile(composedDataUrl, fileName);
      const formData = new FormData();
      formData.append('original', selectedFile);
      formData.append('composed', composedFile);
      formData.append('frameId', selectedFrame.id);
      formData.append('frameName', selectedFrame.name);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(result.message || '照片上傳失敗。');
      }

      setStatusMessage(
        cloudReady
          ? '照片已儲存到手機，並已自動上傳到後台。'
          : '照片已儲存到手機；目前尚未設定 Supabase，因此不會同步到雲端。',
      );
    } catch (error) {
      console.error(error);
      setStatusMessage(error instanceof Error ? error.message : '照片已開始儲存，但自動上傳失敗。');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="grid grid-two">
      <div className="card stack">
        <div>
          <h2 className="card-title">開始製作</h2>
          <p className="card-subtitle">先上傳一張照片，再挑選喜歡的相框。系統會在瀏覽器中完成合成，最後可下載成品並同步保存到後台。</p>
        </div>

        <div className="upload-panel stack">
          <div className="actions">
            <button className="button" type="button" onClick={() => fileInputRef.current?.click()}>
              選擇照片
            </button>
            <span className="helper">支援一般圖片格式，建議使用直式照片以獲得更好的 3:4 裁切效果。</span>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleChooseFile} />
        </div>

        <div className="stack">
          <div className="meta-row">
            <strong>選擇相框</strong>
            <span className="badge">{cloudReady ? '雲端邊框' : '示範邊框'}</span>
          </div>

          {initialFrames.length === 0 ? (
            <div className="empty-state">目前沒有可用相框，請先到管理後台上傳 PNG 相框。</div>
          ) : (
            <div className="frame-grid">
              {initialFrames.map((frame) => (
                <button
                  key={frame.id}
                  type="button"
                  className={`frame-card ${selectedFrame?.id === frame.id ? 'active' : ''}`}
                  onClick={() => setSelectedFrameId(frame.id)}
                >
                  <div className="frame-preview">
                    <img src={frame.previewUrl} alt={frame.name} />
                  </div>
                  <div className="frame-card-body">
                    <strong>{frame.name}</strong>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="actions">
          <button
            className="button"
            type="button"
            disabled={!selectedFile || !selectedFrame || !composedDataUrl || isComposing || isSaving}
            onClick={handleSave}
          >
            {isSaving ? '儲存與上傳中…' : '儲存照片'}
          </button>
          <span className="helper">按下後會先下載成品；若已設定 Supabase，也會同步保存到管理後台。</span>
        </div>

        {statusMessage ? <div className="notice success">{statusMessage}</div> : null}
      </div>

      <div className="card stack">
        <div>
          <h2 className="card-title">預覽成品</h2>
          <p className="card-subtitle">預覽區會依照最終輸出比例顯示合成結果，方便確認相框位置與照片裁切。</p>
        </div>

        <div className="preview-phone">
          {selectedPhotoUrl ? (
            <canvas ref={previewCanvasRef} width={PREVIEW_WIDTH} height={PREVIEW_HEIGHT} />
          ) : (
            <div className="placeholder">
              請先選擇一張照片。
              <br />
              右側會即時顯示合成預覽。
            </div>
          )}
        </div>

        {isComposing ? <div className="notice warning">正在產生高解析成品，請稍候…</div> : null}
      </div>
    </section>
  );
}
