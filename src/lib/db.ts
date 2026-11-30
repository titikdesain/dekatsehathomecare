import fs from 'node:fs';
import path from 'node:path';
import {
  isNeonConfigured,
  ensureNeonTables,
  neonGetSettings,
  neonUpdateSettings,
  neonGetServices,
  neonSaveService,
  neonDeleteService,
  neonGetStaff,
  neonSaveStaff,
  neonDeleteStaff,
  neonGetBookings,
  neonGetBookingById,
  neonSaveBooking,
} from './neon';

export interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
  pricePrefix?: string;
  duration: string;
  description: string;
  includedItems: string[];
  icon: string;
  imageUrl?: string;
  isActive: boolean;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  phone: string;
  status: 'Tersedia' | 'Sedang Bertugas' | 'Libur';
}

export interface VitalSigns {
  bloodPressure: string;
  heartRate: number;
  temperature: number;
  spO2: number;
}

export type BookingStatus = 'Menunggu' | 'Ditugaskan' | 'Menuju Lokasi' | 'Tindakan' | 'Selesai' | 'Batal';

export interface Booking {
  id: string;
  patientName: string;
  patientAge: number;
  patientPhone: string;
  patientAddress: string;
  landmark: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  bookingDate: string;
  bookingTime: string;
  medicalNotes: string;
  allergies: string;
  status: BookingStatus;
  assignedStaffId: string | null;
  assignedStaffName: string | null;
  vitalSigns: VitalSigns | null;
  clinicalNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface HeroSettings {
  badge: string;
  headlinePrefix?: string;
  headlineAccent?: string;
  headline: string;
  subheadline: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
}

export interface WebImages {
  heroImage: string;
  aboutImage1: string;
  aboutImage2: string;
  missionImage: string;
  contactImage: string;
}

export interface Settings {
  siteName: string;
  siteSubtitle?: string;
  logoUrl?: string;
  tagline: string;
  hotline: string;
  serviceHours: string;
  clinicAddress?: string;
  googleMapsEmbedUrl?: string;
  googleMapsLink?: string;
  coverageAreaText?: string;
  homeVisitNote?: string;
  medicalAssessmentNote?: string;
  adminPin: string;
  hero: HeroSettings;
  images: WebImages;
}

export interface DatabaseSchema {
  services: Service[];
  staff: Staff[];
  bookings: Booking[];
  settings?: Settings;
}

const DB_PATH = path.resolve(process.cwd(), 'src/data/db.json');

export const DEFAULT_IMAGES: WebImages = {
  heroImage: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1200&q=80',
  aboutImage1: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
  aboutImage2: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
  missionImage: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=800&q=80',
  contactImage: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
};

export const DEFAULT_SETTINGS: Settings = {
  siteName: 'Dekat Sehat Home Care',
  siteSubtitle: 'Layanan Medis & Perawat ke Rumah',
  logoUrl: '/images/logo.png',
  tagline: 'Layanan Medis & Perawat Profesional ke Rumah Anda',
  hotline: '081234567890',
  serviceHours: 'Setiap Hari (06:00 - 22:00 WIB)',
  clinicAddress: 'Jl. Mawar Medika No. 18, Jakarta Selatan',
  googleMapsEmbedUrl: 'https://maps.google.com/maps?q=Jl.%20Mawar%20Medika%20No.%2018%2C%20Jakarta%20Selatan&t=&z=15&ie=UTF8&iwloc=&output=embed',
  googleMapsLink: 'https://www.google.com/maps/search/?api=1&query=Jl.+Mawar+Medika+No.+18,+Jakarta+Selatan',
  coverageAreaText: 'Wilayah Jangkauan Home Care Jabodetabek',
  adminPin: '748596',
  hero: {
    badge: 'Layanan Home Care Medis Bersertifikasi Resmi',
    headlinePrefix: 'Dekat Sehat,',
    headlineAccent: 'Keluarga Tenang',
    headline: 'Dekat Sehat, Keluarga Tenang',
    subheadline: 'Kami menghadirkan pelayanan kesehatan dan pendampingan medis profesional, penuh kasih, dan higienis langsung ke kenyamanan rumah Anda.',
    stat1Value: '100%',
    stat1Label: 'Nakes Memiliki STR Resmi',
    stat2Value: '1.200+',
    stat2Label: 'Tindakan Home Care Berhasil',
    stat3Value: '< 30 Mnt',
    stat3Label: 'Respons Cepat Disposisi',
  },
  images: DEFAULT_IMAGES,
};

// Helper to get formatted current datetime
export function getCurrentDateTime(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = now.getFullYear();
  const month = pad(now.getMonth() + 1);
  const day = pad(now.getDate());
  const hours = pad(now.getHours());
  const mins = pad(now.getMinutes());
  const secs = pad(now.getSeconds());
  return `${year}-${month}-${day} ${hours}:${mins}:${secs}`;
}

// High-Speed In-Memory RAM Cache Engine
let memoryCache: DatabaseSchema | null = null;
let lastMtime: number = 0;

export function readDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const defaultData: DatabaseSchema = {
        services: [],
        staff: [],
        bookings: [],
        settings: DEFAULT_SETTINGS,
      };
      fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
      fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2), 'utf-8');
      memoryCache = defaultData;
      lastMtime = fs.statSync(DB_PATH).mtimeMs;
      return defaultData;
    }

    // Fast Path: Cek timestamp mtime file. Jika belum berubah, return memory cache instan (0.01ms)
    const stats = fs.statSync(DB_PATH);
    if (memoryCache && stats.mtimeMs <= lastMtime) {
      return memoryCache;
    }

    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const data: DatabaseSchema = JSON.parse(raw);
    if (!data.settings) {
      data.settings = DEFAULT_SETTINGS;
    }
    memoryCache = data;
    lastMtime = stats.mtimeMs;
    return data;
  } catch (error) {
    console.error('Error reading database:', error);
    if (memoryCache) return memoryCache;
    return { services: [], staff: [], bookings: [], settings: DEFAULT_SETTINGS };
  }
}

