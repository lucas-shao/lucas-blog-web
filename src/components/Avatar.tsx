import { useEffect, useState } from 'react';
import {
  DEFAULT_AVATAR_SRC,
  DEFAULT_AVATAR_WEBP_SRC,
  isDefaultAvatarSrc,
  isPixelAvatarSrc,
  resolveAvatarSrc,
} from '../lib/avatar';

interface AvatarProps {
  src?: string | null;
  size?: 'sm' | 'lg' | 'about';
}

const AVATAR_PIXEL_SIZE = {
  sm: 40,
  lg: 72,
  about: 80,
} as const;

export function Avatar({ src, size = 'lg' }: AvatarProps) {
  const resolvedSrc = resolveAvatarSrc(src);
  const useDefaultAvatar = isDefaultAvatarSrc(src);
  const [failed, setFailed] = useState(false);
  const pixelSize = AVATAR_PIXEL_SIZE[size];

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

  const image = (
    <img
      className={className}
      src={useDefaultAvatar ? DEFAULT_AVATAR_SRC : resolvedSrc}
      alt=""
      width={pixelSize}
      height={pixelSize}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );

  if (!useDefaultAvatar) {
    return image;
  }

  return (
    <picture className="avatar-picture">
      <source srcSet={DEFAULT_AVATAR_WEBP_SRC} type="image/webp" />
      {image}
    </picture>
  );
}
