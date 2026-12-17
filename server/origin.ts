export interface OriginRequest {
  protocol: string;
  host: string;
  forwardedProto?: string | null;
  forwardedHost?: string | null;
}

function clean(value: string | undefined): string | null {
  const trimmed = value?.trim().replace(/\/$/, "");
  return trimmed ? trimmed : null;
}

function firstHeader(value: string | null | undefined): string {
  return (value || "").split(",")[0].trim();
}

function isLoopback(host: string): boolean {
  const name = host.replace(/^\[|\]$/g, "").split(":")[0].toLowerCase();
  return name === "localhost" || name === "127.0.0.1" || name === "0.0.0.0" || name === "::1";
}

/** Public site origin for certificate links and Stripe return URLs. */
export function publicOrigin(req: OriginRequest, env: NodeJS.ProcessEnv = process.env): string {
  const explicit = clean(env.PUBLIC_URL) || clean(env.APP_URL);
  if (explicit) return explicit;
  const proto = firstHeader(req.forwardedProto) || req.protocol || "http";
  const host = firstHeader(req.forwardedHost) || req.host;
  if (host && !isLoopback(host)) return `${proto}://${host}`;
  const render = clean(env.RENDER_EXTERNAL_URL);
  if (render) return render;
  return `${proto}://${host || "localhost"}`;
}
