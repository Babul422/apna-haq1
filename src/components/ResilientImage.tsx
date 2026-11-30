import React, { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackIcon?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'AH',
  fallbackIcon,
}: ResilientImageProps) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-light-primary-container text-light-on-primary-container font-headline font-semibold select-none ${className}`}
      >
        {fallbackIcon ? (
          <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
            {fallbackIcon}
          </span>
        ) : (
          <span className="text-[13px]">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
