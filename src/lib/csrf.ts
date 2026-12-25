function parseHttpOrigin(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.hostname ? parsed : null;
  } catch {
    return null;
  }
}

function normalizeHostForProtocol(
  rawHost: string,
  protocol: string
): string | null {
  const trimmed = rawHost.trim();
  if (!trimmed || /[\s/@\\]/.test(trimmed)) return null;
  try {
    return new URL(`${protocol}//${trimmed}`).host.toLowerCase();
  } catch {
    return null;
  }
}

function tryExtractUrlHost(rawUrl: string): string | null {
  try {
    return new URL(rawUrl).host.toLowerCase() || null;
  } catch {
    return null;
  }
}

export interface OriginCheckOptions {
  /** Additional hostnames allowed to match (scheme-insensitive). */
  extraAllowedHostnames?: ReadonlyArray<string>;
}

export function isOriginAllowed(
  originHeader: string,
  request: Request,
  options?: OriginCheckOptions
): boolean {
  const originUrl = parseHttpOrigin(originHeader);
  if (!originUrl) return false;

  const originHost = originUrl.host.toLowerCase();
  const originHostname = originUrl.hostname.toLowerCase();
  const requestHostHeader = request.headers.get("host")?.trim();
  const effectiveHost = requestHostHeader || tryExtractUrlHost(request.url);

  if (effectiveHost) {
    const normalizedRequestHost = normalizeHostForProtocol(
      effectiveHost,
      originUrl.protocol
    );
    if (normalizedRequestHost && originHost === normalizedRequestHost) {
      return true;
    }
  }

  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredSiteUrl) {
    const siteUrl = parseHttpOrigin(configuredSiteUrl);
    if (
      siteUrl &&
      originUrl.origin.toLowerCase() === siteUrl.origin.toLowerCase()
    ) {
      return true;
    }
  }

  if (options?.extraAllowedHostnames?.length) {
    for (const candidate of options.extraAllowedHostnames) {
      if (candidate && candidate.toLowerCase() === originHostname) {
        return true;
      }
    }
  }

  return false;
}

export function assertSameOrigin(request: Request): boolean {
  const originHeader = request.headers.get("origin")?.trim();

  if (originHeader) {
    return isOriginAllowed(originHeader, request);
  }

  const secFetchSite = request.headers
    .get("sec-fetch-site")
    ?.trim()
    .toLowerCase();

  if (secFetchSite) {
    return secFetchSite === "same-origin";
  }

  return process.env.NODE_ENV !== "production";
}