export function writeDatabase(data: DatabaseSchema): boolean {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    const tempPath = `${DB_PATH}.tmp.${Date.now()}`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempPath, DB_PATH);
    // Sinkronisasi memori instan
    memoryCache = data;
    try {
      lastMtime = fs.statSync(DB_PATH).mtimeMs;
    } catch {
      lastMtime = Date.now();
    }
    return true;
  } catch (error) {
    console.error('Error writing database:', error);
    return false;
  }
}

// Inisialisasi otomatis jika Neon terhubung
let neonInitPromise: Promise<void> | null = null;
async function checkNeonInit() {
  if (isNeonConfigured() && !neonInitPromise) {
    const local = readDatabase();
    neonInitPromise = ensureNeonTables(local);
  }
  if (neonInitPromise) {
    await neonInitPromise;
  }
}

// ZettBOT Standard Sequential ID: HC-YYYYMM-XXX
export function generateBookingId(existingBookings: Booking[]): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const period = `${year}${month}`;
  const prefix = `HC-${period}-`;

  let maxSeq = 0;
  for (const b of existingBookings) {
    if (b.id && b.id.startsWith(prefix)) {
      const seqStr = b.id.slice(prefix.length);
      const seqNum = parseInt(seqStr, 10);
      if (!isNaN(seqNum) && seqNum > maxSeq) {
        maxSeq = seqNum;
      }
    }
  }

  const nextSeq = String(maxSeq + 1).padStart(3, '0');
  return `${prefix}${nextSeq}`;
}

// SETTINGS CRUD (Dual-Engine)
export async function getSettings(): Promise<Settings> {
  let settings: Settings;
  if (isNeonConfigured()) {
    await checkNeonInit();
    const localFallback = readDatabase().settings || DEFAULT_SETTINGS;
    settings = await neonGetSettings(localFallback);
  } else {
    const db = readDatabase();
    settings = db.settings || DEFAULT_SETTINGS;
  }
  // Patenkan logo resmi klinik ke /images/logo.png
  settings.logoUrl = '/images/logo.png';
  return settings;
}

