import crypto from 'node:crypto';
import { getSettings } from './db';

interface SessionData {
  createdAt: number;
  expiresAt: number;
  ip?: string;
}

// In-Memory Token Cache (Padanan setara CacheService GAS di Node.js / Astro SSR)
const sessionCache = new Map<string, SessionData>();
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 Jam Masa Aktif

/**
 * Membersihkan sesi yang sudah kadaluarsa dari memory cache
 */
function cleanExpiredSessions() {
  const now = Date.now();
  for (const [token, data] of sessionCache.entries()) {
    if (now > data.expiresAt) {
      sessionCache.delete(token);
    }
  }
}

/**
 * Membuat sesi token admin baru dan menyimpannya di server session cache
 */
export function createAdminSession(ip?: string): { token: string; expiresIn: number } {
  cleanExpiredSessions();

  // Generate 256-bit cryptographically secure random token
  const token = `adm_${crypto.randomBytes(32).toString('hex')}`;
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;

  sessionCache.set(token, {
    createdAt: now,
    expiresAt,
    ip,
  });

  return {
    token,
    expiresIn: Math.floor(SESSION_TTL_MS / 1000),
  };
}

/**
 * Memvalidasi apakah request memiliki session token admin yang sah dan belum kadaluarsa
 */
export function validateAdminSession(request: Request): boolean {
  cleanExpiredSessions();

  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }

  const token = authHeader.substring(7).trim();
  if (!token) return false;

  const session = sessionCache.get(token);
  if (!session) return false;

  if (Date.now() > session.expiresAt) {
    sessionCache.delete(token);
    return false;
  }

  return true;
}

/**
 * Mencabut (logout) sesi admin secara eksplisit dari memory cache
 */
export function revokeAdminSession(request: Request): void {
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    if (token) {
      sessionCache.delete(token);
    }
  }
}

/**
 * Memverifikasi PIN input terhadap PIN aktif di database atau env
 */
export async function verifyAdminPin(pin: string): Promise<boolean> {
  if (!pin || typeof pin !== 'string') return false;
  if (process.env.ADMIN_PIN && pin.trim() === process.env.ADMIN_PIN.trim()) {
    return true;
  }
  const settings = await getSettings();
  const validPin = settings.adminPin || '123456';
  return pin.trim() === validPin.trim();
}
