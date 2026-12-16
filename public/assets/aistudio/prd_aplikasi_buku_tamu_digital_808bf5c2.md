# Product Requirements Document (PRD)
## Aplikasi Buku Tamu Digital & Otomasi Survei Kepuasan Masyarakat (SKM)

| Informasi Dokumen | Detail |
| :--- | :--- |
| **Nama Produk** | Buku Tamu Digital (Web-Based Kiosk & Admin Dashboard) |
| **Target Instansi** | Balai Monitor Spektrum Frekuensi Radio / Unit Layanan Infrastruktur Digital |
| **Versi Dokumen** | v1.0 |
| **Status** | Siap untuk Pengembangan (Ready for Development) |
| **Bahasa Antarmuka** | Bahasa Indonesia |

---

## 1. Latar Belakang & Tujuan Produk
### 1.1 Latar Belakang
Pencatatan tamu secara manual menggunakan buku fisik menyulitkan rekapitulasi data kunjungan, memperlambat proses identifikasi tamu yang sudah pernah berkunjung, serta menyulitkan distribusi kuesioner Survei Kepuasan Masyarakat (SKM) setelah layanan selesai.

### 1.2 Tujuan Utama
1. **Digitalisasi Registrasi Tamu:** Menyediakan alur pendaftaran mandiri (*self-service*) yang cepat dalam **3 Langkah (Wizard)** baik untuk tamu baru maupun tamu yang sudah pernah terdaftar.
2. **Pemetaan Tujuan Kunjungan yang Spesifik:** Memisahkan kunjungan antara keperluan bertemu pegawai internal dan keperluan layanan publik spektrum frekuensi radio.
3. **Otomasi Distribusi Survei WhatsApp:** Meningkatkan tingkat pengisian survei kepuasan layanan dengan mengirimkan pesan WhatsApp otomatis tepat pada pukul **17.00 WIB** di hari kunjungan tamu.
4. **Monitoring Petugas:** Menyediakan akses cepat bagi petugas resepsionis/admin untuk memantau riwayat kunjungan dan mengelola data pegawai.

---

## 2. Persona Pengguna (User Personas)
1. **Tamu Baru (*First-Time Visitor*):** Masyarakat, perwakilan perusahaan/instansi, atau operator radio yang baru pertama kali datang dan belum memiliki riwayat data di sistem.
2. **Tamu Terdaftar (*Returning Visitor*):** Tamu yang pernah berkunjung sebelumnya dan cukup memasukkan nomor telepon/WhatsApp untuk mempercepat proses registrasi.
3. **Petugas Resepsionis / Admin:** Staf yang memantau daftar tamu harian, mengelola direktori nama pegawai, serta memantau status pengiriman survei WhatsApp.

---

## 3. Panduan Desain Antarmuka (UI/UX Guidelines)
Berdasarkan referensi visual pada layar utama dan formulir pendaftaran, aplikasi wajib mengikuti standar desain berikut:

* **Palet Warna Utama:**
  * **Biru Tua Instansi (Primary Navy):** `#0D3B8E` (Header atas, tombol aksi utama, aksen lingkaran kiri bawah).
  * **Kuning Emas (Secondary Amber/Gold):** `#EAB308` / `#F59E0B` (Aksen dekoratif kanan atas & kanan bawah, garis bawah judul, tombol daftar tamu baru).
  * **Latar Belakang (Canvas):** `#F8FAFC` dengan pola titik-titik halus (*subtle dot grid pattern*).
  * **Kartu Kontainer (Card):** Putih bersih (`#FFFFFF`), sudut membulat (`rounded-2xl`), dengan bayangan lembut (`shadow-lg`).
* **Header Navigasi:**
  * Menampilkan ikon/logo aplikasi **Buku Tamu Digital** di sisi kiri atas beserta nama unit kerja/instansi di bawahnya.
* **Indikator Progres:**
  * Label teks kapital di atas judul kartu: `LANGKAH 1 DARI 3`, `LANGKAH 2 DARI 3`, dan `LANGKAH 3 DARI 3`.
* **Akses Petugas:**
  * Tautan persisten di bagian bawah luar kartu: `Petugas? Lihat riwayat kunjungan ›`.

---

## 4. Alur Pengguna & Spesifikasi Fungsional (User Flow)

### 4.1 Langkah 1 dari 3: Identifikasi Status Tamu
Tampilan awal menyambut tamu dengan pertanyaan: *"Apakah Anda sudah pernah berkunjung sebelumnya?"* dan menyediakan dua kartu pilihan:

