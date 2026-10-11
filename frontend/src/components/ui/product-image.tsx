"use client";
import Image from "next/image";
import { useState } from "react";
export function ProductImage({
  src,
  alt,
  priority = false,
  sizes = "(max-width: 767px) 50vw, 33vw",
  className = "",
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed)
    return (
      <div className={`image-fallback ${className}`} role="img" aria-label={alt}>
        OBJECTORY<span>Image unavailable</span>
      </div>
    );
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      unoptimized={src.startsWith("https://") || src.startsWith("/media/")}
      onError={() => setFailed(true)}
    />
  );
}
