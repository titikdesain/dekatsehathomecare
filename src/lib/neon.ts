import { neon } from '@neondatabase/serverless';
import type { DatabaseSchema, Service, Staff, Booking, Settings } from './db';

// Cache database connection client
let cachedSql: any = null;
let initialized = false;

// Helper to get Neon connection URL across all standard Vercel variable variations
export function getNeonDatabaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.STORAGE_URL ||
    process.env.STORAGE_DATABASE_URL ||
    process.env.STORAGE_POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL
  );
}

export function isNeonConfigured(): boolean {
  const url = getNeonDatabaseUrl();
  return typeof url === 'string' && url.trim().length > 0 && url.startsWith('postgres');
}

export function getNeonSql() {
  if (!isNeonConfigured()) return null;
  if (!cachedSql) {
    const url = getNeonDatabaseUrl()!;
    cachedSql = neon(url);
  }
  return cachedSql;
}

/**
 * Otomatis membuat tabel dan skema jika belum ada di database Neon.
 * Serta melakukan auto-seed data awal jika tabel masih kosong.
 */
export async function ensureNeonTables(initialData: DatabaseSchema) {
  const sql = getNeonSql();
  if (!sql || initialized) return;

  try {
    // 1. Buat Tabel Services
    await sql`
      CREATE TABLE IF NOT EXISTS dekat_services (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        price INT NOT NULL,
        price_prefix VARCHAR(50),
        duration VARCHAR(100),
        description TEXT,
        included_items JSONB DEFAULT '[]'::jsonb,
        icon VARCHAR(100),
        image_url TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    try {
      await sql`ALTER TABLE dekat_services ADD COLUMN IF NOT EXISTS price_prefix VARCHAR(50);`;
    } catch {}

    // 2. Buat Tabel Staff
    await sql`
      CREATE TABLE IF NOT EXISTS dekat_staff (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(100) NOT NULL,
        phone VARCHAR(50),
        status VARCHAR(50) DEFAULT 'Tersedia',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;

    // 3. Buat Tabel Bookings
    await sql`
      CREATE TABLE IF NOT EXISTS dekat_bookings (
        id VARCHAR(64) PRIMARY KEY,
        patient_name VARCHAR(255) NOT NULL,
        patient_age INT,
        patient_phone VARCHAR(50) NOT NULL,
        patient_address TEXT NOT NULL,
        landmark TEXT,
        service_id VARCHAR(64) NOT NULL,
        service_name VARCHAR(255) NOT NULL,
        service_price INT NOT NULL,
        booking_date VARCHAR(50) NOT NULL,
        booking_time VARCHAR(50) NOT NULL,
        medical_notes TEXT,
        allergies TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'Menunggu',
        assigned_staff_id VARCHAR(64),
        assigned_staff_name VARCHAR(255),
        vital_signs JSONB,
        clinical_notes TEXT,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL
      );
    `;

    // 4. Buat Tabel Settings
    await sql`
      CREATE TABLE IF NOT EXISTS dekat_settings (
        id VARCHAR(64) PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;

    // Auto-Seed Services jika kosong
    const serviceRows = await sql`SELECT count(*) as count FROM dekat_services`;
    if (Number(serviceRows[0]?.count || 0) === 0 && initialData.services.length > 0) {
      for (const s of initialData.services) {
        await sql`
          INSERT INTO dekat_services (id, name, category, price, duration, description, included_items, icon, image_url, is_active)
          VALUES (${s.id}, ${s.name}, ${s.category}, ${s.price}, ${s.duration}, ${s.description}, ${JSON.stringify(s.includedItems || [])}::jsonb, ${s.icon}, ${s.imageUrl || ''}, ${s.isActive})
          ON CONFLICT (id) DO NOTHING;
        `;
      }
    }

    // Auto-Seed Staff jika kosong
    const staffRows = await sql`SELECT count(*) as count FROM dekat_staff`;
    if (Number(staffRows[0]?.count || 0) === 0 && initialData.staff.length > 0) {
      for (const st of initialData.staff) {
        await sql`
          INSERT INTO dekat_staff (id, name, role, phone, status)
          VALUES (${st.id}, ${st.name}, ${st.role}, ${st.phone}, ${st.status})
          ON CONFLICT (id) DO NOTHING;
        `;
      }
    }

    // Auto-Seed Settings jika kosong
    const settingRows = await sql`SELECT count(*) as count FROM dekat_settings WHERE id = 'app_settings'`;
    if (Number(settingRows[0]?.count || 0) === 0 && initialData.settings) {
      await sql`
        INSERT INTO dekat_settings (id, data)
        VALUES ('app_settings', ${JSON.stringify(initialData.settings)}::jsonb)
        ON CONFLICT (id) DO UPDATE SET data = ${JSON.stringify(initialData.settings)}::jsonb;
      `;
    }

    // Auto-Seed Bookings awal jika ada
    const bookingRows = await sql`SELECT count(*) as count FROM dekat_bookings`;
    if (Number(bookingRows[0]?.count || 0) === 0 && initialData.bookings.length > 0) {
      for (const b of initialData.bookings) {
        await sql`
          INSERT INTO dekat_bookings (
            id, patient_name, patient_age, patient_phone, patient_address, landmark,
            service_id, service_name, service_price, booking_date, booking_time,
            medical_notes, allergies, status, assigned_staff_id, assigned_staff_name,
            vital_signs, clinical_notes, created_at, updated_at
          ) VALUES (
            ${b.id}, ${b.patientName}, ${b.patientAge}, ${b.patientPhone}, ${b.patientAddress}, ${b.landmark || ''},
            ${b.serviceId}, ${b.serviceName}, ${b.servicePrice}, ${b.bookingDate}, ${b.bookingTime},
            ${b.medicalNotes || ''}, ${b.allergies || ''}, ${b.status}, ${b.assignedStaffId || null}, ${b.assignedStaffName || null},
            ${b.vitalSigns ? JSON.stringify(b.vitalSigns) : null}::jsonb, ${b.clinicalNotes || null}, ${b.createdAt}, ${b.updatedAt}
          ) ON CONFLICT (id) DO NOTHING;
        `;
      }
    }

    initialized = true;
    console.log('[Neon PostgreSQL] Skema tabel dan auto-seed berhasil disinkronkan.');
  } catch (error) {
    console.error('[Neon PostgreSQL] Error inisialisasi tabel:', error);
  }
}

// ==========================================
// OPERASI SETTINGS
// ==========================================
export async function neonGetSettings(fallback: Settings): Promise<Settings> {
  const sql = getNeonSql();
  if (!sql) return fallback;
  try {
    const rows = await sql`SELECT data FROM dekat_settings WHERE id = 'app_settings' LIMIT 1;`;
    if (rows.length > 0 && rows[0].data) {
      const d = rows[0].data;
      const parsed = typeof d === 'string' ? JSON.parse(d) : d;
      return {
        ...fallback,
        ...parsed,
        hero: {
          ...fallback.hero,
          ...(parsed.hero || {}),
        },
        images: {
          ...fallback.images,
          ...(parsed.images || {}),
        },
        logoUrl: '/images/logo.png', // Terkunci paten
      };
    }
    return fallback;
  } catch (err) {
    console.error('[Neon] Error getSettings:', err);
    return fallback;
  }
}

export async function neonUpdateSettings(newSettings: Settings): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql) return false;
  try {
    await sql`
      INSERT INTO dekat_settings (id, data, updated_at)
      VALUES ('app_settings', ${JSON.stringify(newSettings)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET data = ${JSON.stringify(newSettings)}::jsonb, updated_at = NOW();
    `;
    return true;
  } catch (err) {
    console.error('[Neon] Error updateSettings:', err);
    return false;
  }
}

// ==========================================
// OPERASI SERVICES
// ==========================================
export async function neonGetServices(): Promise<Service[]> {
  const sql = getNeonSql();
  if (!sql) return [];
  try {
    const rows = await sql`SELECT * FROM dekat_services ORDER BY id ASC;`;
    return rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      price: Number(r.price),
      pricePrefix: r.price_prefix || undefined,
      duration: r.duration,
      description: r.description,
      includedItems: Array.isArray(r.included_items) ? r.included_items : (typeof r.included_items === 'string' ? JSON.parse(r.included_items) : []),
      icon: r.icon,
      imageUrl: r.image_url || undefined,
      isActive: Boolean(r.is_active),
    }));
  } catch (err) {
    console.error('[Neon] Error neonGetServices:', err);
    return [];
  }
}

export async function neonSaveService(service: Service): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql) return false;
  try {
    await sql`
      INSERT INTO dekat_services (id, name, category, price, price_prefix, duration, description, included_items, icon, image_url, is_active)
      VALUES (
        ${service.id}, ${service.name}, ${service.category}, ${service.price}, ${service.pricePrefix || null},
        ${service.duration}, ${service.description}, ${JSON.stringify(service.includedItems || [])}::jsonb,
        ${service.icon}, ${service.imageUrl || ''}, ${service.isActive}
      )
      ON CONFLICT (id) DO UPDATE SET
        name = ${service.name},
        category = ${service.category},
        price = ${service.price},
        price_prefix = ${service.pricePrefix || null},
        duration = ${service.duration},
        description = ${service.description},
        included_items = ${JSON.stringify(service.includedItems || [])}::jsonb,
        icon = ${service.icon},
        image_url = ${service.imageUrl || ''},
        is_active = ${service.isActive};
    `;
    return true;
  } catch (err) {
    console.error('[Neon] Error neonSaveService:', err);
    return false;
  }
}

export async function neonDeleteService(id: string): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql) return false;
  try {
    await sql`DELETE FROM dekat_services WHERE id = ${id};`;
    return true;
  } catch (err) {
    console.error('[Neon] Error neonDeleteService:', err);
    return false;
  }
}

// ==========================================
// OPERASI STAFF
// ==========================================
export async function neonGetStaff(): Promise<Staff[]> {
  const sql = getNeonSql();
  if (!sql) return [];
  try {
    const rows = await sql`SELECT * FROM dekat_staff ORDER BY id ASC;`;
    return rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      role: r.role,
      phone: r.phone,
      status: r.status as Staff['status'],
    }));
  } catch (err) {
    console.error('[Neon] Error neonGetStaff:', err);
    return [];
  }
}

export async function neonSaveStaff(staff: Staff): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql) return false;
  try {
    await sql`
      INSERT INTO dekat_staff (id, name, role, phone, status)
      VALUES (${staff.id}, ${staff.name}, ${staff.role}, ${staff.phone}, ${staff.status})
      ON CONFLICT (id) DO UPDATE SET
        name = ${staff.name},
        role = ${staff.role},
        phone = ${staff.phone},
        status = ${staff.status};
    `;
    return true;
  } catch (err) {
    console.error('[Neon] Error neonSaveStaff:', err);
    return false;
  }
}

export async function neonDeleteStaff(id: string): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql) return false;
  try {
    await sql`DELETE FROM dekat_staff WHERE id = ${id};`;
    return true;
  } catch (err) {
    console.error('[Neon] Error neonDeleteStaff:', err);
    return false;
  }
}

// ==========================================
// OPERASI BOOKINGS
// ==========================================
export async function neonGetBookings(): Promise<Booking[]> {
  const sql = getNeonSql();
  if (!sql) return [];
  try {
    const rows = await sql`SELECT * FROM dekat_bookings ORDER BY created_at DESC;`;
    return rows.map(mapBookingRow);
  } catch (err) {
    console.error('[Neon] Error neonGetBookings:', err);
    return [];
  }
}

export async function neonGetBookingById(id: string): Promise<Booking | null> {
  const sql = getNeonSql();
  if (!sql) return null;
  try {
    const rows = await sql`SELECT * FROM dekat_bookings WHERE id = ${id} LIMIT 1;`;
    if (rows.length === 0) return null;
    return mapBookingRow(rows[0]);
  } catch (err) {
    console.error('[Neon] Error neonGetBookingById:', err);
    return null;
  }
}

export async function neonSaveBooking(booking: Booking): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql) return false;
  try {
    await sql`
      INSERT INTO dekat_bookings (
        id, patient_name, patient_age, patient_phone, patient_address, landmark,
        service_id, service_name, service_price, booking_date, booking_time,
        medical_notes, allergies, status, assigned_staff_id, assigned_staff_name,
        vital_signs, clinical_notes, created_at, updated_at
      ) VALUES (
        ${booking.id}, ${booking.patientName}, ${booking.patientAge}, ${booking.patientPhone}, ${booking.patientAddress}, ${booking.landmark || ''},
        ${booking.serviceId}, ${booking.serviceName}, ${booking.servicePrice}, ${booking.bookingDate}, ${booking.bookingTime},
        ${booking.medicalNotes || ''}, ${booking.allergies || ''}, ${booking.status}, ${booking.assignedStaffId || null}, ${booking.assignedStaffName || null},
        ${booking.vitalSigns ? JSON.stringify(booking.vitalSigns) : null}::jsonb, ${booking.clinicalNotes || null}, ${booking.createdAt}, ${booking.updatedAt}
      )
      ON CONFLICT (id) DO UPDATE SET
        patient_name = ${booking.patientName},
        patient_age = ${booking.patientAge},
        patient_phone = ${booking.patientPhone},
        patient_address = ${booking.patientAddress},
        landmark = ${booking.landmark || ''},
        service_id = ${booking.serviceId},
        service_name = ${booking.serviceName},
        service_price = ${booking.servicePrice},
        booking_date = ${booking.bookingDate},
        booking_time = ${booking.bookingTime},
        medical_notes = ${booking.medicalNotes || ''},
        allergies = ${booking.allergies || ''},
        status = ${booking.status},
        assigned_staff_id = ${booking.assignedStaffId || null},
        assigned_staff_name = ${booking.assignedStaffName || null},
        vital_signs = ${booking.vitalSigns ? JSON.stringify(booking.vitalSigns) : null}::jsonb,
        clinical_notes = ${booking.clinicalNotes || null},
        updated_at = ${booking.updatedAt};
    `;
    return true;
  } catch (err) {
    console.error('[Neon] Error neonSaveBooking:', err);
    return false;
  }
}

function mapBookingRow(r: any): Booking {
  let vitalSigns = null;
  if (r.vital_signs) {
    vitalSigns = typeof r.vital_signs === 'string' ? JSON.parse(r.vital_signs) : r.vital_signs;
  }
  return {
    id: r.id,
    patientName: r.patient_name,
    patientAge: Number(r.patient_age),
    patientPhone: r.patient_phone,
    patientAddress: r.patient_address,
    landmark: r.landmark || '',
    serviceId: r.service_id,
    serviceName: r.service_name,
    servicePrice: Number(r.service_price),
    bookingDate: r.booking_date,
    bookingTime: r.booking_time,
    medicalNotes: r.medical_notes || '',
    allergies: r.allergies || '',
    status: r.status,
    assignedStaffId: r.assigned_staff_id || null,
    assignedStaffName: r.assigned_staff_name || null,
    vitalSigns,
    clinicalNotes: r.clinical_notes || null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}
