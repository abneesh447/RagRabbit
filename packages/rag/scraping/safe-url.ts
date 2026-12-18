import { lookup } from "node:dns/promises";

const MAX_REDIRECTS = 5;
const FETCH_TIMEOUT_MS = 20_000;

export class UnsafeUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsafeUrlError";
  }
}

function parseIpv4(value: string): number[] | null {
  const parts = value.split(".");
  if (parts.length !== 4) {
    return null;
  }
  const octets = parts.map((part) => {
    if (!/^\d{1,3}$/.test(part)) {
      return Number.NaN;
    }
    return Number(part);
  });
  if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
    return null;
  }
  return octets;
}

function isPrivateIpv4(octets: number[]): boolean {
  const [a, b] = octets;
  if (a === 0 || a === 10 || a === 127) {
    return true;
  }
  if (a === 169 && b === 254) {
    return true;
  }
  if (a === 172 && b >= 16 && b <= 31) {
    return true;
  }
  if (a === 192 && b === 168) {
    return true;
  }
  if (a === 100 && b >= 64 && b <= 127) {
    return true;
  }
  if (a === 198 && (b === 18 || b === 19)) {
    return true;
  }
  if (a >= 224) {
    return true;
  }
  return false;
}

function isPrivateIpv6(value: string): boolean {
  const host = value.toLowerCase();
  if (host === "::" || host === "::1") {
    return true;
  }
  if (host.startsWith("::ffff:")) {
    return isBlockedAddress(host.slice("::ffff:".length));
  }
  const first = host.split(":")[0] ?? "";
  if (first.startsWith("fc") || first.startsWith("fd") || first.startsWith("fe8") || first.startsWith("fe9") || first.startsWith("fea") || first.startsWith("feb")) {
    return true;
  }
  if (first === "fe80" || first === "fec0" || first.startsWith("ff")) {
    return true;
  }
  return false;
}

/** True for loopback, private, link-local, and metadata addresses. */
export function isBlockedAddress(address: string): boolean {
  const value = address.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!value) {
    return true;
  }
  if (value.startsWith("::ffff:")) {
    return isBlockedAddress(value.slice("::ffff:".length));
  }
  const ipv4 = parseIpv4(value);
  if (ipv4) {
    return isPrivateIpv4(ipv4);
  }
  if (value.includes(":")) {
    return isPrivateIpv6(value);
  }
  return false;
}

/** True for hostnames that must never be fetched by the crawler. */
export function isBlockedHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!host) {
    return true;
  }
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localdomain") ||
    host === "host.docker.internal" ||
    host === "metadata.google.internal" ||
    host === "kubernetes.default" ||
    host.endsWith(".kubernetes.default")
  ) {
    return true;
  }
  if (/^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) {
    return true;
  }
  return isBlockedAddress(host);
}

function isIpLiteral(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "");
  return parseIpv4(host) !== null || host.includes(":");
}

/** Rejects non-public http(s) URLs, including ones that resolve to private addresses. */
export async function assertSafeScrapeUrl(rawUrl: string): Promise<string> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new UnsafeUrlError("Enter an http or https URL");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UnsafeUrlError("Enter an http or https URL");
  }
  if (url.username || url.password) {
    throw new UnsafeUrlError("URLs with embedded credentials cannot be indexed");
  }
  if (isBlockedHostname(url.hostname)) {
    throw new UnsafeUrlError("This URL cannot be indexed");
  }
  if (isIpLiteral(url.hostname)) {
    return url.toString();
  }

  let records: { address: string }[];
  try {
    records = await lookup(url.hostname, { all: true, verbatim: true });
  } catch {
    throw new UnsafeUrlError("Could not resolve that URL");
  }
  if (records.length === 0 || records.some((record) => isBlockedAddress(record.address))) {
    throw new UnsafeUrlError("This URL cannot be indexed");
  }
  return url.toString();
}

export async function readLimitedText(response: Response, maxBytes: number): Promise<string> {
  const declared = Number(response.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw new UnsafeUrlError("Page is too large to index");
  }
  if (!response.body) {
    const text = await response.text();
    if (text.length > maxBytes) {
      throw new UnsafeUrlError("Page is too large to index");
    }
    return text;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    if (!value) {
      continue;
    }
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      throw new UnsafeUrlError("Page is too large to index");
    }
    chunks.push(value);
  }

  const buffer = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(buffer);
}

/** Fetches a public page and re-checks every redirect target. */
export async function fetchPublicPage(rawUrl: string): Promise<{ response: Response; finalUrl: string }> {
  let current = await assertSafeScrapeUrl(rawUrl);

  for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount += 1) {
    let response: Response;
    try {
      response = await fetch(current, {
        redirect: "manual",
        headers: {
          "User-Agent": "RagRabbitBot/1.0 (+https://github.com/abneesh447/RagRabbit)",
          Accept: "text/html,application/xhtml+xml,text/plain,text/markdown;q=0.9,*/*;q=0.1",
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
    } catch {
      throw new UnsafeUrlError("Failed to fetch page");
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      await response.body?.cancel();
      if (!location) {
        throw new UnsafeUrlError("The page redirect could not be followed");
      }
      current = await assertSafeScrapeUrl(new URL(location, current).toString());
      continue;
    }

    return { response, finalUrl: current };
  }

  throw new UnsafeUrlError("The page redirected too many times");
}