1. **Opsi A — Tamu (Sudah pernah terdaftar):**
   * Tombol: `Masuk sebagai Tamu` (Warna Biru Tua).
   * **Alur:** Membuka layar **Cari Data Tamu**.
   * **Input:** Field `Nomor Telepon` (contoh: `081234567890`).
   * **Tombol Aksi:** `Kembali` dan `Cari`.
   * **Validasi:**
     * Jika nomor ditemukan: Sistem menampilkan ringkasan profil tamu (Nama, Nomor Telepon, Alamat, Instansi) untuk konfirmasi, lalu lanjut ke **Langkah 2**.
     * Jika nomor tidak ditemukan: Muncul pesan notifikasi *"Nomor belum terdaftar"* dengan tombol pintasan untuk mendaftar sebagai Tamu Baru.

2. **Opsi B — Tamu Baru (Belum pernah terdaftar):**
   * Dilengkapi badge `NEW` di pojok kanan atas kartu.
   * Tombol: `Daftar sebagai Tamu Baru` (Warna Kuning Emas).
   * **Alur:** Membuka formulir **Data Tamu Baru** dengan keterangan *"Lengkapi data diri Anda"*.
   * **Field Wajib (*Mandatory*):**
     * `Nama Lengkap` (Placeholder: *Contoh: Budi Santoso*)
     * `Nomor Telepon` (Placeholder: *Contoh: 081234567890* — wajib format nomor WhatsApp aktif)
     * `Alamat` (Placeholder: *Contoh: Bantul, DIY*)
     * `Instansi / Perusahaan` (Placeholder: *Contoh: PT Maju Jaya / Hotel Maju Jaya*)
   * **Tombol Aksi:** `Kembali` dan `Lanjutkan`.

---

### 4.2 Langkah 2 dari 3: Pemilihan Tujuan Kunjungan
Setelah data diri terverifikasi atau tersimpan, tamu diarahkan untuk memilih **2 kategori utama tujuan kunjungan**:

#### Tujuan 1: Bertemu Orang / Pegawai
* **Perilaku UI:** Ketika tamu memilih opsi **Bertemu Orang / Pegawai**, sistem langsung menampilkan daftar pilihan (dropdown dengan fitur pencarian cepat atau kartu pilihan) berisi **Nama Pegawai** yang aktif bertugas.
* **Informasi yang Ditampilkan per Pegawai:**
  * Nama Lengkap Pegawai (beserta gelar jika ada)
  * Jabatan / Tim Kerja (opsional untuk memudahkan tamu mengenali)
* **Input Tambahan (Opsional):** Keperluan singkat / catatan janji temu.

#### Tujuan 2: Ke Pelayanan (Layanan Publik)
* **Perilaku UI:** Ketika tamu memilih opsi **Ke Pelayanan**, sistem menampilkan **3 kartu pilihan layanan** beserta deskripsi lengkapnya agar tamu tidak salah memilih loket/petugas:

| No | Nama Layanan | Deskripsi Layanan yang Ditampilkan di Layar |
| :--- | :--- | :--- |
| **1** | **Konsultasi & Perizinan** | Bantuan informasi dan proses terkait Izin Stasiun Radio (ISR/perizinan frekuensi), sertifikasi operator radio (REOR/ORU), dan pembayaran SPP/BHP. |
| **2** | **Monitoring & Pengawasan** | Pemantauan penggunaan spektrum frekuensi radio, pengukuran teknis, serta pengawasan alat dan perangkat telekomunikasi di lapangan. |
| **3** | **Penertiban & Gangguan Frekuensi** | Tindak lanjut laporan penyalahgunaan frekuensi, perangkat telekomunikasi tidak sesuai ketentuan, serta penanganan gangguan frekuensi. |

---

### 4.3 Langkah 3 dari 3: Konfirmasi & Bukti Kunjungan Selesai
* **Ringkasan Kunjungan:** Menampilkan kembali data tamu, tujuan kunjungan (Nama Pegawai atau Jenis Pelayanan yang dipilih), serta waktu kedatangan (*timestamp*).
* **Tombol Aksi:** `Konfirmasi & Selesai`.
* **Layar Sukses:**
  * Menampilkan pesan ucapan terima kasih dan nomor antrean/registrasi kunjungan.
  * Secara otomatis menjadwalkan pengiriman pesan survei WhatsApp pada pukul **17.00 WIB** di tanggal kunjungan tersebut.
  * Layar otomatis kembali ke **Langkah 1 (Selamat Datang)** setelah 5–8 detik agar siap digunakan oleh tamu berikutnya (*kiosk mode*).

---

## 5. Spesifikasi Fitur Otomasi Survei WhatsApp (Pukul 17.00 WIB)

### 5.1 Aturan Penjadwalan (*Scheduler Rule*)
* **Waktu Eksekusi:** Setiap hari tepat pukul **17:00 WIB (Asia/Jakarta)**.
* **Target Penerima:** Seluruh tamu yang tercatat melakukan kunjungan pada **tanggal hari yang sama** (`visit_date == TODAY`) dan memiliki status survei `PENDING`.
* **Deduplikasi Harian:** Jika satu nomor telepon tercatat berkunjung lebih dari 1 kali pada hari yang sama, sistem hanya mengirimkan **1 pesan survei** untuk menghindari spam.
* **Kasus Kunjungan Lewat Pukul 17.00 WIB:** Jika ada tamu yang mendaftar setelah pukul 17.00 WIB pada hari tersebut, pesan survei dikirimkan secara langsung (atau dijadwalkan pada jendela pengiriman berikutnya sesuai kebijakan admin).

