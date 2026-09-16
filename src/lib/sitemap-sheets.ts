import { readSheetValues } from '@/lib/google-sheets';

/**
 * Reads pages from the shared "Site Automation" spreadsheet (see
 * google-apps-script/site-automation.gs) and matches them against a
 * visitor's chat message. Nothing here writes to the sheet — the Apps
 * Script automation is the only writer; this module is read-only.
 *
 * Expected layout per tab (set up by the Apps Script):
 *   Row 1: A1 "Site URL"   B1 <site url>
 *   Row 2: A2 "Title"      B2 "URL"   C2 "Image URL"   D2 ...   E2 ...
 *   Row 3+: <title>        <url>      <image url>
 *
 * Which tab a given bot reads from is chosen on the dashboard's General
 * tab (the "Google Sheet Tab" dropdown) and stored as `bots.sheet_tab_name`.
 */

export interface SheetPage {
  title: string;
  url: string;
  image: string | null;
}

function rowsToPages(rows: string[][]): SheetPage[] {
  return rows
    .filter((r) => r[1]) // must have a URL in column B
    .map((r) => ({
      title: r[0] || r[1],
      url: r[1],
      image: r[2] || null,
    }));
}

// Short in-memory read cache purely to avoid hitting the Sheets API on
// every chat message — the sheet remains the source of truth; this just
// smooths out bursts of traffic. A few minutes of staleness is fine here,
// especially since the Apps Script itself only syncs every 10 minutes.
const READ_CACHE_TTL_MS = 3 * 60 * 1000;
const readCache = new Map<string, { pages: SheetPage[]; expires: number }>();

async function getPagesForTab(sheetTabName: string): Promise<SheetPage[]> {
  const cached = readCache.get(sheetTabName);
  if (cached && cached.expires > Date.now()) return cached.pages;

  const rows = await readSheetValues(sheetTabName, 'A3:E');
  const pages = rows ? rowsToPages(rows) : [];

  readCache.set(sheetTabName, { pages, expires: Date.now() + READ_CACHE_TTL_MS });
  return pages;
}

// --- keyword matching ----------------------------------------------------
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'of', 'for', 'and', 'to', 'is', 'are', 'what',
  'how', 'do', 'you', 'have', 'url', 'link', 'page', 'me', 'can',
  'i', 'my', 'it', 'in', 'on', 'with', 'about', 'this', 'that',
]);

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

/**
 * Finds pages (from the given sheet tab) whose title or URL matches
 * keywords in the visitor's message. Returns [] if the bot has no tab
 * configured, the tab doesn't exist yet, the Sheets API isn't configured,
 * or nothing matches — chat replies should never fail because of this.
 */
export async function findMatchingSitemapPages(
  sheetTabName: string | null | undefined,
  query: string,
  limit = 4
): Promise<SheetPage[]> {
  if (!sheetTabName) return [];

  const keywords = extractKeywords(query).slice(0, 6);
  if (!keywords.length) return [];

  let pages: SheetPage[];
  try {
    pages = await getPagesForTab(sheetTabName);
  } catch (err) {
    console.error('Sitemap sheet read error:', err);
    return [];
  }
  if (!pages.length) return [];

  const scored = pages
    .map((page) => {
      const haystack = `${page.title} ${page.url}`.toLowerCase();
      const score = keywords.reduce((n, kw) => (haystack.includes(kw) ? n + 1 : n), 0);
      return { page, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((s) => s.page);
}
