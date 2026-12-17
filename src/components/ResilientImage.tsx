import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackVariant?: 'logo' | 'photo' | 'avatar';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Winged',
  fallbackVariant = 'photo',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    if (fallbackVariant === 'logo') {
      return (
        <span
          className={`inline-flex items-center font-display text-title-lg font-semibold tracking-tight text-light-primary whitespace-nowrap ${className}`}
          role="img"
          aria-label={alt}
        >
          Winged
        </span>
      );
    }

    if (fallbackVariant === 'avatar') {
      return (
        <div
          className={`flex items-center justify-center bg-blush-pastel text-light-primary font-display font-semibold select-none ${className}`}
          role="img"
          aria-label={alt}
        >
          {fallbackLabel.slice(0, 1)}
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-blush-pastel via-light-surface-container to-sage-pastel text-light-on-surface-variant p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-3xl text-light-primary" aria-hidden="true">
          checkroom
        </span>
        <span className="font-title text-title-md text-light-on-surface">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setHasError(true)}
    />
  );
}
