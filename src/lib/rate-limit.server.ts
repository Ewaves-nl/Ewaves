import { createHash } from "node:crypto";
import { getRequest } from "@tanstack/react-start/server";

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];

/**
 * The visitor's IP as Vercel reports it. Vercel sets x-real-ip and x-vercel-forwarded-for
 * itself and overwrites x-forwarded-for, so a visitor cannot spoof them; cf-connecting-ip is
 * ignored because the site does not run behind Cloudflare and any client can send it.
 */
export function clientIp(headers: { get(name: string): string | null | undefined }): string {
  const pick = (name: string) => (headers.get(name) ?? "").split(",")[0]?.trim() ?? "";
  return (
    pick("x-real-ip") || pick("x-vercel-forwarded-for") || pick("x-forwarded-for") || "unknown"
  );
}

/** The IP of the request a server function is handling. */
export function currentIp(): string {
  const headers = getRequest()?.headers;
  return headers ? clientIp(headers) : "unknown";
}

/** Rate-limit key: purpose plus a hash of the IP, so no raw IP address is stored. */
export function rateLimitKey(purpose: string, ip: string): string {
  return `${purpose}:${createHash("sha256").update(`ewaves-rl:${ip}`).digest("hex").slice(0, 40)}`;
}

/**
 * Records a hit for `purpose` from this IP and returns true when the IP is over `max` hits in
 * `windowSeconds`. A database problem never blocks a real customer: it then returns false.
 */
export async function overLimit(
  admin: Admin,
  purpose: string,
  ip: string,
  max: number,
  windowSeconds: number,
): Promise<boolean> {
  // Without a known IP all visitors would share one counter and block each other.
  if (ip === "unknown") return false;
  try {
    const { data, error } = await (
      admin as unknown as {
        rpc: (fn: string, args: unknown) => PromiseLike<{ data: unknown; error: unknown }>;
      }
    ).rpc("rate_limit_hit", {
      _key: rateLimitKey(purpose, ip),
      _window_seconds: windowSeconds,
      _max: max,
    });
    if (error) {
      console.error("[rate-limit] check failed", purpose);
      return false;
    }
    return data === true;
  } catch {
    console.error("[rate-limit] check failed", purpose);
    return false;
  }
}

/** Limits per purpose: generous for real visitors, far below what spam or brute force needs. */
export const LIMITS = {
  contact: { max: 5, window: 600 },
  callback: { max: 5, window: 600 },
  order: { max: 10, window: 600 },
  payment: { max: 10, window: 600 },
  resume: { max: 15, window: 600 },
  track: { max: 600, window: 600 },
  trackEvent: { max: 600, window: 600 },
} as const;
