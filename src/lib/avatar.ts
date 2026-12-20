export const DEFAULT_AVATAR_SRC = '/avatar.jpg';

export function resolveAvatarSrc(src?: string | null): string {
  const trimmed = src?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : DEFAULT_AVATAR_SRC;
}

export function isPixelAvatarSrc(src?: string | null): boolean {
  const resolved = resolveAvatarSrc(src);
  if (resolved === DEFAULT_AVATAR_SRC) {
    return true;
  }
  try {
    const url = new URL(resolved, 'https://local.invalid');
    return url.pathname === DEFAULT_AVATAR_SRC;
  } catch {
    return resolved.endsWith(DEFAULT_AVATAR_SRC);
  }
}
