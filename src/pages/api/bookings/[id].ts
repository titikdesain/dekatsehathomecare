import type { APIRoute } from 'astro';
import { getBookingById, updateBooking, getAllStaff } from '../../../lib/db';
import { validateAdminSession } from '../../../lib/auth';

export const prerender = false;

export const GET: APIRoute = async ({ params, request }) => {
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

  const booking = await getBookingById(id);
  if (!booking) {
    return new Response(JSON.stringify({ success: false, error: 'Data reservasi tidak ditemukan' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ success: true, data: booking }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    },
  });
};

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
    const existing = await getBookingById(id);
    if (!existing) {
      return new Response(JSON.stringify({ success: false, error: 'Data reservasi tidak ditemukan' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const updates: Record<string, any> = {};

    // Penugasan Nakes
    if (body.assignedStaffId !== undefined) {
      if (body.assignedStaffId) {
        const staffList = await getAllStaff();
        const staff = staffList.find((s) => s.id === body.assignedStaffId);
        if (staff) {
          updates.assignedStaffId = staff.id;
          updates.assignedStaffName = staff.name;
          if (existing.status === 'Menunggu') {
            updates.status = 'Ditugaskan';
          }
        }
      } else {
        updates.assignedStaffId = null;
        updates.assignedStaffName = null;
      }
    }

    // Pembaruan Status Kunjungan
    if (body.status && ['Menunggu', 'Ditugaskan', 'Menuju Lokasi', 'Tindakan', 'Selesai', 'Batal'].includes(body.status)) {
      updates.status = body.status;
    }

    // Input Tanda Vital
    if (body.vitalSigns) {
      updates.vitalSigns = {
        bloodPressure: String(body.vitalSigns.bloodPressure || '').trim(),
        heartRate: Number(body.vitalSigns.heartRate) || 0,
        temperature: Number(body.vitalSigns.temperature) || 0,
        spO2: Number(body.vitalSigns.spO2) || 0,
      };
    }

    // Catatan Klinis / Tindakan Medis
    if (body.clinicalNotes !== undefined) {
      updates.clinicalNotes = String(body.clinicalNotes || '').trim();
    }

    const updated = await updateBooking(id, updates);
    return new Response(JSON.stringify({ success: true, data: updated }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error) {
    console.error('API Error update booking:', error);
    return new Response(JSON.stringify({ success: false, error: 'Gagal memperbarui reservasi' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
