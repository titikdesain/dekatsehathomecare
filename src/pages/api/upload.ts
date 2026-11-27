import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { validateAdminSession } from '../../lib/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  if (!validateAdminSession(request)) {
    return new Response(
      JSON.stringify({ success: false, error: 'Akses ditolak: Anda tidak memiliki sesi pengelola yang sah.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const contentType = request.headers.get('content-type') || '';
    const uploadsDir = path.resolve(process.cwd(), 'public/uploads');

    let canWriteFs = true;
    try {
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
    } catch {
      canWriteFs = false;
    }

    // Skenario 1: FormData (multipart file upload)
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;

      if (!file) {
        return new Response(
          JSON.stringify({ success: false, error: 'Tidak ada berkas yang diunggah' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      // Validasi ekstensi & mime-type
      const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif'];
      if (!validTypes.includes(file.type) && !file.name.match(/\.(png|jpg|jpeg|svg|webp|gif)$/i)) {
        return new Response(
          JSON.stringify({ success: false, error: 'Format berkas tidak didukung. Harap unggah PNG, JPG, WebP, atau SVG.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const ext = path.extname(file.name) || '.png';
      const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_').toLowerCase();
      const filename = `img_${Date.now()}_${safeName}`;
      const fullPath = path.join(uploadsDir, filename);

      let fileUrl = `data:${file.type || 'image/png'};base64,${buffer.toString('base64')}`;
      if (canWriteFs) {
        try {
          fs.writeFileSync(fullPath, buffer);
          fileUrl = `/uploads/${filename}`;
        } catch {
          // Tetap gunakan Data URL jika penulisan disk gagal
        }
      }

      return new Response(
        JSON.stringify({
          success: true,
          url: fileUrl,
          filename,
          size: file.size,
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Skenario 2: JSON Payload (Base64 Data URL)
    if (contentType.includes('application/json')) {
      const body = await request.json();
      const { data, filename: originalName } = body;

      if (!data || typeof data !== 'string' || !data.startsWith('data:image/')) {
        return new Response(
          JSON.stringify({ success: false, error: 'Format data gambar Base64 tidak valid' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const matches = data.match(/^data:image\/([a-zA-Z+]+);base64,(.+)$/);
      if (!matches) {
        return new Response(
          JSON.stringify({ success: false, error: 'Gagal membedah string Base64 gambar' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const ext = matches[1] === 'svg+xml' ? 'svg' : matches[1];
      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, 'base64');

      const safeName = (originalName || 'upload').replace(/[^a-zA-Z0-9.-]/g, '_').toLowerCase();
      const filename = `img_${Date.now()}_${safeName}.${ext}`;
      const fullPath = path.join(uploadsDir, filename);

      let fileUrl = data;
      if (canWriteFs) {
        try {
          fs.writeFileSync(fullPath, buffer);
          fileUrl = `/uploads/${filename}`;
        } catch {
          // Tetap gunakan Data URL jika penulisan disk gagal
        }
      }

      return new Response(
        JSON.stringify({
          success: true,
          url: fileUrl,
          filename,
          size: buffer.length,
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: 'Content-Type tidak didukung' }),
      { status: 415, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Terjadi kesalahan saat mengunggah' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
