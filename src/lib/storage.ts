// Mengelola penyimpanan lokal browser serta validasi dan pencarian tamu maupun tujuan kunjungan.
import {
  APP_CONFIG,
  INITIAL_EMPLOYEES,
  INITIAL_GUESTS,
  INITIAL_VISITS,
  PUBLIC_SERVICES,
  WA_SURVEY_TEMPLATE,
  type EmployeeRecord,
  type GuestRecord,
  type ServiceCategoryId,
  type VisitRecord,
  type VisitType,
  type WaSurveyStatus,
} from '../config';
import {
  buildWhatsAppUrl,
  formatDateId,
  getWibDateKey,
  getWibHour,
  getWibMonthKey,
  isValidIndonesianPhone,
  normalizePhoneNumber,
} from './format';

export interface AppStorageData {
  guests: GuestRecord[];
  employees: EmployeeRecord[];
  visits: VisitRecord[];
  surveyUrl: string;
  adminPin: string;
}

export interface NewGuestFormInput {
  fullName: string;
  phoneNumber: string;
  address: string;
  organization: string;
}

export type NewGuestFieldName = keyof NewGuestFormInput;

export type NewGuestFormErrors = Partial<Record<NewGuestFieldName, string>>;

export interface StepTwoSelection {
  visitType: VisitType | null;
  employeeId: string | null;
  serviceCategory: ServiceCategoryId | null;
  appointmentNote: string;
}

export interface StepTwoErrors {
  visitType?: string;
  employeeId?: string;
  serviceCategory?: string;
  appointmentNote?: string;
}

const LEGACY_PLACEHOLDER_EMPLOYEE_IDS = new Set([
  'emp-1',
  'emp-2',
  'emp-3',
  'emp-4',
  'emp-5',
]);

function buildInitialData(): AppStorageData {
  return {
    guests: INITIAL_GUESTS.map((item) => ({ ...item })),
    employees: INITIAL_EMPLOYEES.map((item) => ({ ...item })),
    visits: INITIAL_VISITS.map((item) => ({ ...item })),
    surveyUrl: APP_CONFIG.defaultSurveyUrl,
    adminPin: APP_CONFIG.defaultAdminPin,
  };
}

function isLegacyPlaceholderEmployees(employees: EmployeeRecord[]): boolean {
  return (
    employees.length === 5 &&
    employees.every((employee) => LEGACY_PLACEHOLDER_EMPLOYEE_IDS.has(employee.id))
  );
}

/**
 * Membaca seluruh data aplikasi dari satu kunci localStorage dengan penanganan data kosong atau rusak.
 */
export function loadAppData(): AppStorageData {
  const fallback = buildInitialData();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(APP_CONFIG.storageKey);
    if (!raw) {
      saveAppData(fallback);
      return fallback;
    }

    const parsed = JSON.parse(raw) as Partial<AppStorageData> | null;
    if (!parsed || typeof parsed !== 'object') {
      saveAppData(fallback);
      return fallback;
    }

    const guests = Array.isArray(parsed.guests) ? parsed.guests : fallback.guests;
    const rawEmployees = Array.isArray(parsed.employees) ? parsed.employees : fallback.employees;
    const employees = isLegacyPlaceholderEmployees(rawEmployees)
      ? fallback.employees
      : rawEmployees;
    const rawVisits = Array.isArray(parsed.visits) ? parsed.visits : fallback.visits;
    const hasLegacyRegNumbers = rawVisits.some((visit) => !/^\d+$/.test(visit.registrationNumber));

    let visits = rawVisits.map((visit) =>
      visit.employeeId === 'emp-1' ? { ...visit, employeeId: 'emp-03' } : visit
    );

    if (hasLegacyRegNumbers) {
      const monthCounters = new Map<string, number>();
      const ascending = [...visits].sort((a, b) =>
        a.visitTimestamp.localeCompare(b.visitTimestamp)
      );
      const renumberedById = new Map<string, string>();
      for (const visit of ascending) {
        const monthKey = getWibMonthKey(visit.visitTimestamp);
        const nextSeq = (monthCounters.get(monthKey) ?? 0) + 1;
        monthCounters.set(monthKey, nextSeq);
        renumberedById.set(visit.id, String(nextSeq));
      }
      visits = visits.map((visit) => ({
        ...visit,
        registrationNumber: renumberedById.get(visit.id) ?? visit.registrationNumber,
      }));
    }

    const surveyUrl =
      typeof parsed.surveyUrl === 'string' && parsed.surveyUrl.trim()
        ? parsed.surveyUrl
        : fallback.surveyUrl;
    const adminPin =
      typeof parsed.adminPin === 'string' && parsed.adminPin.trim()
        ? parsed.adminPin
        : fallback.adminPin;

    const result = { guests, employees, visits, surveyUrl, adminPin };
    if (isLegacyPlaceholderEmployees(rawEmployees) || hasLegacyRegNumbers) {
      saveAppData(result);
    }
    return result;
  } catch {
    saveAppData(fallback);
    return fallback;
  }
}

