export function buildSafeName(value: string): string {
  return String(value || 'file')
    .trim()
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9\u4e00-\u9fff-_]+/gi, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'file';
}

export function getFileExtension(fileName: string, fallback = 'png'): string {
  const match = fileName.match(/\.([^.]+)$/);
  return match?.[1]?.toLowerCase() || fallback;
}

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function randomId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