export async function updateSettings(updates: Partial<Settings>): Promise<Settings> {
  const current = await getSettings();
  const updated: Settings = {
    ...current,
    ...updates,
    logoUrl: '/images/logo.png', // Terkunci paten
    hero: {
      ...current.hero,
      ...(updates.hero || {}),
    },
    images: {
      ...(current.images || DEFAULT_IMAGES),
      ...(updates.images || {}),
    },
  };

  if (isNeonConfigured()) {
    await checkNeonInit();
    await neonUpdateSettings(updated);
  }

  // Tetap sinkronkan ke lokal disk jika memungkinkan
  try {
    const db = readDatabase();
    db.settings = updated;
    writeDatabase(db);
  } catch {}

  return updated;
}

// SERVICES CRUD (Dual-Engine)
export async function getAllServices(includeInactive: boolean = false): Promise<Service[]> {
  if (isNeonConfigured()) {
    await checkNeonInit();
    const services = await neonGetServices();
    if (includeInactive) return services;
    return services.filter((s) => s.isActive);
  }
  const db = readDatabase();
  if (includeInactive) return db.services;
  return db.services.filter((s) => s.isActive);
}

export async function createService(input: Omit<Service, 'id'>): Promise<Service> {
  const allServices = await getAllServices(true);
  const nextNumber = allServices.length + 1;
  const id = `SRV-${String(nextNumber).padStart(3, '0')}`;

  const newService: Service = {
    ...input,
    id,
    isActive: true,
  };

  if (isNeonConfigured()) {
    await checkNeonInit();
    await neonSaveService(newService);
  }

  try {
    const db = readDatabase();
    db.services.push(newService);
    writeDatabase(db);
  } catch {}

  return newService;
}

export async function updateService(id: string, updates: Partial<Service>): Promise<Service | null> {
  const allServices = await getAllServices(true);
  const current = allServices.find((s) => s.id === id);
  if (!current) return null;

  const updated: Service = {
    ...current,
    ...updates,
    id: current.id,
  };

  if (isNeonConfigured()) {
    await checkNeonInit();
    await neonSaveService(updated);
  }

  try {
    const db = readDatabase();
    const index = db.services.findIndex((s) => s.id === id);
    if (index !== -1) {
      db.services[index] = updated;
      writeDatabase(db);
    }
  } catch {}

  return updated;
}

export async function deleteService(id: string): Promise<boolean> {
  if (isNeonConfigured()) {
    await checkNeonInit();
    await neonDeleteService(id);
  }

  try {
    const db = readDatabase();
    const index = db.services.findIndex((s) => s.id === id);
    if (index !== -1) {
      db.services.splice(index, 1);
      writeDatabase(db);
    }
  } catch {}

  return true;
}

// STAFF CRUD (Dual-Engine)
export async function getAllStaff(): Promise<Staff[]> {
  if (isNeonConfigured()) {
    await checkNeonInit();
    return await neonGetStaff();
  }
  const db = readDatabase();
  return db.staff;
}

export async function createStaff(input: Omit<Staff, 'id'>): Promise<Staff> {
  const allStaff = await getAllStaff();
  const nextNumber = allStaff.length + 1;
  const id = `STF-${String(nextNumber).padStart(3, '0')}`;

  const newStaff: Staff = {
    ...input,
    id,
  };

  if (isNeonConfigured()) {
    await checkNeonInit();
    await neonSaveStaff(newStaff);
  }

  try {
    const db = readDatabase();
    db.staff.push(newStaff);
    writeDatabase(db);
  } catch {}

  return newStaff;
}

export async function updateStaff(id: string, updates: Partial<Staff>): Promise<Staff | null> {
  const allStaff = await getAllStaff();
  const current = allStaff.find((st) => st.id === id);
  if (!current) return null;

  const updated: Staff = {
    ...current,
    ...updates,
    id: current.id,
  };

  if (isNeonConfigured()) {
    await checkNeonInit();
    await neonSaveStaff(updated);
  }

  try {
    const db = readDatabase();
    const index = db.staff.findIndex((st) => st.id === id);
    if (index !== -1) {
      db.staff[index] = updated;
      writeDatabase(db);
    }
  } catch {}

  return updated;
}

