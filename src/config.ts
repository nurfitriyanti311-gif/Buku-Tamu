// Menyimpan seluruh konfigurasi bisnis, data awal contoh, dan pengaturan desain dari PRD.

export type ServiceCategoryId =
  | 'KONSULTASI_PERIZINAN'
  | 'MONITORING_PENGAWASAN'
  | 'PENERTIBAN_GANGGUAN';

export type VisitType = 'MEET_EMPLOYEE' | 'PUBLIC_SERVICE';

export type WaSurveyStatus = 'SCHEDULED' | 'SENT' | 'FAILED';

export interface PublicServiceOption {
  id: ServiceCategoryId;
  name: string;
  description: string;
}

export interface EmployeeRecord {
  id: string;
  name: string;
  position: string;
  isActive: boolean;
}

export interface GuestRecord {
  id: string;
  fullName: string;
  phoneNumber: string; // Format tersimpan: 628xxx (angka saja)
  address: string;
  organization: string;
  createdAt: string;
}

export interface VisitRecord {
  id: string;
  registrationNumber: string;
  guestId: string;
  visitType: VisitType;
  employeeId: string | null;
  serviceCategory: ServiceCategoryId | null;
  appointmentNote: string;
  visitTimestamp: string;
  waSurveyStatus: WaSurveyStatus;
  waSentAt: string | null;
}

export const APP_CONFIG = {
  appName: 'Buku Tamu Digital',
  agencyName:
    'Balai Monitor Spektrum Frekuensi Radio dan Infrastruktur Digital Kelas II Bengkulu',
  storageKey: 'buku_tamu_digital_data_v1',
  defaultAdminPin: '1234',
  defaultSurveyUrl: 'https://skm.contoh.go.id/survei',
  surveyScheduleHourWib: 17,
  surveyScheduleLabel: '17.00 WIB',
  kioskAutoResetSeconds: 6,
  adminLinkLabel: 'Petugas? Lihat riwayat kunjungan',
} as const;

export const AGENCY_LOGOS = [
  {
    src: '/assets/aistudio/logo_Balmon_Bengkulu_a2a11a9f.png',
    alt: 'Logo Balai Monitor Spektrum Frekuensi Radio dan Infrastruktur Digital Kelas II Bengkulu',
  },
  {
    src: '/assets/aistudio/GKL17_DJID__Direktorat_Jenderal_Infrastruktur_Digital__-_koleksilogo.com_c6bf1b52.jpg',
    alt: 'Logo Direktorat Jenderal Infrastruktur Digital',
  },
  {
    src: '/assets/aistudio/logo1.png_1906d54f.png',
    alt: 'Logo Kementerian Komunikasi dan Digital',
  },
] as const;

export const STEP_ONE_ASSETS = {
  returningGuestLogo: {
    src: '/assets/aistudio/image_e307d327.png',
    alt: 'Logo menu Tamu yang sudah terdaftar',
  },
  newGuestLogo: {
    src: '/assets/aistudio/image_d264b332.png',
    alt: 'Logo menu Tamu Baru',
  },
  pageBackground: {
    src: '/assets/aistudio/image_0d214aef.png',
    alt: 'Latar belakang gelombang biru Balai Monitor Bengkulu',
  },
} as const;

export const DESIGN_CONFIG = {
  impression: 'Formal dan tenang',
  fontFamily: 'IBM Plex Sans',
  accentColor: 'blue',
  pronoun: 'Anda',
  layout: 'Langkah bertahap',
  primaryActionPosition: 'Di akhir konten',
  imageMode: 'Tanpa gambar',
} as const;

export const WIZARD_STEPS = [
  { step: 1, title: 'Identifikasi Status Tamu' },
  { step: 2, title: 'Pilih Tujuan Kunjungan' },
  { step: 3, title: 'Konfirmasi Kunjungan' },
] as const;

export const PUBLIC_SERVICES: PublicServiceOption[] = [
  {
    id: 'KONSULTASI_PERIZINAN',
    name: 'Konsultasi & Perizinan',
    description:
      'Bantuan informasi dan proses terkait Izin Stasiun Radio (ISR/perizinan frekuensi), sertifikasi operator radio (REOR/ORU), dan pembayaran SPP/BHP.',
  },
  {
    id: 'MONITORING_PENGAWASAN',
    name: 'Monitoring & Pengawasan',
    description:
      'Pemantauan penggunaan spektrum frekuensi radio, pengukuran teknis, serta pengawasan alat dan perangkat telekomunikasi di lapangan.',
  },
  {
    id: 'PENERTIBAN_GANGGUAN',
    name: 'Penertiban & Gangguan Frekuensi',
    description:
      'Tindak lanjut laporan penyalahgunaan frekuensi, perangkat telekomunikasi tidak sesuai ketentuan, serta penanganan gangguan frekuensi.',
  },
];

export const WA_STATUS_LABELS: Record<WaSurveyStatus, string> = {
  SCHEDULED: 'Terjadwal 17.00 WIB',
  SENT: 'Terkirim',
  FAILED: 'Gagal Terkirim',
};

export const WA_SURVEY_TEMPLATE = `Halo Bapak/Ibu [Nama Tamu],

Terima kasih telah berkunjung ke [Nama Instansi] hari ini ([Tanggal Kunjungan]) untuk keperluan [Tujuan Kunjungan].

Demi meningkatkan kualitas pelayanan kami, mohon kesediaan Bapak/Ibu untuk meluangkan waktu 1 menit mengisi Survei Kepuasan Masyarakat melalui tautan berikut:
👉 [Link Survei]

Masukan Anda sangat berarti bagi kami. Terima kasih!`;

