import dns from 'node:dns/promises';
import net from 'node:net';

export type LinkCard =
  | { type: 'page'; title: string; url: string; image: string | null }
  | { type: 'video'; title: string; url: string; image: string | null; embedUrl: string };

const FETCH_TIMEOUT_MS = 5000;
const MAX_BYTES = 300_000; // OG tags live in <head>, no need to read a whole page
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

// Simple in-memory cache. Resets on cold start in serverless — fine for this
// use case (avoids re-fetching the same product page within a burst of
// messages); swap for Redis/Upstash if you need it to survive cold starts.
const cache = new Map<string, { value: LinkCard | null; expires: number }>();

function getCached(key: string): LinkCard | null | undefined {
  const hit = cache.get(key);
  if (!hit) return undefined;
  if (hit.expires < Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return hit.value;
}

function setCached(key: string, value: LinkCard | null) {
  cache.set(key, { value, expires: Date.now() + CACHE_TTL_MS });
  // Cheap cap so this can't grow unbounded over a long-lived server process.
  if (cache.size > 500) {
    const firstKey = cache.keys().next().value;
    if (firstKey) cache.delete(firstKey);
  }
}

// --- SSRF protection -------------------------------------------------
// Blocks the obvious targets (localhost, private/link-local ranges, cloud
// metadata IP). Resolves the hostname ourselves and checks the *resolved*
// IP rather than trusting the string, so "http://localhost" or a DNS name
// that just points at 127.0.0.1 both get caught. This is meaningful
// protection for the common cases, not a fully hardened proxy — redirects
// are followed by fetch() internally without a second DNS check.
function isPrivateIp(ip: string): boolean {
  if (net.isIP(ip) === 4) {
    const [a, b] = ip.split('.').map(Number);
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 169 && b === 254) return true; // link-local incl. cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    return false;
  }
  if (net.isIP(ip) === 6) {
    const lower = ip.toLowerCase();
    if (lower === '::1') return true;
    if (lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) return true;
    if (lower.startsWith('::ffff:')) return isPrivateIp(lower.replace('::ffff:', ''));
    return false;
  }
  return true; // couldn't parse — treat as unsafe
}

async function isSafeToFetch(rawUrl: string): Promise<URL | null> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

  const hostname = url.hostname.toLowerCase();
  if (hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) return null;

  try {
    const records = await dns.lookup(hostname, { all: true });
    if (records.some((r) => isPrivateIp(r.address))) return null;
  } catch {
    return null; // couldn't resolve — don't fetch
  }

  return url;
}

// --- Video URL detection ----------------------------------------------
function matchYouTube(url: URL): string | null {
  if (/(^|\.)youtube\.com$/.test(url.hostname)) {
    if (url.pathname === '/watch') return url.searchParams.get('v');
    const shortsMatch = url.pathname.match(/^\/shorts\/([\w-]{11})/);
    if (shortsMatch) return shortsMatch[1];
    const embedMatch = url.pathname.match(/^\/embed\/([\w-]{11})/);
    if (embedMatch) return embedMatch[1];
  }
  if (/(^|\.)youtu\.be$/.test(url.hostname)) {
    return url.pathname.slice(1).split('/')[0] || null;
  }
  return null;
}

function matchVimeo(url: URL): string | null {
  if (/(^|\.)vimeo\.com$/.test(url.hostname)) {
    const match = url.pathname.match(/\/(\d+)/);
    return match ? match[1] : null;
  }
  return null;
}

async function fetchWithLimit(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ChatWidgetLinkPreview/1.0)' },
    });
    if (!res.ok || !res.body) return null;

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let received = 0;
    let html = '';
    while (received < MAX_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      html += decoder.decode(value, { stream: true });
      // Stop early once we've clearly got the <head> (og tags always live there)
      if (/<\/head>/i.test(html)) break;
    }
    reader.cancel().catch(() => {});
    return html;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function extractMeta(html: string, property: string): string | null {
  const patterns = [
    new RegExp(`<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']*)["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+property=["']${property}["']`, 'i'),
    new RegExp(`<meta[^>]+name=["']${property}["'][^>]+content=["']([^"']*)["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+name=["']${property}["']`, 'i'),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m) return decodeHtmlEntities(m[1]);
  }
  return null;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

async function buildOneCard(title: string, rawUrl: string): Promise<LinkCard | null> {
  const cached = getCached(rawUrl);
  if (cached !== undefined) return cached;

  let card: LinkCard | null = null;
  try {
    const url = new URL(rawUrl);

    const ytId = matchYouTube(url);
    if (ytId) {
      card = {
        type: 'video',
        title,
        url: rawUrl,
        image: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
        embedUrl: `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`,
      };
    } else {
      const vimeoId = matchVimeo(url);
      if (vimeoId) {
        const oembedHtml = await fetchWithLimit(
          `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(rawUrl)}`
        );
        let thumb: string | null = null;
        let vTitle = title;
        if (oembedHtml) {
          try {
            const parsed = JSON.parse(oembedHtml);
            thumb = parsed.thumbnail_url || null;
            vTitle = parsed.title || title;
          } catch {
            /* ignore malformed oEmbed response */
          }
        }
        card = {
          type: 'video',
          title: vTitle,
          url: rawUrl,
          image: thumb,
          embedUrl: `https://player.vimeo.com/video/${vimeoId}?autoplay=1`,
        };
      } else {
        const safeUrl = await isSafeToFetch(rawUrl);
        if (safeUrl) {
          const html = await fetchWithLimit(safeUrl.toString());
          if (html) {
            const ogVideo = extractMeta(html, 'og:video:url') || extractMeta(html, 'og:video');
            const ogImage = extractMeta(html, 'og:image') || extractMeta(html, 'twitter:image');
            const ogTitle = extractMeta(html, 'og:title') || extractMeta(html, 'twitter:title');
            const resolvedImage = ogImage ? new URL(ogImage, safeUrl).toString() : null;

            if (ogVideo) {
              card = {
                type: 'video',
                title: ogTitle || title,
                url: rawUrl,
                image: resolvedImage,
                embedUrl: new URL(ogVideo, safeUrl).toString(),
              };
            } else {
              card = { type: 'page', title: ogTitle || title, url: rawUrl, image: resolvedImage };
            }
          }
        }
      }
    }
  } catch {
    card = null;
  }

  setCached(rawUrl, card);
  return card;
}

/**
 * Turns [{title, url}] extracted from the AI's reply into rich cards
 * (real page image + title, or a video embed) for the widget to render.
 * Fetches run in parallel and are capped so one slow/broken site can't
 * hold up the whole chat response.
 */
export async function buildLinkCards(links: { title: string; url: string }[]): Promise<LinkCard[]> {
  const seen = new Set<string>();
  const unique = links.filter((l) => {
    if (seen.has(l.url)) return false;
    seen.add(l.url);
    return true;
  }).slice(0, 4);

  const results = await Promise.all(unique.map((l) => buildOneCard(l.title, l.url)));
  return results.filter((c): c is LinkCard => c !== null);
}