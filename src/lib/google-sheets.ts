import crypto from 'node:crypto';

/**
 * Minimal Google Sheets API v4 client for a service account, implemented
 * with only `node:crypto` + `fetch` — no `googleapis` dependency.
 *
 * Required environment variables:
 *   GOOGLE_SERVICE_ACCOUNT_EMAIL         - from your service account JSON ("client_email")
 *   GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY   - from your service account JSON ("private_key").
 *                                           Paste it as-is; \n escapes are handled below.
 *   GOOGLE_SHEETS_SPREADSHEET_ID         - the target spreadsheet's ID (from its URL)
 *
 * Setup:
 *   1. Create a Google Cloud service account, enable the Google Sheets API,
 *      and download its JSON key.
 *   2. Share the target spreadsheet with the service account's email
 *      (Editor access) — service accounts don't inherit your own access.
 *   3. Set the three env vars above.
 */

const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

function base64url(input: Buffer): string {
  return input
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function getPrivateKey(): string {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || '';
  // Env vars often store the PEM with literal "\n" sequences instead of
  // real newlines — normalize either form.
  return raw.includes('\\n') ? raw.replace(/\\n/g, '\n') : raw;
}

function assertConfigured() {
  if (
    !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
    !process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY ||
    !process.env.GOOGLE_SHEETS_SPREADSHEET_ID
  ) {
    throw new Error(
      'Google Sheets is not configured. Set GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY, and GOOGLE_SHEETS_SPREADSHEET_ID.'
    );
  }
}

// --- Access token (cached in memory until shortly before it expires) ----
let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  assertConfigured();

  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.token;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const claims = {
    iss: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    scope: SHEETS_SCOPE,
    aud: TOKEN_URL,
    iat: nowSec,
    exp: nowSec + 3600,
  };

  const signingInput = `${base64url(Buffer.from(JSON.stringify(header)))}.${base64url(
    Buffer.from(JSON.stringify(claims))
  )}`;

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(getPrivateKey());

  const assertion = `${signingInput}.${base64url(signature)}`;

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(`Google auth failed: ${data.error_description || data.error || res.statusText}`);
  }

  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in ? data.expires_in * 1000 : 3600_000),
  };
  return cachedToken.token;
}

async function sheetsFetch(path: string, init: RequestInit = {}) {
  const token = await getAccessToken();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;

  const res = await fetch(`${API_BASE}/${spreadsheetId}${path}`, {
    ...init,
    headers: {
      ...init.headers,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Google Sheets API error: ${data?.error?.message || res.statusText}`);
  }
  return data;
}

function a1Quote(sheetTitle: string): string {
  // A1 notation requires single-quoting sheet titles that contain spaces,
  // hyphens, etc. — bot IDs (UUIDs) always need this since they contain "-".
  return `'${sheetTitle.replace(/'/g, "''")}'`;
}

async function sheetExists(sheetTitle: string): Promise<boolean> {
  const titles = await listSheetTitles();
  return titles.includes(sheetTitle);
}

/**
 * Lists every tab's title in the spreadsheet — used to populate the
 * "Sitemap Sheet Tab" dropdown on the dashboard, so users pick from tabs
 * that actually exist instead of typing a name that might not match.
 */
export async function listSheetTitles(): Promise<string[]> {
  const meta = await sheetsFetch('?fields=sheets.properties.title');
  const sheets: Array<{ properties?: { title?: string } }> = meta.sheets || [];
  return sheets.map((s) => s.properties?.title).filter((t): t is string => Boolean(t));
}

async function createSheetTab(sheetTitle: string): Promise<void> {
  await sheetsFetch(':batchUpdate', {
    method: 'POST',
    body: JSON.stringify({
      requests: [{ addSheet: { properties: { title: sheetTitle } } }],
    }),
  });
}

/**
 * Overwrites a tab (creating it if needed) with the given rows, starting
 * at A1. Caller controls the full layout — headers, labels, data rows.
 */
export async function writeSheetValues(sheetTitle: string, rows: string[][]): Promise<void> {
  if (!(await sheetExists(sheetTitle))) {
    await createSheetTab(sheetTitle);
  }

  const clearRange = `${a1Quote(sheetTitle)}!A1:Z`;
  await sheetsFetch(`/values/${encodeURIComponent(clearRange)}:clear`, { method: 'POST' });

  const updateRange = `${a1Quote(sheetTitle)}!A1`;
  await sheetsFetch(`/values/${encodeURIComponent(updateRange)}?valueInputOption=RAW`, {
    method: 'PUT',
    body: JSON.stringify({ values: rows }),
  });
}

/**
 * Reads a specific range from a tab (e.g. 'A3:C' to skip header/label
 * rows). Returns null if the tab doesn't exist yet.
 */
export async function readSheetValues(sheetTitle: string, range: string): Promise<string[][] | null> {
  if (!(await sheetExists(sheetTitle))) return null;

  const fullRange = `${a1Quote(sheetTitle)}!${range}`;
  const data = await sheetsFetch(`/values/${encodeURIComponent(fullRange)}`);
  return data.values || [];
}
