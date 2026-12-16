# PRD-5 & PRD-6.3 Monitoring & Pengiriman Survei WhatsApp (Jadwal 17.00 WIB)

Sumber PRD: Bagian 5 (Otomasi Survei WhatsApp) dan Bagian 6 Poin 3 (Monitoring Survei WhatsApp)

## Tujuan
Petugas dapat memantau antrean survei kepuasan masyarakat harian beserta deduplikasi nomor telepon, menyusun pesan otomatis sesuai template PRD, mengirimkannya lewat tautan resmi WhatsApp (`wa.me`), serta mengubah tautan survei dan PIN petugas.

## Alur
1. Di halaman petugas, petugas membuka tab **Survei WhatsApp**.
2. Bagian atas menampilkan pengaturan **Tautan Survei Aktif** dan **PIN Petugas**, lengkap dengan tombol `Simpan Pengaturan` dan validasi URL maupun PIN.
3. Bagian utama menampilkan **Antrean Survei Harian** dengan pemilih tanggal kunjungan (bawaan tanggal hari ini waktu WIB) dan penanda waktu saat ini terhadap jadwal `17.00 WIB`.
4. Sistem secara otomatis menerapkan aturan **Deduplikasi Harian**: jika satu nomor telepon berkunjung lebih dari satu kali pada tanggal yang sama, hanya kunjungan pertama/perwakilan yang mendapat tombol kirim `Kirim WhatsApp`, sedangkan kunjungan ganda pada hari yang sama diberi keterangan *"Sudah diwakili di nomor lain pada hari yang sama"*.
5. Untuk setiap target survei pada tanggal tersebut:
   - Teks pesan dibentuk utuh dari `WA_SURVEY_TEMPLATE` dengan mengganti `[Nama Tamu]`, `[Nama Instansi]`, `[Tanggal Kunjungan]`, `[Tujuan Kunjungan]`, dan `[Link Survei]`.
   - Petugas menekan tombol `Kirim WhatsApp` (membuka `https://wa.me/<628xxx>?text=<encodeURIComponent(pesan)>` di tab baru dengan `target="_blank"` dan `rel="noopener"`).
   - Petugas dapat menandai status pengiriman menjadi `Terkirim` (`SENT`) atau `Gagal Terkirim` (`FAILED`).
   - Jika status `FAILED`, tersedia tombol `Kirim Ulang` untuk membuka kembali tautan WhatsApp dan memperbarui statusnya.

## Data
Menggunakan kunci berikut dari `src/config.ts`:
- `APP_CONFIG.agencyName`
- `APP_CONFIG.surveyScheduleHourWib` (`17`)
- `APP_CONFIG.surveyScheduleLabel` (`17.00 WIB`)
- `APP_CONFIG.defaultSurveyUrl`
- `WA_SURVEY_TEMPLATE`
- `WA_STATUS_LABELS`

## Aturan dan rumus
1. **Deduplikasi Harian (`buildDailySurveyQueue`)**:
   - Ambil seluruh kunjungan pada tanggal `dateKey` (`YYYY-MM-DD` WIB), urutkan dari waktu kedatangan terawal ke terbaru.
   - Simpan `Set` nomor telepon tamu (`guest.phoneNumber`).
   - Untuk kunjungan pertama dari suatu nomor telepon pada tanggal tersebut: `isDuplicatePhone = false` (menjadi penerima pesan survei).
   - Untuk kunjungan berikutnya dengan nomor telepon yang sama pada tanggal yang sama: `isDuplicatePhone = true` (tidak dikirimi ulang agar tidak spam).
2. **Aturan Jendela Pukul 17.00 WIB (`getSurveyWindowStatus`)**:
   - Jika tanggal antrean lebih lama dari hari ini WIB, atau jika tanggal antrean sama dengan hari ini dan jam WIB saat ini >= `17` (`17:00 WIB`), maka status jendela adalah `READY` (*"Waktu pengiriman pukul 17.00 WIB sudah masuk — antrean siap dikirim."*).
   - Jika kunjungan hari ini sebelum pukul `17.00 WIB`, maka status jendela adalah `WAITING` (*"Jadwal pengiriman hari ini pukul 17.00 WIB."*).
   - Jika ada kunjungan yang masuk setelah pukul `17.00 WIB`, kunjungan tersebut otomatis berada di jendela `READY` untuk segera dikirim.
3. **Pembentukan Pesan & Tautan Resmi WhatsApp (`buildSurveyMessage`, `buildWhatsAppUrl`)**:
   - Gunakan `WA_SURVEY_TEMPLATE` dari `src/config.ts` secara utuh.
   - Encode pesan dengan `encodeURIComponent`.
   - Tautan: `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`.

## Input dan validasi

| Kolom | Sifat | Aturan Valid | Atribut HTML | Pesan Error |
| :--- | :--- | :--- | :--- | :--- |
| Tautan Survei SKM | Wajib | Harus diawali `https://` atau `http://` yang valid | `type="url"`, `name="surveyUrl"` | `Masukkan tautan survei yang valid, contoh: https://skm.contoh.go.id/survei.` |
| PIN Petugas Baru | Wajib | 4 sampai 8 digit angka | `type="text"`, `inputMode="numeric"`, `name="newAdminPin"` | `Masukkan PIN petugas berupa 4 sampai 8 digit angka, contoh: 1234.` |

## Tampilan dan teks
- Tab navigasi ketiga: `Survei WhatsApp`.
- Penanda status jendela pukul `17.00 WIB` memakai warna status amber/hijau disertai ikon.
- Tombol aksi per item antrean:
  - Link `Kirim WhatsApp` (`target="_blank" rel="noopener"`)
  - Tombol `Tandai Terkirim`
  - Tombol `Tandai Gagal`
  - Jika `FAILED`: link/tombol `Kirim Ulang`
- Kondisi kosong: *"Belum ada kunjungan pada tanggal yang dipilih."*

## Kasus uji

| ID | Input | Hasil yang diharapkan | Sumber |
| :--- | :--- | :--- | :--- |
| UJ-5-01 | 2 kunjungan dari nomor `6281234567890` dan 1 dari `6285678901234` pada tanggal sama | Hanya 2 baris aktif penerima survei; kunjungan kedua dari nomor sama ditandai duplikat | PRD 5.1 Deduplikasi |
| UJ-5-02 | `buildSurveyMessage` untuk `Budi Santoso`, `16 Desember 2026`, `Konsultasi & Perizinan` | Mengandung nama tamu, instansi, tanggal, tujuan, dan tautan survei aktif sesuai template | PRD 5.2 |
| UJ-5-03 | `buildWhatsAppUrl('6281234567890', 'Halo Budi')` | Menghasilkan `https://wa.me/6281234567890?text=Halo%20Budi` | Bagian 6 Tautan |
| UJ-5-04 | Kunjungan pukul `17.15 WIB` hari ini | `getSurveyWindowStatus` mengembalikan `READY` (langsung siap kirim) | PRD 5.1 Lewat 17.00 WIB |
| UJ-5-05 | Simpan tautan `"bukan-url"` atau PIN `"ab"` | Validasi menolak dengan pesan error di bawah kolom terkait | Tambahan (validasi) |

## Di luar lingkup
- Pengiriman otomatis latar belakang tanpa klik petugas (dibatasi aturan browser-only Bagian 5).

## Pertanyaan terbuka
Tidak ada. Pengaturan tautan `wa.me` dan penyimpanan lokal sudah disetujui pada Tahap 1 (`1A`).
