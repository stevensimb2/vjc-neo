import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, type AdminSessionPayload } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import {
  checkPersistentRateLimitByKey,
  getClientIp,
  type RateLimitOptions,
  type RateLimitResult,
} from "@/lib/rate-limit";

export interface AdminGuardRateLimitOptions extends RateLimitOptions {
  /** Key rate limit buckets by admin userId (default) or client IP. */
  keyBy?: "user" | "ip";
  /** Custom Indonesian message on HTTP 429. */
  errorMessage?: string;
}

export interface AdminGuardDeps {
  getSession?: () => Promise<AdminSessionPayload | null>;
  checkOrigin?: (request: Request) => boolean;
  checkRateLimit?: (
    key: string,
    options: RateLimitOptions
  ) => Promise<RateLimitResult>;
}

export interface AdminGuardOptions {
  /** Enforce same-origin CSRF check. Defaults to true for non-GET/HEAD/OPTIONS. */
  csrf?: boolean;
  /** Custom message on HTTP 401. */
  unauthorizedMessage?: string;
  /** Optional rate limit enforced after auth + CSRF checks. */
  rateLimit?: AdminGuardRateLimitOptions;
  /** Injectable dependencies for unit tests. */
  deps?: AdminGuardDeps;
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function withAdminGuard(
  handler: (
    request: NextRequest,
    context: undefined,
    session: AdminSessionPayload
  ) => Promise<Response> | Response,
  options?: AdminGuardOptions
): (request: NextRequest) => Promise<Response>;

export function withAdminGuard<TContext>(
  handler: (
    request: NextRequest,
    context: TContext,
    session: AdminSessionPayload
  ) => Promise<Response> | Response,
  options?: AdminGuardOptions
): (request: NextRequest, context: TContext) => Promise<Response>;

export function withAdminGuard<TContext = undefined>(
  handler: (
    request: NextRequest,
    context: TContext,
    session: AdminSessionPayload
  ) => Promise<Response> | Response,
  options: AdminGuardOptions = {}
) {
  const resolveSession = options.deps?.getSession ?? getAdminSession;
  const resolveOrigin = options.deps?.checkOrigin ?? assertSameOrigin;
  const resolveRateLimit =
    options.deps?.checkRateLimit ?? checkPersistentRateLimitByKey;

  return async function guardedHandler(
    request: NextRequest,
    context: TContext
  ): Promise<Response> {
    const session = await resolveSession();
    if (!session) {
      return NextResponse.json(
        { error: options.unauthorizedMessage ?? "Unauthorized" },
        { status: 401 }
      );
    }

    const method = (request.method || "GET").toUpperCase();
    const shouldCheckCsrf = options.csrf ?? !SAFE_METHODS.has(method);
    if (shouldCheckCsrf && !resolveOrigin(request)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (options.rateLimit) {
      const rateLimitKey =
        options.rateLimit.keyBy === "ip"
          ? getClientIp(request)
          : session.userId;
      const result = await resolveRateLimit(rateLimitKey, options.rateLimit);
      if (!result.allowed) {
        return NextResponse.json(
          {
            error:
              options.rateLimit.errorMessage ??
              "Terlalu banyak permintaan. Coba lagi nanti.",
          },
          {
            status: 429,
            headers: {
              "Retry-After": String(result.retryAfterSeconds),
              "X-RateLimit-Limit": String(result.limit),
              "X-RateLimit-Remaining": "0",
            },
          }
        );
      }
    }

    return handler(request, context, session);
  };
}
