import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { getClientIp } from "./lib/request";

const redisUrl = process.env.KV_REST_API_URL;
const redisToken = process.env.KV_REST_API_TOKEN;

const redis =
  redisUrl && redisToken
    ? new Redis({
        url: redisUrl,
        token: redisToken,
      })
    : null;

const loginRatelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, "10 s"),
      prefix: "rl:login",
    })
  : null;

const apiRatelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(60, "10 s"),
      prefix: "rl:api",
    })
  : null;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const limiter = pathname.startsWith("/admin/login")
    ? loginRatelimit
    : pathname.startsWith("/api/")
      ? apiRatelimit
      : null;

  if (limiter) {
    try {
      const { success, reset } = await limiter.limit(getClientIp(request));

      if (!success) {
        const retryAfter = String(
          Math.max(1, Math.ceil((reset - Date.now()) / 1000)),
        );
        const headers = { "Retry-After": retryAfter };

        if (pathname.startsWith("/api/")) {
          return NextResponse.json(
            {
              ok: false,
              error: "Terlalu banyak permintaan. Silakan coba lagi nanti.",
            },
            { status: 429, headers },
          );
        }

        return new NextResponse(
          "Terlalu banyak permintaan. Silakan coba lagi nanti.",
          { status: 429, headers },
        );
      }
    } catch (error) {
      console.error("Ratelimit error:", error);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/login", "/api/:path*"],
};