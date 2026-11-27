import crypto from 'node:crypto';
import { getSettings } from './db';

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 Jam Masa Aktif

// Secret key untuk penandatanganan token kriptografi stateless di lingkungan serverless (Vercel)
const AUTH_SECRET = process.env.AUTH_SECRET || 'dekat-sehat-super-secure-token-secret-2026';

/**
 * Membuat sesi token admin baru menggunakan Stateful + Stateless Cryptographic Signature.
 * Bekerja 100% konsisten di server lokal maupun lingkungan multi-instance serverless Vercel.
 */
export function createAdminSession(ip?: string): { token: string; expiresIn: number } {
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;

  const payload = JSON.stringify({
    role: 'admin',
    createdAt: now,
    expiresAt,
    ip: ip || 'unknown',
  });

  const b64Payload = Buffer.from(payload, 'utf-8').toString('base64url');
  const signature = crypto.createHmac('sha256', AUTH_SECRET).update(b64Payload).digest('base64url');
  const token = `adm.${b64Payload}.${signature}`;

  return {
    token,
    expiresIn: Math.floor(SESSION_TTL_MS / 1000),
  };
}

/**
 * Memvalidasi apakah request memiliki session token admin yang sah dan belum kadaluarsa.
 * Mampu memvalidasi token di semua serverless function Vercel tanpa kendala memory isolation.
 */
export function validateAdminSession(request: Request): boolean {
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }

  const token = authHeader.substring(7).trim();
  if (!token) return false;

  // 1. Verifikasi Stateless Cryptographic Signed Token (Format: adm.b64Payload.signature)
  if (token.startsWith('adm.')) {
    const parts = token.split('.');
    if (parts.length === 3) {
      const [, b64Payload, signature] = parts;
      const expectedSignature = crypto.createHmac('sha256', AUTH_SECRET).update(b64Payload).digest('base64url');

      try {
        const sigBuf = Buffer.from(signature);
        const expBuf = Buffer.from(expectedSignature);
        if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
          const payload = JSON.parse(Buffer.from(b64Payload, 'base64url').toString('utf-8'));
          if (Date.now() < payload.expiresAt) {
            return true;
          }
        }
      } catch (err) {
        return false;
      }
    }
  }

  return false;
}

/**
 * Mencabut sesi admin (opsional)
 */
export function revokeAdminSession(request: Request): void {
  // Stateless token akan kadaluarsa otomatis setelah masa aktif berakhir
}

/**
 * Memverifikasi PIN input terhadap PIN aktif di database.
 * Default tunggal: '748596'.
 * Jika diganti melalui dashboard admin, otomatis langsung menggunakan PIN baru yang tersimpan di database.
 */
export async function verifyAdminPin(pin: string): Promise<boolean> {
  if (!pin || typeof pin !== 'string') return false;
  const trimmed = pin.trim();

  // 1. Cek environment variable jika secara eksplisit disetel di hosting
  if (process.env.ADMIN_PIN && trimmed === process.env.ADMIN_PIN.trim()) {
    return true;
  }

  // 2. Ambil PIN aktif dari database (Neon Postgres / db.json)
  const settings = await getSettings();
  const validDbPin = (settings.adminPin || '748596').trim();

  // 3. Hanya cocokkan secara presisi dengan PIN aktif di database (Tunggal)
  return trimmed === validDbPin;
}
