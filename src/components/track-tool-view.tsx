"use client";

import { useEffect } from "react";

export function TrackToolView({ slug }: { slug: string }) {
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void fetch("/api/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug }),
        signal: controller.signal,
        keepalive: true,
      }).then((response) => {
        if (!response.ok) throw new Error(`/api/track returned ${response.status}`);
      }).catch((error: unknown) => {
        if (!controller.signal.aborted) console.error("Driflare tool analytics failed", error);
      });
    }, 900);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [slug]);

  return null;
}
