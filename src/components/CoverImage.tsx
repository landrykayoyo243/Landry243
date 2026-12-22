"use client";

import { useState } from "react";
import { DEFAULT_COVER_IMAGE } from "@/lib/covers";

type AspectRatio = "16/9" | "16/10" | "4/3" | "21/9";

const ratioClasses: Record<AspectRatio, string> = {
  "16/9": "aspect-video",
  "16/10": "aspect-[16/10]",
  "4/3": "aspect-[4/3]",
  "21/9": "aspect-[21/9]",
};

interface CoverImageProps {
  src: string;
  alt: string;
  ratio?: AspectRatio;
  priority?: boolean;
  zoomOnHover?: boolean;
  className?: string;
}

export function CoverImage({
  src,
  alt,
  ratio = "16/10",
  priority = false,
  zoomOnHover = true,
  className = "",
}: CoverImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || DEFAULT_COVER_IMAGE);

  return (
    <div
      className={`relative overflow-hidden bg-[var(--color-bg-subtle)] ${ratioClasses[ratio]} ${className}`.trim()}
    >
      <img
        src={currentSrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onError={() => {
          if (currentSrc !== DEFAULT_COVER_IMAGE) {
            setCurrentSrc(DEFAULT_COVER_IMAGE);
          }
        }}
        className={`h-full w-full object-cover object-center ${
          zoomOnHover
            ? "transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            : ""
        }`.trim()}
      />
    </div>
  );
}
