import type { APIRoute } from 'astro';
import { getAllBookings, getPaginatedBookings, createNewBooking, getAllServices } from '../../lib/db';
import { validateAdminSession } from '../../lib/auth';

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  try {
    const isAuthed = validateAdminSession(request);
    const status = url.searchParams.get('status') || undefined;
    const search = url.searchParams.get('search') || undefined;
    const phone = url.searchParams.get('phone') || undefined;
    const pageParam = url.searchParams.get('page');
    const limitParam = url.searchParams.get('limit');

    // Jika bukan admin yang terautentikasi:
    if (!isAuthed) {
      // Pasien publik HANYA diizinkan melacak jika memberikan nomor HP atau ID reservasi spesifik
      const query = (phone || search || '').trim();
      if (!query || query.length < 4) {
        return new Response(
          JSON.stringify({
            success: false,
            error: 'Akses ditolak: Anda wajib menyertakan token otentikasi pengelola yang sah.',
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }

      // Ambil hanya data yang cocok dengan pelacakan pasien
      const bookings = await getAllBookings({ search: query });
      return new Response(JSON.stringify({ success: true, count: bookings.length, data: bookings }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      });
    }

    // Admin terautentikasi: Dukung query paginasi jika diminta
    if (pageParam !== null || limitParam !== null) {
      const page = Math.max(1, parseInt(pageParam || '1', 10));
      const limit = Math.max(1, Math.min(100, parseInt(limitParam || '10', 10)));
      const paginated = await getPaginatedBookings({ status, search, phone, page, limit });
      return new Response(
        JSON.stringify({
          success: true,
          count: paginated.data.length,
          total: paginated.total,
          page: paginated.page,
          limit: paginated.limit,
          totalPages: paginated.totalPages,
          data: paginated.data,
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          },
        }
      );
    }

    // Kembalikan data lengkap
    const bookings = await getAllBookings({ status, search, phone });
    return new Response(JSON.stringify({ success: true, count: bookings.length, total: bookings.length, data: bookings }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: 'Gagal memuat data reservasi' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();

    // Validasi esensial Fast Booking Publik
    if (!body.patientName || !body.patientPhone || !body.patientAddress || !body.serviceId || !body.bookingDate || !body.bookingTime) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Semua kolom wajib (Nama, WhatsApp, Alamat, Paket Layanan, Tanggal, Jam) harus diisi.',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Ambil info paket layanan
    const services = await getAllServices();
    const service = services.find((s) => s.id === body.serviceId);
    if (!service) {
      return new Response(JSON.stringify({ success: false, error: 'Paket layanan tidak valid.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const newBooking = await createNewBooking({
      patientName: String(body.patientName).trim(),
      patientAge: Number(body.patientAge) || 0,
      patientPhone: String(body.patientPhone).trim(),
      patientAddress: String(body.patientAddress).trim(),
      landmark: String(body.landmark || '').trim(),
      serviceId: service.id,
      serviceName: service.name,
      servicePrice: service.price,
      bookingDate: String(body.bookingDate).trim(),
      bookingTime: String(body.bookingTime).trim(),
      medicalNotes: String(body.medicalNotes || '').trim(),
      allergies: String(body.allergies || 'Tidak ada').trim(),
    });

    return new Response(JSON.stringify({ success: true, data: newBooking }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('API Error create booking:', error);
    return new Response(JSON.stringify({ success: false, error: 'Gagal memproses pemesanan layanan' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
