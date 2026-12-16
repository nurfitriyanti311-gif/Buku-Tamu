// Fungsi pemformatan dan normalisasi nomor telepon, tanggal, waktu, dan angka di seluruh aplikasi.

/**
 * Menormalkan nomor telepon Indonesia (08xxx, +62xxx, atau 62xxx) menjadi 62xxx berisi angka saja.
 */
export function normalizePhoneNumber(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return '';
  }

  const hasLeadingPlus = trimmed.startsWith('+');
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (!digitsOnly) {
    return '';
  }

  if (hasLeadingPlus && digitsOnly.startsWith('62')) {
    return digitsOnly;
  }

  if (digitsOnly.startsWith('0')) {
    return `62${digitsOnly.slice(1)}`;
  }

  if (digitsOnly.startsWith('62')) {
    return digitsOnly;
  }

  return digitsOnly;
}

/**
 * Memeriksa apakah nomor telepon sesuai format nomor WhatsApp Indonesia aktif (628xxx, 11-15 digit).
 */
export function isValidIndonesianPhone(rawInput: string): boolean {
  const normalized = normalizePhoneNumber(rawInput);
  return /^628\d{8,12}$/.test(normalized);
}

/**
 * Memformat nomor telepon tersimpan (628xxx) menjadi format tampilan lokal (08xxx).
 */
export function formatPhoneDisplay(storedPhone: string): string {
  const normalized = normalizePhoneNumber(storedPhone);
  if (normalized.startsWith('62')) {
    return `0${normalized.slice(2)}`;
  }
  return normalized;
}

/**
 * Mengambil kunci tanggal kalender (YYYY-MM-DD) berdasarkan zona waktu WIB (Asia/Jakarta).
 */
export function getWibDateKey(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Mengambil kunci bulan kalender (YYYY-MM) berdasarkan zona waktu WIB (Asia/Jakarta).
 */
export function getWibMonthKey(dateInput: string | Date): string {
  return getWibDateKey(dateInput).slice(0, 7);
}

/**
 * Memformat tanggal ke bahasa Indonesia, contoh: 16 Desember 2026.
 */
export function formatDateId(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Memformat waktu ke format WIB bertitik pemisah jam dan menit, contoh: 08.50 WIB.
 */
export function formatTimeWib(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  return `${hour}.${minute} WIB`;
}

/**
 * Mengambil jam (0-23) berdasarkan zona waktu WIB (Asia/Jakarta).
 */
export function getWibHour(dateInput: string | Date = new Date()): number {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '0';
  return Number.parseInt(hourStr, 10) % 24;
}

/**
 * Membentuk tautan resmi WhatsApp dengan pesan yang sudah di-encode.
 */
export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const normalized = normalizePhoneNumber(phoneNumber);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