/**
 * Menyimpan seluruh data aplikasi ke satu kunci localStorage.
 */
export function saveAppData(data: AppStorageData): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(data));
  } catch {
    // Abaikan jika penyimpanan browser penuh atau dibatasi mode privat.
  }
}

/**
 * Mencari data tamu berdasarkan nomor telepon yang sudah dinormalisasi.
 */
export function findGuestByPhone(guests: GuestRecord[], rawPhone: string): GuestRecord | null {
  const normalized = normalizePhoneNumber(rawPhone);
  if (!normalized) {
    return null;
  }
  return guests.find((guest) => guest.phoneNumber === normalized) ?? null;
}

/**
 * Memvalidasi input pencarian nomor telepon tamu terdaftar.
 */
export function validateSearchPhone(rawPhone: string): string | null {
  const trimmed = rawPhone.trim();
  if (!trimmed || !isValidIndonesianPhone(trimmed)) {
    return 'Masukkan nomor WhatsApp aktif yang valid, contoh: 081234567890.';
  }
  return null;
}

/**
 * Memvalidasi seluruh kolom formulir tamu baru dan mengembalikan daftar error per kolom.
 */
export function validateNewGuestForm(input: NewGuestFormInput): NewGuestFormErrors {
  const errors: NewGuestFormErrors = {};

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Masukkan nama lengkap Anda, contoh: Budi Santoso.';
  }

  if (!isValidIndonesianPhone(input.phoneNumber)) {
    errors.phoneNumber = 'Masukkan nomor WhatsApp aktif yang valid, contoh: 081234567890.';
  }

  if (input.address.trim().length < 3) {
    errors.address = 'Masukkan alamat atau domisili Anda, contoh: Bantul, DIY.';
  }

  if (input.organization.trim().length < 2) {
    errors.organization = 'Masukkan nama instansi atau perusahaan Anda, contoh: PT Maju Jaya.';
  }

  return errors;
}

/**
 * Membentuk objek GuestRecord baru dari formulir yang sudah tervalidasi.
 */
export function createGuestRecord(input: NewGuestFormInput): GuestRecord {
  return {
    id: `gst-${Date.now()}`,
    fullName: input.fullName.trim(),
    phoneNumber: normalizePhoneNumber(input.phoneNumber),
    address: input.address.trim(),
    organization: input.organization.trim(),
    createdAt: new Date().toISOString(),
  };
}

/**
 * Menyaring daftar pegawai yang berstatus aktif dan cocok dengan kata kunci pencarian.
 */
