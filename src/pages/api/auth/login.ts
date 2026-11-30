import type { APIRoute } from 'astro';
import { verifyAdminPin, createAdminSession } from '../../../lib/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { pin } = body;

    if (!pin || typeof pin !== 'string') {
      return new Response(
        JSON.stringify({ success: false, error: '6 Digit PIN Admin wajib diisi.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const isValid = await verifyAdminPin(pin);
    if (!isValid) {
      return new Response(
        JSON.stringify({ success: false, error: 'PIN yang Anda masukkan salah.' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const session = createAdminSession();

    return new Response(
      JSON.stringify({
        success: true,
        token: session.token,
        expiresIn: session.expiresIn,
        message: 'Autentikasi pengelola berhasil.',
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      }
    );
  } catch (error) {
    console.error('Login error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Gagal memproses autentikasi.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
