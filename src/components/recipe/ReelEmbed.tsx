"use client";

import { useState } from "react";

/** Lite-embed: no iframe (and no Instagram network request) until tapped. */
export function ReelEmbed({ url, title }: { url: string; title: string }) {
  const [loaded, setLoaded] = useState(false);
  const embedUrl = `${url.endsWith("/") ? url : `${url}/`}embed`;

  if (loaded) {
    return (
      <div className="mx-auto aspect-[9/16] max-w-sm overflow-hidden rounded-card border border-linen">
        <iframe
          src={embedUrl}
          title={`${title} — Instagram reel`}
          className="h-full w-full"
          allow="autoplay; encrypted-media"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setLoaded(true)}
      className="mx-auto flex aspect-[9/16] max-w-sm flex-col items-center justify-center gap-3 rounded-card border border-linen bg-flour-deep text-espresso"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-terracotta text-flour">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
      <span className="text-body font-medium">Watch the reel</span>
    </button>
  );
}
