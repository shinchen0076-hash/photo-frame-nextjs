import { OUTPUT_HEIGHT, OUTPUT_WIDTH } from '@/lib/constants';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function composeFramedImage(userPhotoUrl: string, frameUrl: string): Promise<string> {
  const [userImage, frameImage] = await Promise.all([loadImage(userPhotoUrl), loadImage(frameUrl)]);

  const canvas = document.createElement('canvas');
  canvas.width = OUTPUT_WIDTH;
  canvas.height = OUTPUT_HEIGHT;

  const context = canvas.getContext('2d', { alpha: true });
  if (!context) {
    throw new Error('無法建立 Canvas 繪圖內容。');
  }

  context.clearRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';

  const photoRatio = userImage.width / userImage.height;
  const outputRatio = OUTPUT_WIDTH / OUTPUT_HEIGHT;

  let drawWidth = 0;
  let drawHeight = 0;
  let dx = 0;
  let dy = 0;

  if (photoRatio > outputRatio) {
    drawHeight = OUTPUT_HEIGHT;
    drawWidth = drawHeight * photoRatio;
    dx = (OUTPUT_WIDTH - drawWidth) / 2;
  } else {
    drawWidth = OUTPUT_WIDTH;
    drawHeight = drawWidth / photoRatio;
    dy = (OUTPUT_HEIGHT - drawHeight) / 2;
  }

  context.drawImage(userImage, dx, dy, drawWidth, drawHeight);
  context.drawImage(frameImage, 0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);

  return canvas.toDataURL('image/jpeg', 0.95);
}

export function downloadDataUrl(dataUrl: string, fileName: string): void {
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = fileName;
  anchor.click();
}

export function dataUrlToFile(dataUrl: string, fileName: string): File {
  const [header, body] = dataUrl.split(',');
  const mime = header.match(/:(.*?);/)?.[1] ?? 'image/jpeg';
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return new File([bytes], fileName, { type: mime });
}
