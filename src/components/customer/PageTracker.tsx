"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { captureAttribution, trackEvent } from "./analytics";

export function PageTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    const query = searchParams?.toString();
    const fullPath = query ? `${pathname}?${query}` : pathname || "/";

    if (lastTrackedRef.current === fullPath) return;
    lastTrackedRef.current = fullPath;

    captureAttribution();
    trackEvent("page_view", fullPath);
  }, [pathname, searchParams]);

  return null;
}
