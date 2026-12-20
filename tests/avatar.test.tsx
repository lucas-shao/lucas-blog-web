import { fireEvent, render } from '@testing-library/react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Avatar } from '../src/components/Avatar';
import { DEFAULT_AVATAR_SRC, isPixelAvatarSrc, resolveAvatarSrc } from '../src/lib/avatar';
import '../src/styles/global.css';

const EXPECTED_AVATAR_SHA256 =
  '54ec8c2024055f1a0f86297871eca86daf461ba356052ccd23b5c39f19c291d7';

describe('default pixel avatar', () => {
  it('keeps the uploaded original bytes at public/avatar.jpg', () => {
    const bytes = readFileSync(resolve('public/avatar.jpg'));
    const digest = createHash('sha256').update(bytes).digest('hex');
    expect(digest).toBe(EXPECTED_AVATAR_SHA256);
    expect(bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))).toBe(true);
  });

  it('falls back to /avatar.jpg when avatarUrl is empty', () => {
    expect(resolveAvatarSrc(null)).toBe(DEFAULT_AVATAR_SRC);
    expect(resolveAvatarSrc('')).toBe(DEFAULT_AVATAR_SRC);
    expect(resolveAvatarSrc('   ')).toBe(DEFAULT_AVATAR_SRC);
    expect(isPixelAvatarSrc(null)).toBe(true);
    expect(isPixelAvatarSrc('/avatar.jpg')).toBe(true);
    expect(isPixelAvatarSrc('https://cdn.example.com/avatar.jpg')).toBe(true);
    expect(isPixelAvatarSrc('/uploads/custom.png')).toBe(false);
  });

  it('renders the default pixel avatar with a crisp hairline treatment', () => {
    const { container } = render(<Avatar src={null} size="lg" />);
    const image = container.querySelector('img');
    expect(image).not.toBeNull();
    expect(image).toHaveAttribute('src', '/avatar.jpg');
    expect(image).toHaveClass('avatar', 'avatar-lg', 'avatar-pixelated');
    expect(container.querySelector('.avatar-fallback')).toBeNull();
    expect(container.textContent).not.toBe('l');
  });

  it('keeps a custom avatarUrl and only falls back after onError', () => {
    const { container, rerender } = render(<Avatar src="/uploads/custom.png" size="about" />);
    const image = container.querySelector('img');
    expect(image).toHaveAttribute('src', '/uploads/custom.png');
    expect(image).not.toHaveClass('avatar-pixelated');

    fireEvent.error(image!);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.avatar-fallback')).not.toBeNull();

    rerender(<Avatar src="/avatar.jpg" size="about" />);
    expect(container.querySelector('img')).toHaveAttribute('src', '/avatar.jpg');
  });
});
