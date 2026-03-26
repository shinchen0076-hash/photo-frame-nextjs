import { NextResponse } from 'next/server';
import { BUCKETS, MAX_COMPOSED_FILE_SIZE, MAX_ORIGINAL_FILE_SIZE, TABLES } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/supabase/env';
import { buildSafeName, getFileExtension, randomId } from '@/lib/utils';

export const runtime = 'nodejs';

function json(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, message: '尚未設定 Supabase，目前只會下載照片，不會上傳到雲端。' });
  }

  if (!isServiceRoleConfigured()) {
    return json('缺少 SUPABASE_SERVICE_ROLE_KEY，無法把照片寫入 Supabase Storage。', 500);
  }

  try {
    const formData = await request.formData();
    const original = formData.get('original');
    const composed = formData.get('composed');
    const frameId = String(formData.get('frameId') || '');
    const frameName = String(formData.get('frameName') || '未命名相框');

    if (!(original instanceof File) || !(composed instanceof File)) {
      return json('請同時提供原始照片與合成照片。', 400);
    }

    if (!original.type.startsWith('image/')) {
      return json('原始照片必須是圖片檔案。', 400);
    }

    if (!composed.type.startsWith('image/')) {
      return json('合成照片必須是圖片檔案。', 400);
    }

    if (original.size > MAX_ORIGINAL_FILE_SIZE) {
      return json('原始照片不可超過 8MB。', 400);
    }

    if (composed.size > MAX_COMPOSED_FILE_SIZE) {
      return json('合成照片不可超過 8MB。', 400);
    }

    const admin = createAdminClient();
    const datePath = new Date().toISOString().slice(0, 10);
    const originalPath = `${datePath}/${randomId()}-${buildSafeName(original.name)}.${getFileExtension(original.name, 'jpg')}`;
    const composedPath = `${datePath}/${randomId()}-${buildSafeName(composed.name)}.${getFileExtension(composed.name, 'jpg')}`;

    const originalBuffer = Buffer.from(await original.arrayBuffer());
    const composedBuffer = Buffer.from(await composed.arrayBuffer());

    const { error: originalUploadError } = await admin.storage.from(BUCKETS.uploadsOriginal).upload(originalPath, originalBuffer, {
      upsert: false,
      contentType: original.type,
    });
    if (originalUploadError) throw originalUploadError;

    const { error: composedUploadError } = await admin.storage.from(BUCKETS.uploadsComposed).upload(composedPath, composedBuffer, {
      upsert: false,
      contentType: composed.type,
    });
    if (composedUploadError) throw composedUploadError;

    const { error: insertError } = await admin.from(TABLES.uploads).insert({
      frame_id: frameId || null,
      frame_name: frameName,
      original_file_name: original.name,
      original_path: originalPath,
      composed_path: composedPath,
    });
    if (insertError) throw insertError;

    return NextResponse.json({ ok: true, message: '照片已成功儲存到 Supabase。' });
  } catch (error) {
    console.error(error);
    return json(error instanceof Error ? error.message : '照片上傳失敗，請稍後再試。', 500);
  }
}