export const INITIAL_EMPLOYEES: EmployeeRecord[] = [
  { id: 'emp-01', name: 'Afra Kamiliya Santoso', position: '', isActive: true },
  { id: 'emp-02', name: 'Aidi Mustafa', position: '', isActive: true },
  { id: 'emp-03', name: 'Andri Wijaya', position: '', isActive: true },
  { id: 'emp-04', name: 'Bawono Adji', position: '', isActive: true },
  { id: 'emp-05', name: 'Dedy Ansyah', position: '', isActive: true },
  { id: 'emp-06', name: 'Dika Juasartika', position: '', isActive: true },
  { id: 'emp-07', name: 'Edo Marti Saputra', position: '', isActive: true },
  { id: 'emp-08', name: 'Emilya Yanti', position: '', isActive: true },
  { id: 'emp-09', name: 'Fadiyah Nahdah Abrar', position: '', isActive: true },
  { id: 'emp-10', name: 'Gatot Imam Santoso', position: '', isActive: true },
  { id: 'emp-11', name: 'Hari Bugi Prama', position: '', isActive: true },
  { id: 'emp-12', name: 'Harry Rahmat Gustian', position: '', isActive: true },
  { id: 'emp-13', name: 'Husnani', position: '', isActive: true },
  { id: 'emp-14', name: 'Ivan Fonsius Munthe', position: '', isActive: true },
  { id: 'emp-15', name: 'Ilyas Pudin', position: '', isActive: true },
  { id: 'emp-16', name: 'Indroyono', position: '', isActive: true },
  { id: 'emp-17', name: 'Kenny Oktaviany', position: '', isActive: true },
  { id: 'emp-18', name: 'Linhardi', position: '', isActive: true },
  { id: 'emp-19', name: 'Muhammad Yosa Armellino', position: '', isActive: true },
  { id: 'emp-20', name: 'Maril Mukminin', position: '', isActive: true },
  { id: 'emp-21', name: "Maulana Ba'du Ansyahri Falachuddin", position: '', isActive: true },
  { id: 'emp-22', name: 'Normaiti', position: '', isActive: true },
  { id: 'emp-23', name: 'Nova Apriani', position: '', isActive: true },
  { id: 'emp-24', name: 'Purwanto', position: '', isActive: true },
  { id: 'emp-25', name: 'Raden Agun Febrian', position: '', isActive: true },
  { id: 'emp-26', name: 'Rahmat Niko Handani', position: '', isActive: true },
  { id: 'emp-27', name: 'Reni Manurung', position: '', isActive: true },
  { id: 'emp-28', name: 'Ria Anggreini Putri Utami', position: '', isActive: true },
  { id: 'emp-29', name: 'Ruri Inayah', position: '', isActive: true },
  { id: 'emp-30', name: 'Suharti', position: '', isActive: true },
  { id: 'emp-31', name: 'Silvianetti', position: '', isActive: true },
  { id: 'emp-32', name: 'Suhariyanto', position: '', isActive: true },
  { id: 'emp-33', name: 'Susanto Eko Purwanto', position: '', isActive: true },
  { id: 'emp-34', name: 'Suyanto', position: '', isActive: true },
  { id: 'emp-35', name: 'Tania Permata Sari', position: '', isActive: true },
  { id: 'emp-36', name: 'Tojo Irnanto', position: '', isActive: true },
  { id: 'emp-37', name: 'Yudianto', position: '', isActive: true },
];

export const INITIAL_GUESTS: GuestRecord[] = [
  {
    id: 'gst-1',
    fullName: 'Budi Santoso',
    phoneNumber: '6281234567890',
    address: 'Bantul, DIY',
    organization: 'PT Maju Jaya',
    createdAt: '2026-12-14T09:15:00+07:00',
  },
  {
    id: 'gst-2',
    fullName: 'Siti Aminah',
    phoneNumber: '6285678901234',
    address: 'Sleman, DIY',
    organization: 'Radio Komunitas Merapi',
    createdAt: '2026-12-14T11:30:00+07:00',
  },
  {
    id: 'gst-3',
    fullName: 'Rudi Hartono',
    phoneNumber: '6281398765432',
    address: 'Kota Yogyakarta, DIY',
    organization: 'Hotel Maju Jaya',
    createdAt: '2026-12-15T08:45:00+07:00',
  },
];

export const INITIAL_VISITS: VisitRecord[] = [
  {
    id: 'vst-1',
    registrationNumber: '2',
    guestId: 'gst-3',
    visitType: 'PUBLIC_SERVICE',
    employeeId: null,
    serviceCategory: 'KONSULTASI_PERIZINAN',
    appointmentNote: 'Konsultasi perpanjangan izin stasiun radio',
    visitTimestamp: '2026-12-15T08:50:00+07:00',
    waSurveyStatus: 'SCHEDULED',
    waSentAt: null,
  },
  {
    id: 'vst-2',
    registrationNumber: '1',
    guestId: 'gst-1',
    visitType: 'MEET_EMPLOYEE',
    employeeId: 'emp-03',
    serviceCategory: null,
    appointmentNote: 'Koordinasi pengukuran lapangan',
    visitTimestamp: '2026-12-14T10:00:00+07:00',
    waSurveyStatus: 'SENT',
    waSentAt: '2026-12-14T17:02:00+07:00',
  },
];
