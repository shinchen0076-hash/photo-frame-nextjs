export const APP_NAME = '拍貼機相框產生器';

export const OUTPUT_WIDTH = 2160;
export const OUTPUT_HEIGHT = 2880;
export const PREVIEW_WIDTH = 540;
export const PREVIEW_HEIGHT = 720;

export const TABLES = {
  frames: 'frames',
  uploads: 'uploads',
} as const;

export const BUCKETS = {
  frames: 'frames',
  uploadsOriginal: 'uploads-original',
  uploadsComposed: 'uploads-composed',
} as const;

export const MAX_ORIGINAL_FILE_SIZE = 8 * 1024 * 1024;
export const MAX_FRAME_FILE_SIZE = 5 * 1024 * 1024;
export const MAX_COMPOSED_FILE_SIZE = 8 * 1024 * 1024;
