import type { APIRoute } from 'astro';
import { updateStaff, deleteStaff } from '../../../lib/db';
import { validateAdminSession } from '../../../lib/auth';

export const prerender = false;

export const PATCH: APIRoute = async ({ params, request }) => {
  if (!validateAdminSession(request)) {
    return new Response(
      JSON.stringify({ success: false, error: 'Akses ditolak: Anda tidak memiliki sesi pengelola yang sah.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const { id } = params;
  if (!id) {
    return new Response(JSON.stringify({ success: false, error: 'ID tidak valid' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const updates: Record<string, any> = {};

    if (body.name !== undefined) updates.name = String(body.name).trim();
    if (body.role !== undefined) updates.role = String(body.role).trim();
    if (body.phone !== undefined) updates.phone = String(body.phone).trim();
    if (body.status !== undefined && ['Tersedia', 'Sedang Bertugas', 'Libur'].includes(body.status)) {
      updates.status = body.status;
    }

    const updated = await updateStaff(id, updates);
    if (!updated) {
      return new Response(JSON.stringify({ success: false, error: 'Tenaga medis tidak ditemukan' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, data: updated }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: 'Gagal memperbarui data tenaga medis' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const DELETE: APIRoute = async ({ params, request }) => {
  if (!validateAdminSession(request)) {
    return new Response(
      JSON.stringify({ success: false, error: 'Akses ditolak: Anda tidak memiliki sesi pengelola yang sah.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const { id } = params;
  if (!id) {
    return new Response(JSON.stringify({ success: false, error: 'ID tidak valid' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const success = await deleteStaff(id);
  if (!success) {
    return new Response(JSON.stringify({ success: false, error: 'Tenaga medis tidak ditemukan' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ success: true, message: 'Tenaga medis berhasil dihapus' }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    },
  });
};
