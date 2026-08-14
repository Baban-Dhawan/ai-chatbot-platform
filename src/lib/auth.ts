import { createHmac, timingSafeEqual, scryptSync, randomBytes } from 'crypto';

const SESSION_COOKIE = 'session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error(
      'SESSION_SECRET is not set. Add a long random value to your environment variables.'
    );
  }
  return secret;
}

function sign(value: string): string {
  return createHmac('sha256', getSecret()).update(value).digest('base64url');
}

/** Build a signed, expiring session cookie value: "<email>.<expiresAt>.<signature>" */
export function createSessionValue(email: string): string {
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  const payload = `${email}.${expiresAt}`;
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

/** Verify a session cookie value. Returns the email if valid, otherwise null. */
export function verifySessionValue(cookieValue: string | undefined | null): string | null {
  if (!cookieValue) return null;

  const parts = cookieValue.split('.');
  if (parts.length !== 3) return null;
  const [email, expiresAtStr, signature] = parts;

  const payload = `${email}.${expiresAtStr}`;
  const expectedSignature = sign(payload);

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSignature);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return null;
  }

  return email;
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;
export const SESSION_MAX_AGE_SECONDS = SESSION_TTL_SECONDS;

/** Hash a password for storage in AUTH_PASSWORD_HASH (format: "salt:hash"). */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

/** Verify a plaintext password against a "salt:hash" string from AUTH_PASSWORD_HASH. */
export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const stored = Buffer.from(hash, 'hex');
  if (candidate.length !== stored.length) return false;
  return timingSafeEqual(candidate, stored);
}