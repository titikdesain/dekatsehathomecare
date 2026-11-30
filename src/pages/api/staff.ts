import type { APIRoute } from 'astro';
import { getAllStaff, createStaff } from '../../lib/db';
import { validateAdminSession } from '../../lib/auth';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  if (!validateAdminSession(request)) {
    return new Response(
      JSON.stringify({ success: false, error: 'Akses ditolak: Anda tidak memiliki sesi pengelola yang sah.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const staff = await getAllStaff();
    return new Response(JSON.stringify({ success: true, data: staff }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: 'Gagal mengambil daftar tenaga medis' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  if (!validateAdminSession(request)) {
    return new Response(
      JSON.stringify({ success: false, error: 'Akses ditolak: Anda tidak memiliki sesi pengelola yang sah.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = await request.json();

    if (!body.name || !body.role || !body.phone) {
      return new Response(
        JSON.stringify({ success: false, error: 'Nama, peran/spesialisasi, dan nomor telepon tenaga medis wajib diisi.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const newStaff = await createStaff({
      name: String(body.name).trim(),
      role: String(body.role).trim(),
      phone: String(body.phone).trim(),
      status: (['Tersedia', 'Sedang Bertugas', 'Libur'].includes(body.status) ? body.status : 'Tersedia'),
    });

    return new Response(JSON.stringify({ success: true, data: newStaff }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('API Error create staff:', error);
    return new Response(JSON.stringify({ success: false, error: 'Gagal menambahkan tenaga medis.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
