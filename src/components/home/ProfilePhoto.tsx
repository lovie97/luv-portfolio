"use client";

import { useState } from "react";
import { withBasePath } from "@/lib/paths";
import { cn } from "@/lib/utils";

const SIZES = "(max-width: 1024px) 90vw, 36vw";

/**
 * The portrait as a plain <picture>: images are unoptimized in this static
 * export anyway. WebP is offered first; the JPEG is used when a browser doesn't
 * declare WebP support, and also when a WebP fails to decode at runtime
 * (e.g. iOS Lockdown Mode), so the photo can never render as a broken image.
 */
export function ProfilePhoto({ className }: { className?: string }) {
  const [useWebp, setUseWebp] = useState(true);
  return (
    <picture>
      {useWebp ? (
        <source
          type="image/webp"
          srcSet={`${withBasePath("/profile-800.webp")} 800w, ${withBasePath("/profile-1400.webp")} 1400w`}
          sizes={SIZES}
        />
      ) : null}
      <img
        src={withBasePath("/profile-1400.jpg")}
        srcSet={`${withBasePath("/profile-800.jpg")} 800w, ${withBasePath("/profile-1400.jpg")} 1400w`}
        sizes={SIZES}
        alt="Luv Patel"
        width={1120}
        height={1400}
        loading="lazy"
        decoding="async"
        onError={() => setUseWebp(false)}
        className={cn("absolute inset-0 h-full w-full object-cover", className)}
      />
    </picture>
  );
}
