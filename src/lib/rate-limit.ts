import { supabase } from '@/lib/supabase';

/**
 * Checks and records a request against a bot's per-minute rate limit.
 * Uses the `rate_limit_events` table so the limit holds across
 * multiple serverless instances (an in-memory counter would not).
 *
 * @param botId       the bot being called
 * @param clientKey   caller identity — IP address or widget session id
 * @param limitPerMin requests allowed per rolling 60-second window
 */
export async function checkRateLimit(
  botId: string,
  clientKey: string,
  limitPerMin: number
): Promise<{ allowed: boolean; remaining: number }> {
  const windowStart = new Date(Date.now() - 60_000).toISOString();

  const { count, error } = await supabase
    .from('rate_limit_events')
    .select('id', { count: 'exact', head: true })
    .eq('bot_id', botId)
    .eq('client_key', clientKey)
    .gte('created_at', windowStart);

  if (error) {
    // Fail open rather than blocking chat if the rate-limit table has an issue,
    // but log it so it doesn't go unnoticed.
    console.error('Rate limit check failed:', error);
    return { allowed: true, remaining: limitPerMin };
  }

  const used = count ?? 0;
  if (used >= limitPerMin) {
    return { allowed: false, remaining: 0 };
  }

  await supabase.from('rate_limit_events').insert({ bot_id: botId, client_key: clientKey });

  return { allowed: true, remaining: limitPerMin - used - 1 };
}

/** Best-effort extraction of a client identifier from request headers. */
export function getClientKey(req: Request): string {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) return forwardedFor.split(',')[0].trim();
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp;
  return 'unknown';
}