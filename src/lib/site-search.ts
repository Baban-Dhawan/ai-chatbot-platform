import { supabase } from '@/lib/supabase';

export interface SitePage {
  title: string;
  url: string;
}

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
 * Looks up real site pages (products, recipes, blog posts, videos) that are
 * relevant to the visitor's query. Backed by a `bot_pages` table:
 *
 *   id          uuid
 *   bot_id      uuid  (fk -> bots.id)
 *   title       text
 *   url         text
 *   keywords    text[]   -- optional extra tags to widen matching
 *
 * Populate this table from your sitemap / product & recipe catalogs. The
 * model is only ever shown URLs that come back from this function, so it
 * never has to guess or remember a link.
 */
export async function findRelevantPages(
  botId: string,
  query: string,
  limit = 6
): Promise<SitePage[]> {
  const keywords = extractKeywords(query).slice(0, 6);
  if (!keywords.length) return [];

  const orFilters = keywords
    .map((kw) => `title.ilike.%${kw}%,keywords.cs.{${kw}}`)
    .join(',');

  const { data, error } = await supabase
    .from('bot_pages')
    .select('title, url')
    .eq('bot_id', botId)
    .or(orFilters)
    .limit(limit);

  if (error || !data) return [];
  return data;
}