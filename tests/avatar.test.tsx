import { fireEvent, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Avatar } from '../src/components/Avatar';
import {
  DEFAULT_AVATAR_SRC,
  DEFAULT_AVATAR_WEBP_SRC,
  isDefaultAvatarSrc,
  isPixelAvatarSrc,
  resolveAvatarSrc,
} from '../src/lib/avatar';
import '../src/styles/global.css';

function jpegSize(bytes: Buffer): { width: number; height: number } {
  let offset = 2;
  while (offset < bytes.length - 8) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1] ?? 0;
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return {
        height: bytes.readUInt16BE(offset + 5),
        width: bytes.readUInt16BE(offset + 7),
      };
    }
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    offset += 2 + bytes.readUInt16BE(offset + 2);
  }
  throw new Error('JPEG size not found');
}

function webpSize(bytes: Buffer): { width: number; height: number } {
  const chunk = bytes.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8 ') {
    return {
      width: bytes.readUInt16LE(26) & 0x3fff,
      height: bytes.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === 'VP8L') {
    const bits = bytes.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }
  throw new Error(`Unsupported WebP chunk ${chunk}`);
}

describe('default pixel avatar', () => {
  it('ships a 512px WebP avatar and a smaller JPEG fallback', () => {
    const jpeg = readFileSync(resolve('public/avatar.jpg'));
    const webp = readFileSync(resolve('public/avatar.webp'));

    expect(jpeg.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))).toBe(true);
    expect(webp.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(webp.subarray(8, 12).toString('ascii')).toBe('WEBP');
    expect(jpegSize(jpeg)).toEqual({ width: 512, height: 512 });
    expect(webpSize(webp)).toEqual({ width: 512, height: 512 });
    expect(jpeg.byteLength).toBeLessThan(40 * 1024);
    expect(webp.byteLength).toBeGreaterThanOrEqual(2 * 1024);
    expect(webp.byteLength).toBeLessThanOrEqual(6 * 1024);
    expect(webp.byteLength).toBeLessThan(jpeg.byteLength);
  });

  it('falls back to /avatar.jpg when avatarUrl is empty', () => {
    expect(resolveAvatarSrc(null)).toBe(DEFAULT_AVATAR_SRC);
    expect(resolveAvatarSrc('')).toBe(DEFAULT_AVATAR_SRC);
    expect(resolveAvatarSrc('   ')).toBe(DEFAULT_AVATAR_SRC);
    expect(isPixelAvatarSrc(null)).toBe(true);
    expect(isPixelAvatarSrc('/avatar.jpg')).toBe(true);
    expect(isPixelAvatarSrc('/avatar.webp')).toBe(true);
    expect(isDefaultAvatarSrc('https://cdn.example.com/avatar.jpg')).toBe(true);
    expect(isPixelAvatarSrc('https://cdn.example.com/avatar.jpg')).toBe(true);
    expect(isPixelAvatarSrc('/uploads/custom.png')).toBe(false);
  });

  it('renders the default pixel avatar with WebP preference and crisp sizing', () => {
    const { container } = render(<Avatar src={null} size="lg" />);
    const picture = container.querySelector('picture.avatar-picture');
    const source = container.querySelector('source');
    const image = container.querySelector('img');
    expect(picture).not.toBeNull();
    expect(source).toHaveAttribute('srcset', DEFAULT_AVATAR_WEBP_SRC);
    expect(source).toHaveAttribute('type', 'image/webp');
    expect(image).not.toBeNull();
    expect(image).toHaveAttribute('src', '/avatar.jpg');
    expect(image).toHaveAttribute('width', '72');
    expect(image).toHaveAttribute('height', '72');
    expect(image).toHaveAttribute('decoding', 'async');
    expect(image).toHaveClass('avatar', 'avatar-lg', 'avatar-pixelated');
    expect(container.querySelector('.avatar-fallback')).toBeNull();
    expect(container.textContent).not.toBe('l');
  });

  it('treats /avatar.webp as the default pixel avatar', () => {
    const { container } = render(<Avatar src="/avatar.webp" size="sm" />);
    expect(container.querySelector('source')).toHaveAttribute('srcset', '/avatar.webp');
    expect(container.querySelector('img')).toHaveAttribute('src', '/avatar.jpg');
    expect(container.querySelector('img')).toHaveAttribute('width', '40');
    expect(container.querySelector('img')).toHaveClass('avatar-pixelated');
  });

  it('keeps a custom avatarUrl and only falls back after onError', () => {
    const { container, rerender } = render(<Avatar src="/uploads/custom.png" size="about" />);
    const image = container.querySelector('img');
    expect(container.querySelector('picture')).toBeNull();
    expect(image).toHaveAttribute('src', '/uploads/custom.png');
    expect(image).toHaveAttribute('width', '80');
    expect(image).toHaveAttribute('height', '80');
    expect(image).toHaveAttribute('decoding', 'async');
    expect(image).not.toHaveClass('avatar-pixelated');

    fireEvent.error(image!);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.avatar-fallback')).not.toBeNull();

    rerender(<Avatar src="/avatar.jpg" size="about" />);
    expect(container.querySelector('img')).toHaveAttribute('src', '/avatar.jpg');
    expect(container.querySelector('source')).toHaveAttribute('srcset', '/avatar.webp');
  });
});
