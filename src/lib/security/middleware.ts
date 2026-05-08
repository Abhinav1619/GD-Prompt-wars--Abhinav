/**
 * Security middleware for NomadIQ API routes.
 * Implements rate limiting, input sanitization, and request validation.
 */
import { NextRequest, NextResponse } from "next/server";
import type { ApiResponse } from "@/types";

// ── In-Memory Rate Limiter ────────────────────────────────────────────────────

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

const RATE_LIMIT_MAX = parseInt(process.env.RATE_LIMIT_MAX ?? "50", 10);
const RATE_LIMIT_WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? "60000", 10);

/**
 * Extracts the client IP from a Next.js request.
 * Handles proxied requests via X-Forwarded-For header.
 */
function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

/**
 * Rate limits API requests by IP address.
 * Returns a response if rate limited, or null if the request is allowed.
 */
export function checkRateLimit(request: NextRequest): NextResponse | null {
  const ip = getClientIp(request);
  const now = Date.now();

  const entry = rateLimitStore.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return null;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return NextResponse.json<ApiResponse<never>>(
      {
        success: false,
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message: `Too many requests. Please retry after ${retryAfter} seconds.`,
        },
        timestamp: new Date().toISOString(),
      },
      {
        status: 429,
        headers: {
          "Retry-After": retryAfter.toString(),
          "X-RateLimit-Limit": RATE_LIMIT_MAX.toString(),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": Math.ceil(entry.resetAt / 1000).toString(),
        },
      },
    );
  }

  entry.count++;
  return null;
}

// ── CORS Validation ───────────────────────────────────────────────────────────

const ALLOWED_ORIGINS = [
  "http://localhost:3000",
  "https://nomadiq.vercel.app",
];

/**
 * Validates the request origin for CORS compliance.
 */
export function validateOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Same-origin requests have no origin header
  return ALLOWED_ORIGINS.includes(origin);
}

// ── Request Body Parser ───────────────────────────────────────────────────────

/**
 * Safely parses and returns JSON from a request body.
 * Returns null and an error response on failure.
 */
export async function parseJsonBody<T>(
  request: NextRequest,
): Promise<{ data: T; error: null } | { data: null; error: NextResponse }> {
  try {
    const contentType = request.headers.get("content-type");
    if (!contentType?.includes("application/json")) {
      return {
        data: null,
        error: errorResponse("INVALID_CONTENT_TYPE", "Content-Type must be application/json", 415),
      };
    }
    const data = (await request.json()) as T;
    return { data, error: null };
  } catch {
    return {
      data: null,
      error: errorResponse("INVALID_JSON", "Request body is not valid JSON", 400),
    };
  }
}

// ── Response Helpers ──────────────────────────────────────────────────────────

/**
 * Creates a standardized success API response.
 */
export function successResponse<T>(data: T, status: number = 200): NextResponse {
  return NextResponse.json<ApiResponse<T>>(
    { success: true, data, timestamp: new Date().toISOString() },
    { status },
  );
}

/**
 * Creates a standardized error API response.
 */
export function errorResponse(
  code: string,
  message: string,
  status: number = 500,
): NextResponse {
  return NextResponse.json<ApiResponse<never>>(
    {
      success: false,
      error: { code, message },
      timestamp: new Date().toISOString(),
    },
    { status },
  );
}
