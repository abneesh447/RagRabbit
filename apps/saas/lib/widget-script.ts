/** JSON string literal safe to embed in generated widget JavaScript. */
export function jsString(value: string): string {
  return JSON.stringify(value);
}

export function sanitizeButtonText(value: string | null): string {
  const text = (value ?? "Ask AI").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 40);
  return text || "Ask AI";
}

/** Allows only a hostname (and optional port) from the request Host header. */
export function sanitizeWidgetOrigin(hostHeader: string | null, isDev: boolean): string {
  if (isDev) {
    return "http://localhost:3000/";
  }
  const host = (hostHeader ?? "").trim().toLowerCase();
  if (!/^[a-z0-9.-]+(?::\d{1,5})?$/.test(host) || host.includes("..") || host.startsWith("-") || host.startsWith(".")) {
    throw new Error("Invalid host");
  }
  return `https://${host}/`;
}
