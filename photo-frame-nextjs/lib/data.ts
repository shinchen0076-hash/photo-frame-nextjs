import { BUCKETS, TABLES } from '@/lib/constants';
import { DEMO_FRAMES } from '@/lib/demo';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createClient as createServerClient } from '@/lib/supabase/server';
import type { FrameItem, FrameRow, UploadItem, UploadRow } from '@/lib/types';

function mapFramePreviewUrl(client: { storage: { from: (bucket: string) => { getPublicUrl: (path: string) => { data: { publicUrl: string } } } } }, imagePath: string): string {
  const { data } = client.storage.from(BUCKETS.frames).getPublicUrl(imagePath);
  return data.publicUrl;
}

export async function getPublicFrames(): Promise<FrameItem[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_FRAMES;
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from(TABLES.frames)
    .select('id, name, image_path, is_active, created_at')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error || !data || data.length === 0) {
    return [];
  }

  return (data as FrameRow[]).map((frame) => ({
    ...frame,
    previewUrl: mapFramePreviewUrl(supabase, frame.image_path),
  }));
}

export async function getAdminFrames(): Promise<FrameItem[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_FRAMES;
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from(TABLES.frames)
    .select('id, name, image_path, is_active, created_at')
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return (data as FrameRow[]).map((frame) => ({
    ...frame,
    previewUrl: mapFramePreviewUrl(supabase, frame.image_path),
  }));
}

export async function getAdminUploads(limit = 60): Promise<UploadItem[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from(TABLES.uploads)
    .select('id, frame_id, frame_name, original_file_name, original_path, composed_path, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error || !data) {
    return [];
  }

  const uploads = data as UploadRow[];

  const enriched = await Promise.all(
    uploads.map(async (item) => {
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

  return enriched;
}
