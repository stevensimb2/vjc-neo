"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { trackEvent, type AnalyticsEventType } from "./analytics";

interface TrackedLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  eventType: Extract<AnalyticsEventType, "whatsapp_click" | "phone_click">;
  children: ReactNode;
}

export function TrackedLink({
  eventType,
  onClick,
  children,
  ...rest
}: TrackedLinkProps) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        trackEvent(eventType);
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
