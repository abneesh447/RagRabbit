/** Prefers platform-set client IP headers over a spoofable forwarded list. */
export function clientIp(req: Request): string {
  const vercel = firstIp(req.headers.get("x-vercel-forwarded-for"));
  if (vercel) {
    return vercel;
  }
  const cloudflare = firstIp(req.headers.get("cf-connecting-ip"));
  if (cloudflare) {
    return cloudflare;
  }
  const realIp = firstIp(req.headers.get("x-real-ip"));
  if (realIp) {
    return realIp;
  }
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const closest = parts[parts.length - 1];
    if (closest) {
      return closest.slice(0, 80);
    }
  }
  return "unknown";
}

function firstIp(value: string | null): string | null {
  const ip = value?.split(",")[0]?.trim();
  if (!ip) {
    return null;
  }
  return ip.slice(0, 80);
}
