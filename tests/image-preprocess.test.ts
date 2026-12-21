import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  preprocessUploadImage,
  scaledUploadSize,
  shouldSkipImagePreprocess,
} from '../src/lib/imagePreprocess';

function makeFile(name: string, type: string, size: number): File {
  return new File([new Uint8Array(size)], name, { type });
}

function mockCanvasPipeline(options: {
  width: number;
  height: number;
  blob: Blob | null;
  capture?: { width?: number; height?: number };
}) {
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(async () => ({
      width: options.width,
      height: options.height,
      close: vi.fn(),
    })),
  );

  const context = { drawImage: vi.fn() };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function mockToBlob(
    this: HTMLCanvasElement,
    callback: BlobCallback,
  ) {
    if (options.capture) {
      options.capture.width = this.width;
      options.capture.height = this.height;
    }
    callback(options.blob);
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('upload image preprocess', () => {
  it('scales images wider than 1600px and emits a .webp file', async () => {
    const original = makeFile('cover.JPG', 'image/jpeg', 80_000);
    const capture: { width?: number; height?: number } = {};
    mockCanvasPipeline({
      width: 3200,
      height: 1800,
      blob: new Blob([new Uint8Array(12_000)], { type: 'image/webp' }),
      capture,
    });

    const result = await preprocessUploadImage(original);

    expect(scaledUploadSize(3200, 1800)).toEqual({ width: 1600, height: 900 });
    expect(capture).toEqual({ width: 1600, height: 900 });
    expect(result).not.toBe(original);
    expect(result.type).toBe('image/webp');
    expect(result.name).toBe('cover.webp');
    expect(result.size).toBe(12_000);
  });

  it('keeps the original file when the WebP output is larger', async () => {
    const original = makeFile('photo.png', 'image/png', 4_000);
    mockCanvasPipeline({
      width: 800,
      height: 600,
      blob: new Blob([new Uint8Array(8_000)], { type: 'image/webp' }),
    });

    await expect(preprocessUploadImage(original)).resolves.toBe(original);
  });

  it('skips GIF and SVG without decoding', async () => {
    const decode = vi.fn();
    vi.stubGlobal('createImageBitmap', decode);

    const gif = makeFile('anim.gif', 'image/gif', 2_000);
    const svg = makeFile('icon.svg', 'image/svg+xml', 800);

    expect(shouldSkipImagePreprocess(gif)).toBe(true);
    expect(shouldSkipImagePreprocess(svg)).toBe(true);
    await expect(preprocessUploadImage(gif)).resolves.toBe(gif);
    await expect(preprocessUploadImage(svg)).resolves.toBe(svg);
    expect(decode).not.toHaveBeenCalled();
  });

  it('falls back to the original file when the browser cannot encode WebP', async () => {
    const original = makeFile('shot.webp', 'image/webp', 6_000);
    mockCanvasPipeline({
      width: 1200,
      height: 800,
      blob: new Blob([new Uint8Array(1_000)], { type: 'image/png' }),
    });
    await expect(preprocessUploadImage(original)).resolves.toBe(original);

    mockCanvasPipeline({
      width: 1200,
      height: 800,
      blob: null,
    });
    await expect(preprocessUploadImage(original)).resolves.toBe(original);
  });

  it('falls back to the original file when decoding fails', async () => {
    const original = makeFile('broken.jpg', 'image/jpeg', 3_000);
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => {
        throw new Error('decode failed');
      }),
    );

    await expect(preprocessUploadImage(original)).resolves.toBe(original);
  });
});
