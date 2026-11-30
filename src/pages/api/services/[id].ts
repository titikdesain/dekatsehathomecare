import type { APIRoute } from 'astro';
import { updateService, deleteService } from '../../../lib/db';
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
    if (body.category !== undefined) updates.category = String(body.category).trim();
    if (body.price !== undefined) updates.price = Number(body.price);
    if (body.pricePrefix !== undefined) updates.pricePrefix = String(body.pricePrefix).trim();
    if (body.duration !== undefined) updates.duration = String(body.duration).trim();
    if (body.description !== undefined) updates.description = String(body.description).trim();
    if (body.imageUrl !== undefined) updates.imageUrl = String(body.imageUrl).trim();
    if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);
    if (body.includedItems !== undefined) {
      if (Array.isArray(body.includedItems)) {
        updates.includedItems = body.includedItems.map((s: string) => String(s).trim()).filter(Boolean);
      } else if (typeof body.includedItems === 'string') {
        updates.includedItems = body.includedItems.split(',').map((s: string) => s.trim()).filter(Boolean);
      }
    }

    const updated = await updateService(id, updates);
    if (!updated) {
      return new Response(JSON.stringify({ success: false, error: 'Layanan tidak ditemukan' }), {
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
    return new Response(JSON.stringify({ success: false, error: 'Gagal memperbarui paket layanan' }), {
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

  const success = await deleteService(id);
  if (!success) {
    return new Response(JSON.stringify({ success: false, error: 'Layanan tidak ditemukan' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ success: true, message: 'Layanan berhasil dihapus' }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    },
  });
};
