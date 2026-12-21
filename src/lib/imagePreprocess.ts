const MAX_UPLOAD_WIDTH = 1600;
const WEBP_QUALITY = 0.82;
const SKIP_MIME_TYPES = new Set(['image/gif', 'image/svg+xml']);
const RASTER_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/webp',
  'image/bmp',
  'image/x-ms-bmp',
]);

function fileExtension(name: string): string {
  const trimmed = name.trim();
  const dot = trimmed.lastIndexOf('.');
  return dot >= 0 ? trimmed.slice(dot).toLowerCase() : '';
}

function replaceExtensionWithWebp(name: string): string {
  const trimmed = name.trim() || 'image';
  const dot = trimmed.lastIndexOf('.');
  const base = dot > 0 ? trimmed.slice(0, dot) : trimmed;
  return `${base}.webp`;
}

export function shouldSkipImagePreprocess(file: File): boolean {
  const type = file.type.trim().toLowerCase();
  const extension = fileExtension(file.name);

  if (SKIP_MIME_TYPES.has(type) || extension === '.gif' || extension === '.svg') {
    return true;
  }
  if (type && !type.startsWith('image/')) {
    return true;
  }
  if (type && !RASTER_MIME_TYPES.has(type)) {
    return true;
  }
  return false;
}

export function scaledUploadSize(width: number, height: number): { width: number; height: number } {
  if (width <= MAX_UPLOAD_WIDTH) {
    return { width, height };
  }
  return {
    width: MAX_UPLOAD_WIDTH,
    height: Math.round((height * MAX_UPLOAD_WIDTH) / width),
  };
}

async function decodeRasterImage(file: File): Promise<CanvasImageSource & { width: number; height: number }> {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = 'async';
    const loaded = new Promise<HTMLImageElement>((resolve, reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('image decode failed'));
    });
    image.src = objectUrl;
    return await loaded;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function canvasToWebpBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob !== 'function') {
      resolve(null);
      return;
    }
    canvas.toBlob((blob) => resolve(blob), 'image/webp', WEBP_QUALITY);
  });
}

export async function preprocessUploadImage(file: File): Promise<File> {
  if (shouldSkipImagePreprocess(file)) {
    return file;
  }

  let bitmap: (CanvasImageSource & { width: number; height: number; close?: () => void }) | null = null;
  try {
    bitmap = await decodeRasterImage(file);
    const sourceWidth = bitmap.width;
    const sourceHeight = bitmap.height;
    if (!sourceWidth || !sourceHeight) {
      return file;
    }

    const { width, height } = scaledUploadSize(sourceWidth, sourceHeight);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      return file;
    }
    context.drawImage(bitmap, 0, 0, width, height);

    const blob = await canvasToWebpBlob(canvas);
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) {
      return file;
    }

    return new File([blob], replaceExtensionWithWebp(file.name), {
      type: 'image/webp',
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    bitmap?.close?.();
  }
}
