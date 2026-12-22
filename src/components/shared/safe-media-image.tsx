"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

type SafeMediaImageProps = {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fallback: ReactNode;
};

export function SafeMediaImage({
  src,
  alt,
  className = "object-contain",
  sizes = "100vw",
  priority = false,
  fallback,
}: SafeMediaImageProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const source = src?.trim();

  if (!source || !/^https?:\/\//i.test(source) || failedSource === source) {
    return <>{fallback}</>;
  }

  return (
    <Image
      src={source}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      sizes={sizes}
      className={className}
      onError={() => setFailedSource(source)}
    />
  );
}