export function getActiveEmployees(
  employees: EmployeeRecord[],
  searchQuery = ''
): EmployeeRecord[] {
  const normalizedQuery = searchQuery.trim().toLowerCase().replace(/`/g, "'");
  return employees.filter((employee) => {
    if (!employee.isActive) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const nameNormalized = employee.name.toLowerCase().replace(/`/g, "'");
    const positionNormalized = employee.position.toLowerCase();
    return (
      nameNormalized.includes(normalizedQuery) ||
      positionNormalized.includes(normalizedQuery)
    );
  });
}

/**
 * Memvalidasi pilihan tujuan kunjungan pada Langkah 2.
 */
export function validateStepTwoSelection(
  selection: StepTwoSelection,
  employees: EmployeeRecord[]
): StepTwoErrors {
  const errors: StepTwoErrors = {};

  if (!selection.visitType) {
    errors.visitType = 'Pilih kategori tujuan kunjungan Anda terlebih dahulu.';
    return errors;
  }

  if (selection.visitType === 'MEET_EMPLOYEE') {
    const activeMatch = employees.find(
      (employee) => employee.id === selection.employeeId && employee.isActive
    );
    if (!activeMatch) {
      errors.employeeId = 'Pilih nama pegawai yang ingin Anda temui, contoh: Emilya Yanti.';
    }
  }

  if (selection.visitType === 'PUBLIC_SERVICE') {
    const validService = PUBLIC_SERVICES.some(
      (service) => service.id === selection.serviceCategory
    );
    if (!validService) {
      errors.serviceCategory =
        'Pilih jenis pelayanan yang Anda tuju, contoh: Konsultasi & Perizinan.';
    }
  }

  if (selection.appointmentNote.trim().length > 200) {
    errors.appointmentNote = 'Catatan maksimal 200 karakter.';
  }

  return errors;
}

/**
 * Menghasilkan nomor registrasi kunjungan urut biasa (1, 2, 3) yang mereset setiap pergantian bulan.
 */
export function generateRegistrationNumber(
  visits: VisitRecord[],
  now: Date = new Date()
): string {
  const currentMonthKey = getWibMonthKey(now);
  const monthVisits = visits.filter(
    (visit) => getWibMonthKey(visit.visitTimestamp) === currentMonthKey
  );
  const maxSequence = monthVisits.reduce((highest, visit) => {
    const parsed = Number.parseInt(visit.registrationNumber, 10);
    return Number.isFinite(parsed) && parsed > highest ? parsed : highest;
  }, 0);
  const nextNumber = Math.max(monthVisits.length, maxSequence) + 1;
  return String(nextNumber);
}

/**
 * Membentuk VisitRecord baru dengan status survei awal SCHEDULED.
 */
export function createVisitRecord(params: {
  guest: GuestRecord;
  selection: StepTwoSelection;
  existingVisits: VisitRecord[];
  now?: Date;
}): VisitRecord {
  const now = params.now ?? new Date();
  const visitType = params.selection.visitType ?? 'PUBLIC_SERVICE';
  return {
    id: `vst-${now.getTime()}`,
    registrationNumber: generateRegistrationNumber(params.existingVisits, now),
    guestId: params.guest.id,
    visitType,
    employeeId: visitType === 'MEET_EMPLOYEE' ? params.selection.employeeId : null,
    serviceCategory: visitType === 'PUBLIC_SERVICE' ? params.selection.serviceCategory : null,
    appointmentNote: params.selection.appointmentNote.trim(),
    visitTimestamp: now.toISOString(),
    waSurveyStatus: 'SCHEDULED',
    waSentAt: null,
  };
}

export interface VisitFilterCriteria {
  startDate: string;
  endDate: string;
  visitType: 'ALL' | VisitType;
  serviceCategory: 'ALL' | ServiceCategoryId;
}

/**
 * Memeriksa kecocokan PIN yang dimasukkan petugas.
 */
export function verifyAdminPin(inputPin: string, storedPin: string): boolean {
  return inputPin.trim() === storedPin;
}

/**
 * Mengambil label tujuan kunjungan yang mudah dibaca.
 */
