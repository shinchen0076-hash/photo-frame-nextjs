export type FrameRow = {
  id: string;
  name: string;
  image_path: string;
  is_active: boolean;
  created_at: string;
};

export type FrameItem = FrameRow & {
  previewUrl: string;
};

export type UploadRow = {
  id: string;
  frame_id: string | null;
  frame_name: string;
  original_file_name: string | null;
  original_path: string;
  composed_path: string;
  created_at: string;
};

export type UploadItem = UploadRow & {
  originalUrl?: string;
  composedUrl?: string;
};
