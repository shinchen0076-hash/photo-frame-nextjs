import type { FrameItem } from '@/lib/types';

export const DEMO_FRAMES: FrameItem[] = [
  {
    id: 'demo-frame-1',
    name: '示意邊框 A',
    image_path: 'demo/frame-a.svg',
    is_active: true,
    created_at: new Date().toISOString(),
    previewUrl: '/demo/frame-a.svg',
  },
  {
    id: 'demo-frame-2',
    name: '示意邊框 B',
    image_path: 'demo/frame-b.svg',
    is_active: true,
    created_at: new Date().toISOString(),
    previewUrl: '/demo/frame-b.svg',
  },
];
