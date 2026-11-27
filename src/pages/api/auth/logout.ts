import type { APIRoute } from 'astro';
import { revokeAdminSession } from '../../../lib/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    revokeAdminSession(request);
    return new Response(
      JSON.stringify({ success: true, message: 'Sesi admin berhasil diakhiri.' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: 'Gagal mengakhiri sesi.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
