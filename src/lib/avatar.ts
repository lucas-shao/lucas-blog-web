export const DEFAULT_AVATAR_SRC = '/avatar.jpg';
export const DEFAULT_AVATAR_WEBP_SRC = '/avatar.webp';

const DEFAULT_AVATAR_PATHS = new Set([DEFAULT_AVATAR_SRC, DEFAULT_AVATAR_WEBP_SRC]);

function avatarPathname(src: string): string {
  try {
    return new URL(src, 'https://local.invalid').pathname;
  } catch {
    return src;
  }
}

export function resolveAvatarSrc(src?: string | null): string {
  const trimmed = src?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : DEFAULT_AVATAR_SRC;
}

export function isDefaultAvatarSrc(src?: string | null): boolean {
  const resolved = resolveAvatarSrc(src);
  if (DEFAULT_AVATAR_PATHS.has(resolved)) {
    return true;
  }
  return DEFAULT_AVATAR_PATHS.has(avatarPathname(resolved));
}

export function isPixelAvatarSrc(src?: string | null): boolean {
  return isDefaultAvatarSrc(src);
}
