"use client";

import { useEffect, useRef } from "react";

export function TrackToolView({ slug }: { slug: string }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch("/api/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug }),
        signal: controller.signal,
        keepalive: true,
      }).catch(() => undefined);
    }, 900);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [slug]);

  return null;
}
