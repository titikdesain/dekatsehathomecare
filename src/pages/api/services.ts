import type { APIRoute } from 'astro';
import { getAllServices, createService } from '../../lib/db';
import { validateAdminSession } from '../../lib/auth';

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  try {
    const isAuthed = validateAdminSession(request);
    // Hanya admin ber-token yang bisa meminta seluruh layanan termasuk yang nonaktif
    const includeInactive = isAuthed && url.searchParams.get('all') === 'true';
    const services = await getAllServices(includeInactive);
    return new Response(JSON.stringify({ success: true, data: services }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: 'Gagal mengambil daftar layanan' }), {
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

    if (!body.name || !body.price || !body.category) {
      return new Response(
        JSON.stringify({ success: false, error: 'Nama, kategori, dan harga paket layanan wajib diisi.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    let items: string[] = [];
    if (Array.isArray(body.includedItems)) {
      items = body.includedItems.map((i: string) => String(i).trim()).filter(Boolean);
    } else if (typeof body.includedItems === 'string') {
      items = body.includedItems.split(',').map((s: string) => s.trim()).filter(Boolean);
    }

    const newService = await createService({
      name: String(body.name).trim(),
      category: String(body.category).trim(),
      price: Number(body.price) || 0,
      pricePrefix: body.pricePrefix ? String(body.pricePrefix).trim() : undefined,
      duration: String(body.duration || '60 Menit').trim(),
      description: String(body.description || '').trim(),
      includedItems: items.length > 0 ? items : ['Pemeriksaan & Alat Steril'],
      icon: String(body.icon || 'activity').trim(),
      imageUrl: body.imageUrl ? String(body.imageUrl).trim() : '',
      isActive: body.isActive !== false,
    });

    return new Response(JSON.stringify({ success: true, data: newService }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('API Error create service:', error);
    return new Response(JSON.stringify({ success: false, error: 'Gagal menambahkan layanan medis' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
