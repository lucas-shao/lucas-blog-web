import { useState } from 'react';

interface AvatarProps {
  src?: string | null;
  size?: 'sm' | 'lg' | 'about';
}

export function Avatar({ src, size = 'lg' }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const className = `avatar avatar-${size}`;
  if (!src || failed) {
    return (
      <span className={className} aria-hidden="true">
        l
      </span>
    );
  }
  return (
    <img
      className={className}
      src={src}
      alt=""
      onError={() => setFailed(true)}
    />
  );
}
