"use client";

import Image from "next/image";
import { useState } from "react";

type DoctorCardImageProps = {
  src?: string | null;
  alt: string;
  fallbackText: string;
};

export function DoctorCardImage({
  src,
  alt,
  fallbackText,
}: DoctorCardImageProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imageUrl = src?.trim();

  if (
    !imageUrl ||
    !imageUrl.startsWith("https://") ||
    failedUrl === imageUrl
  ) {
    return (
      <div
        role="img"
        aria-label={`${alt} photo unavailable`}
        className="absolute inset-0 flex items-center justify-center bg-primary/5 text-4xl font-extrabold text-primary"
      >
        {fallbackText}
      </div>
    );
  }

  return (
    <Image
      src={imageUrl}
      alt={alt}
      fill
      unoptimized
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
      className="object-contain object-center p-1 transition duration-500 group-hover:scale-[1.02]"
      onError={() => setFailedUrl(imageUrl)}
    />
  );
}
