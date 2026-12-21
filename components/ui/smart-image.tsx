"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  label?: string;
  priority?: boolean;
}

export function SmartImage({
  src,
  alt,
  className,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw",
  label,
  priority = false,
}: SmartImageProps) {
  const [error, setError] = useState(false);

  if (error || !src) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-soft-gray text-brand-gray",
          className
        )}
        aria-label={alt}
      >
        <span className="px-2 text-center text-xs font-bold leading-tight">
          {label || alt}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={400}
      height={400}
      sizes={sizes}
      className={cn("object-contain", className)}
      onError={() => setError(true)}
      priority={priority}
    />
  );
}
