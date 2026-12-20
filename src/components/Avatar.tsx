import { useEffect, useState } from 'react';
import { isPixelAvatarSrc, resolveAvatarSrc } from '../lib/avatar';

interface AvatarProps {
  src?: string | null;
  size?: 'sm' | 'lg' | 'about';
}

export function Avatar({ src, size = 'lg' }: AvatarProps) {
  const resolvedSrc = resolveAvatarSrc(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  const className = [
    'avatar',
    `avatar-${size}`,
    isPixelAvatarSrc(resolvedSrc) ? 'avatar-pixelated' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (failed) {
    return (
      <span className={`${className} avatar-fallback`} aria-hidden="true">
        卢
      </span>
    );
  }

  return (
    <img
      className={className}
      src={resolvedSrc}
      alt=""
      onError={() => setFailed(true)}
    />
  );
}
