import { useState, useEffect } from 'react';
import { getInitials, resolveImageUrl, cn } from '../../utils/helpers';

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  version?: number | string;
  className?: string;
}

const sizeMap = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-24 w-24 text-2xl',
};

export function Avatar({ src, name, size = 'md', version, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageUrl(src, version);

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  if (resolved && !failed) {
    return (
      <img
        src={resolved}
        alt={name || 'Profile avatar'}
        onError={() => setFailed(true)}
        loading="lazy"
        className={cn(
          'rounded-full object-cover ring-2 ring-white shadow-sm bg-brand-bg-tint',
          sizeMap[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full bg-gradient-to-br from-brand-primary to-sky-400 font-bold text-white ring-2 ring-white shadow-sm select-none',
        sizeMap[size],
        className
      )}
      aria-label={name || 'User'}
    >
      {getInitials(name)}
    </div>
  );
}
