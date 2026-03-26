export function buildSafeName(value: string): string {
  const normalized = String(value || 'file')
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return normalized || 'file';
}

export function getFileExtension(fileName: string, fallback = 'png'): string {
  const match = fileName.match(/\.([^.]+)$/);
  const extension = match?.[1]?.toLowerCase() || fallback;
  return extension.replace(/[^a-z0-9]+/g, '') || fallback;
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