export function getVisitPurposeLabel(
  visit: VisitRecord,
  employees: EmployeeRecord[]
): string {
  if (visit.visitType === 'MEET_EMPLOYEE') {
    const emp = employees.find((item) => item.id === visit.employeeId);
    return emp ? `Bertemu ${emp.name}` : 'Bertemu Pegawai';
  }
  const srv = PUBLIC_SERVICES.find((item) => item.id === visit.serviceCategory);
  return srv ? srv.name : 'Pelayanan Publik';
}

/**
 * Menyaring dan mengurutkan riwayat kunjungan dari terbaru ke terlama berdasarkan filter petugas.
 */
export function filterVisits(
  visits: VisitRecord[],
  criteria: VisitFilterCriteria
): VisitRecord[] {
  return visits
    .filter((visit) => {
      const dateKey = getWibDateKey(visit.visitTimestamp);
      if (criteria.startDate && dateKey < criteria.startDate) {
        return false;
      }
      if (criteria.endDate && dateKey > criteria.endDate) {
        return false;
      }
      if (criteria.visitType !== 'ALL' && visit.visitType !== criteria.visitType) {
        return false;
      }
      if (
        criteria.serviceCategory !== 'ALL' &&
        visit.serviceCategory !== criteria.serviceCategory
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.visitTimestamp.localeCompare(a.visitTimestamp));
}

export interface EmployeeFormInput {
  name: string;
  position: string;
}

export interface EmployeeFormErrors {
  name?: string;
  position?: string;
}

/**
 * Memvalidasi formulir tambah atau ubah data pegawai.
 */
export function validateEmployeeForm(input: EmployeeFormInput): EmployeeFormErrors {
  const errors: EmployeeFormErrors = {};
  if (input.name.trim().length < 2) {
    errors.name = 'Masukkan nama lengkap pegawai, contoh: Emilya Yanti.';
  }
  if (input.position.trim().length > 100) {
    errors.position = 'Jabatan maksimal 100 karakter.';
  }
  return errors;
}

/**
 * Membentuk EmployeeRecord baru dengan status aktif.
 */
export function createEmployeeRecord(input: EmployeeFormInput): EmployeeRecord {
  return {
    id: `emp-${Date.now()}`,
    name: input.name.trim(),
    position: input.position.trim(),
    isActive: true,
  };
}

/**
 * Memperbarui nama dan jabatan pegawai berdasarkan ID.
 */
export function updateEmployeeRecord(
  employees: EmployeeRecord[],
  id: string,
  input: EmployeeFormInput
): EmployeeRecord[] {
  return employees.map((emp) =>
    emp.id === id
      ? {
          ...emp,
          name: input.name.trim(),
          position: input.position.trim(),
        }
      : emp
  );
}

/**
 * Membalik status aktif atau nonaktif pegawai berdasarkan ID.
 */
export function toggleEmployeeActive(
  employees: EmployeeRecord[],
  id: string
): EmployeeRecord[] {
  return employees.map((emp) =>
    emp.id === id ? { ...emp, isActive: !emp.isActive } : emp
  );
}

export interface SurveyQueueItem {
  visit: VisitRecord;
  guest: GuestRecord | null;
  purposeLabel: string;
  isDuplicatePhone: boolean;
  message: string;
  whatsappUrl: string | null;
}

export interface AdminSettingsInput {
  surveyUrl: string;
  adminPin: string;
}

export interface AdminSettingsErrors {
  surveyUrl?: string;
  adminPin?: string;
}

/**
 * Menyusun pesan survei WhatsApp menggunakan template utuh dari PRD.
 */
export function buildSurveyMessage(params: {
  guestName: string;
  visitDateText: string;
  purposeLabel: string;
  surveyUrl: string;
}): string {
  return WA_SURVEY_TEMPLATE.replace('[Nama Tamu]', params.guestName)
    .replace('[Nama Instansi]', APP_CONFIG.agencyName)
    .replace('[Tanggal Kunjungan]', params.visitDateText)
    .replace('[Tujuan Kunjungan]', params.purposeLabel)
    .replace('[Link Survei]', params.surveyUrl.trim());
}

/**
 * Menentukan apakah antrean survei pada tanggal tertentu sudah memasuki jendela kirim 17.00 WIB.
 */
export function getSurveyWindowStatus(
  dateKey: string,
  now: Date = new Date()
): 'READY' | 'WAITING' {
  const todayKey = getWibDateKey(now);
  if (dateKey < todayKey) {
    return 'READY';
  }
  if (dateKey > todayKey) {
    return 'WAITING';
  }
  return getWibHour(now) >= APP_CONFIG.surveyScheduleHourWib ? 'READY' : 'WAITING';
}

/**
 * Membentuk antrean survei WhatsApp harian dengan deduplikasi nomor telepon pada tanggal yang sama.
 */
export function buildDailySurveyQueue(params: {
  dateKey: string;
  visits: VisitRecord[];
  guests: GuestRecord[];
  employees: EmployeeRecord[];
  surveyUrl: string;
}): SurveyQueueItem[] {
  const dayVisits = params.visits
    .filter((visit) => getWibDateKey(visit.visitTimestamp) === params.dateKey)
    .sort((a, b) => a.visitTimestamp.localeCompare(b.visitTimestamp));

  const seenPhones = new Set<string>();

  return dayVisits.map((visit) => {
    const guest = params.guests.find((g) => g.id === visit.guestId) ?? null;
    const purposeLabel = getVisitPurposeLabel(visit, params.employees);
    const phoneKey = guest?.phoneNumber ?? '';
    const isDuplicatePhone = Boolean(phoneKey && seenPhones.has(phoneKey));

    if (phoneKey && !isDuplicatePhone) {
      seenPhones.add(phoneKey);
    }

    const message = buildSurveyMessage({
      guestName: guest?.fullName ?? 'Tamu',
      visitDateText: formatDateId(visit.visitTimestamp),
      purposeLabel,
      surveyUrl: params.surveyUrl,
    });

    const whatsappUrl =
      !isDuplicatePhone && guest?.phoneNumber
        ? buildWhatsAppUrl(guest.phoneNumber, message)
        : null;

    return {
      visit,
      guest,
      purposeLabel,
      isDuplicatePhone,
      message,
      whatsappUrl,
    };
  });
}

/**
 * Memperbarui status pengiriman survei WhatsApp untuk satu kunjungan.
 */
export function updateVisitSurveyStatus(
  visits: VisitRecord[],
  visitId: string,
  status: WaSurveyStatus
): VisitRecord[] {
  return visits.map((visit) =>
    visit.id === visitId
      ? {
          ...visit,
          waSurveyStatus: status,
          waSentAt: status === 'SENT' ? new Date().toISOString() : null,
        }
      : visit
  );
}

/**
 * Memvalidasi pengaturan tautan survei SKM dan PIN petugas.
 */
export function validateAdminSettings(input: AdminSettingsInput): AdminSettingsErrors {
  const errors: AdminSettingsErrors = {};
  const trimmedUrl = input.surveyUrl.trim();
  const trimmedPin = input.adminPin.trim();

  let validUrl = false;
  if (trimmedUrl.startsWith('https://') || trimmedUrl.startsWith('http://')) {
    try {
      const parsed = new URL(trimmedUrl);
      validUrl = Boolean(parsed.hostname);
    } catch {
      validUrl = false;
    }
  }

  if (!validUrl) {
    errors.surveyUrl =
      'Masukkan tautan survei yang valid, contoh: https://skm.contoh.go.id/survei.';
  }

  if (!/^\d{4,8}$/.test(trimmedPin)) {
    errors.adminPin = 'Masukkan PIN petugas berupa 4 sampai 8 digit angka, contoh: 1234.';
  }

  return errors;
}



