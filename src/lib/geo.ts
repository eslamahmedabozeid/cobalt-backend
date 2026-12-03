import type { Request } from 'express';

export type GeoResult = {
  countryCode: string;
  isEgypt: boolean;
  currency: 'EGP' | 'SAR';
  source: 'header' | 'ip' | 'fallback';
};

const PRIVATE_IP =
  /^(::1|::ffff:127\.|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|localhost)/i;

/** Best-effort client IP behind LiteSpeed / proxies. */
export function clientIp(req: Request): string {
  const xf = req.headers['x-forwarded-for'];
  if (typeof xf === 'string' && xf.trim()) {
    return xf.split(',')[0].trim();
  }
  if (Array.isArray(xf) && xf[0]) {
    return String(xf[0]).split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) return realIp.trim();
  return (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
}

function fromCountryCode(code: string, source: GeoResult['source']): GeoResult {
  const countryCode = (code || 'SA').toUpperCase();
  const isEgypt = countryCode === 'EG';
  return {
    countryCode,
    isEgypt,
    currency: isEgypt ? 'EGP' : 'SAR',
    source,
  };
}

/** Prefer CDN/proxy country headers when present. */
export function geoFromHeaders(req: Request): GeoResult | null {
  const candidates = [
    req.headers['cf-ipcountry'],
    req.headers['x-vercel-ip-country'],
    req.headers['x-country-code'],
    req.headers['cloudfront-viewer-country'],
  ];
  for (const raw of candidates) {
    const code = String(Array.isArray(raw) ? raw[0] : raw || '')
      .trim()
      .toUpperCase();
    if (code && code !== 'XX' && /^[A-Z]{2}$/.test(code)) {
      return fromCountryCode(code, 'header');
    }
  }
  return null;
}

type CacheEntry = { at: number; result: GeoResult };
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

async function lookupIp(ip: string): Promise<GeoResult | null> {
  const cached = cache.get(ip);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.result;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    // Free HTTPS geo (no key). Fields kept minimal.
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { success?: boolean; country_code?: string };
    if (!data?.success || !data.country_code) return null;
    const result = fromCountryCode(data.country_code, 'ip');
    cache.set(ip, { at: Date.now(), result });
    return result;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function resolveGeo(req: Request): Promise<GeoResult> {
  const headerGeo = geoFromHeaders(req);
  if (headerGeo) return headerGeo;

  const ip = clientIp(req);
  if (!ip || PRIVATE_IP.test(ip)) {
    return fromCountryCode('SA', 'fallback');
  }

  const looked = await lookupIp(ip);
  if (looked) return looked;
  return fromCountryCode('SA', 'fallback');
}
