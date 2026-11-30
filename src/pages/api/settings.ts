import type { APIRoute } from 'astro';
import { getSettings, updateSettings } from '../../lib/db';
import { validateAdminSession } from '../../lib/auth';
import { isNeonConfigured } from '../../lib/neon';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  try {
    const settings = await getSettings();
    const isAuthed = validateAdminSession(request);

    // Sanitasi keamanan: Sembunyikan adminPin dari publik jika request tidak menyertakan session token admin
    const safeSettings = { ...settings };
    if (!isAuthed) {
      delete (safeSettings as any).adminPin;
    }

    return new Response(JSON.stringify({ success: true, data: safeSettings, isCloudConnected: isNeonConfigured() }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: 'Gagal mengambil pengaturan situs' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const PATCH: APIRoute = async ({ request }) => {
  // Guard Keamanan Server-Side
  if (!validateAdminSession(request)) {
    return new Response(
      JSON.stringify({ success: false, error: 'Akses ditolak: Anda tidak memiliki sesi pengelola yang sah.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = await request.json();

    if (body.adminPin && String(body.adminPin).trim().length !== 6) {
      return new Response(
        JSON.stringify({ success: false, error: 'PIN Admin wajib terdiri dari tepat 6 digit angka.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Proteksi Paten Logo: Selalu terkunci ke /images/logo.png
    body.logoUrl = '/images/logo.png';

    const updated = await updateSettings(body);
    return new Response(JSON.stringify({ success: true, data: updated, isCloudConnected: isNeonConfigured() }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error) {
    console.error('API Error update settings:', error);
    return new Response(JSON.stringify({ success: false, error: 'Gagal memperbarui pengaturan situs' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