export async function deleteStaff(id: string): Promise<boolean> {
  if (isNeonConfigured()) {
    await checkNeonInit();
    await neonDeleteStaff(id);
  }

  try {
    const db = readDatabase();
    const index = db.staff.findIndex((st) => st.id === id);
    if (index !== -1) {
      db.staff.splice(index, 1);
      writeDatabase(db);
    }
  } catch {}

  return true;
}

// BOOKINGS CRUD (Dual-Engine)
export async function getAllBookings(filter?: { status?: string; search?: string; phone?: string }): Promise<Booking[]> {
  let list: Booking[] = [];
  if (isNeonConfigured()) {
    await checkNeonInit();
    list = await neonGetBookings();
  } else {
    const db = readDatabase();
    list = db.bookings;
  }

  if (filter?.status && filter.status !== 'all') {
    list = list.filter((b) => b.status === filter.status);
  }

  if (filter?.phone) {
    const cleanPhone = filter.phone.replace(/[^0-9]/g, '');
    list = list.filter((b) => b.patientPhone.replace(/[^0-9]/g, '').includes(cleanPhone));
  }

  if (filter?.search) {
    const q = filter.search.toLowerCase();
    list = list.filter(
      (b) =>
        b.id.toLowerCase().includes(q) ||
        b.patientName.toLowerCase().includes(q) ||
        b.patientPhone.includes(q) ||
        b.serviceName.toLowerCase().includes(q) ||
        (b.assignedStaffName && b.assignedStaffName.toLowerCase().includes(q))
    );
  }

  return list.sort((a, b) => b.id.localeCompare(a.id));
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function getPaginatedBookings(filter?: {
  status?: string;
  search?: string;
  phone?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResult<Booking>> {
  const all = await getAllBookings(filter);
  const total = all.length;
  const page = Math.max(1, Number(filter?.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(filter?.limit) || 10));
  const totalPages = Math.ceil(total / limit) || 1;
  const startIndex = (page - 1) * limit;
  const data = all.slice(startIndex, startIndex + limit);

  return {
    data,
    total,
    page,
    limit,
    totalPages,
  };
}

export async function getBookingById(id: string): Promise<Booking | null> {
  if (isNeonConfigured()) {
    await checkNeonInit();
    return await neonGetBookingById(id);
  }
  const db = readDatabase();
  return db.bookings.find((b) => b.id.toUpperCase() === id.toUpperCase()) || null;
}

export async function createNewBooking(input: Omit<Booking, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'assignedStaffId' | 'assignedStaffName' | 'vitalSigns' | 'clinicalNotes'>): Promise<Booking> {
  const allBookings = await getAllBookings();
  const id = generateBookingId(allBookings);
  const now = getCurrentDateTime();

  const newBooking: Booking = {
    ...input,
    id,
    status: 'Menunggu',
    assignedStaffId: null,
    assignedStaffName: null,
    vitalSigns: null,
    clinicalNotes: null,
    createdAt: now,
    updatedAt: now,
  };

  if (isNeonConfigured()) {
    await checkNeonInit();
    await neonSaveBooking(newBooking);
  }

  try {
    const db = readDatabase();
    db.bookings.unshift(newBooking);
    writeDatabase(db);
  } catch {}

  return newBooking;
}

export async function updateBooking(id: string, updates: Partial<Booking>): Promise<Booking | null> {
  const existing = await getBookingById(id);
  if (!existing) return null;

  const updated: Booking = {
    ...existing,
    ...updates,
    id: existing.id,
    updatedAt: getCurrentDateTime(),
  };

  if (isNeonConfigured()) {
    await checkNeonInit();
    await neonSaveBooking(updated);
  }

  try {
    const db = readDatabase();
    const index = db.bookings.findIndex((b) => b.id.toUpperCase() === id.toUpperCase());
    if (index !== -1) {
      db.bookings[index] = updated;
      writeDatabase(db);
    }
  } catch {}

  return updated;
}