### 5.2 Integrasi & Format Pesan WhatsApp
* **Mekanisme Teknis:** Menggunakan Cron Job / Task Scheduler pada backend yang terhubung dengan **WhatsApp Business API / WhatsApp Gateway**.
* **Contoh Template Pesan WhatsApp:**
  > Halo Bapak/Ibu *[Nama Tamu]*,
  >
  > Terima kasih telah berkunjung ke *[Nama Instansi]* hari ini (*[Tanggal Kunjungan]*) untuk keperluan *[Tujuan Kunjungan / Nama Pelayanan]*.
  >
  > Demi meningkatkan kualitas pelayanan kami, mohon kesediaan Bapak/Ibu untuk meluangkan waktu 1 menit mengisi Survei Kepuasan Masyarakat melalui tautan berikut:
  > 👉 *[Link Survei Unik / Google Form / Portal SKM]*
  >
  > Masukan Anda sangat berarti bagi kami. Terima kasih!

### 5.3 Pencatatan Log Pengiriman (*Delivery Log*)
Sistem menyimpan status pengiriman pesan WhatsApp untuk setiap kunjungan:
* `SCHEDULED`: Menunggu jadwal pukul 17.00 WIB.
* `SENT`: Pesan berhasil terkirim ke WhatsApp tamu.
* `FAILED`: Gagal terkirim (nomor tidak terdaftar di WA / gangguan jaringan), disertai tombol `Kirim Ulang` di halaman admin.

---

## 6. Fitur Halaman Petugas (`Lihat riwayat kunjungan ›`)
Akses melalui tautan di bagian bawah layar utama (dilindungi login/PIN petugas):
1. **Dashboard Riwayat Kunjungan:**
   * Filter berdasarkan rentang tanggal, jenis tujuan (*Bertemu Pegawai* vs *Pelayanan*), serta kategori layanan.
   * Ekspor data kunjungan ke format **Excel (.xlsx) / CSV** untuk laporan bulanan.
2. **Manajemen Data Pegawai:**
   * Tambah, ubah, atau nonaktifkan nama pegawai agar daftar pilihan pada tujuan *"Bertemu Orang / Pegawai"* selalu mutakhir.
3. **Monitoring Survei WhatsApp:**
   * Melihat daftar antrean pesan pukul 17.00 WIB, mengatur tautan URL survei aktif, dan memantau status terkirim.

---

## 7. Struktur Data Utama (Database Schema)

### 7.1 Tabel `guests` (Master Data Tamu)
* `id` (Primary Key)
* `full_name` (String, Wajib)
* `phone_number` (String, Unik, Format terstandarisasi `628xxx`)
* `address` (Text, Wajib)
* `organization` (String, Wajib)
* `created_at` (Timestamp)

### 7.2 Tabel `employees` (Master Data Pegawai)
* `id` (Primary Key)
* `name` (String, Wajib)
* `position` (String, Opsional)
* `is_active` (Boolean, Default: `true`)

### 7.3 Tabel `visits` (Log Kunjungan Harian)
* `id` (Primary Key)
* `guest_id` (Foreign Key -> `guests.id`)
* `visit_type` (Enum: `MEET_EMPLOYEE`, `PUBLIC_SERVICE`)
* `employee_id` (Foreign Key -> `employees.id`, Nullable)
* `service_category` (Enum: `KONSULTASI_PERIZINAN`, `MONITORING_PENGAWASAN`, `PENERTIBAN_GANGGUAN`, Nullable)
* `visit_timestamp` (Timestamp)
* `wa_survey_status` (Enum: `SCHEDULED`, `SENT`, `FAILED`)
* `wa_sent_at` (Timestamp, Nullable)

---

## 8. Kriteria Keberhasilan (Acceptance Criteria)
- [ ] Tampilan layar awal sesuai dengan desain referensi (Header biru tua, kartu putih 3 langkah, aksen kuning emas, pola latar belakang titik-titik).
- [ ] Tamu lama dapat ditemukan dalam < 2 detik berdasarkan nomor telepon.
- [ ] Memilih tujuan **Bertemu Orang / Pegawai** langsung memunculkan daftar nama pegawai aktif.
- [ ] Memilih tujuan **Ke Pelayanan** menampilkan 3 layanan beserta deskripsi lengkap sesuai spesifikasi.
- [ ] Sistem otomatis mengeksekusi pengiriman pesan survei ke nomor WhatsApp tamu tepat pukul **17.00 WIB** di hari kunjungan tanpa intervensi manual petugas.