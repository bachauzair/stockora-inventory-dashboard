'use client';

import React, { useState, useEffect } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt?: string;
  className?: string;
  iconClassName?: string;
}

export function ProductImage({
  src,
  alt = 'Product',
  className = 'w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0',
  iconClassName = 'w-5 h-5 text-slate-400',
  ...props
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200 text-slate-400 select-none ${className}`}
        title={alt}
      >
        <Package className={iconClassName} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
      loading="lazy"
      {...props}
    />
  );
}

