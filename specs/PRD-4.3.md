# PRD-4.3 Konfirmasi & Bukti Kunjungan Selesai (Langkah 3 dari 3)

Sumber PRD: Bagian 4.3 (Langkah 3 dari 3: Konfirmasi & Bukti Kunjungan Selesai)

## Tujuan
Tamu dapat memeriksa ringkasan data diri dan tujuan kunjungannya, menyimpan kunjungan dengan nomor registrasi urut bulanan, lalu melihat bukti selesai sebelum layar kembali otomatis ke awal.

## Alur
1. Layar menampilkan penanda `Langkah 3 dari 3` dan ringkasan kunjungan: data tamu (`Nama Lengkap`, `Nomor Telepon`, `Alamat`, `Instansi / Perusahaan`), tujuan kunjungan (`Bertemu Pegawai` atau `Ke Pelayanan` beserta catatan jika ada), serta perkiraan waktu kedatangan saat ini.
2. Tamu dapat menekan `Kembali` untuk mengubah pilihan di Langkah 2, atau menekan `Konfirmasi & Selesai` untuk menyimpan kunjungan.
3. Saat tombol `Konfirmasi & Selesai` ditekan:
   - Sistem membuat nomor registrasi urut biasa (`1`, `2`, `3`, dan seterusnya) yang otomatis kembali ke `1` setiap pergantian bulan.
   - Sistem menetapkan status awal survei WhatsApp `SCHEDULED` (atau langsung ditandai siap kirim jika kunjungan lewat pukul 17.00 WIB sesuai aturan harian).
   - Data kunjungan ditambahkan ke daftar `visits` di penyimpanan lokal.
4. Layar beralih ke **Layar Sukses**:
   - Menampilkan pesan ucapan terima kasih, nomor registrasi kunjungan, informasi jadwal survei WhatsApp pukul `17.00 WIB`, serta hitung mundur otomatis kembali ke Langkah 1 selama 6 detik.
   - Tamu juga dapat menekan tombol `Selesai Sekarang` untuk langsung kembali ke Langkah 1 tanpa menunggu hitung mundur.

## Data
Menggunakan kunci berikut dari `src/config.ts`:
- `APP_CONFIG.kioskAutoResetSeconds` (`6`)
- `APP_CONFIG.surveyScheduleHourWib` (`17`)
- `APP_CONFIG.surveyScheduleLabel` (`17.00 WIB`)
- `PUBLIC_SERVICES`

## Aturan dan rumus
1. **Nomor Registrasi Bulanan (`generateRegistrationNumber`)**:
   - Ambil kunci bulan waktu WIB (`YYYY-MM`, misalnya `2026-12`) dari waktu kunjungan.
   - Saring kunjungan pada bulan yang sama, ambil nilai urut tertinggi (atau jumlah kunjungan bulan itu), lalu tambah `1`.
   - Kembalikan angka urut biasa tanpa awalan dan tanpa nol di depan, misalnya `1`, `2`, `3`, `10`.
   - Saat berganti bulan (misalnya `2027-01`), tidak ada kunjungan di bulan baru sehingga nomor otomatis dimulai lagi dari `1`.
2. **Format Tanggal & Jam Indonesia (`formatDateId`, `formatTimeWib`)**:
   - Tanggal: format Indonesia, contoh `16 Desember 2026`.
   - Jam: titik pemisah jam dan menit diikuti `WIB`, contoh `08.50 WIB`.
3. **Status Awal Survei WhatsApp (`determineInitialWaStatus`)**:
   - Default setiap kunjungan baru adalah `SCHEDULED` agar terpantau di antrean survei halaman petugas.
4. **Reset Kiosk Otomatis**:
   - Timer berjalan tiap 1 detik dari `6` hingga `0`, lalu mengembalikan tampilan ke Langkah 1 dan mengosongkan state tamu serta tujuan sementara.

## Input dan validasi
- Tidak ada kolom input teks baru pada Langkah 3. Tombol `Konfirmasi & Selesai` hanya aktif apabila `selectedGuest` dan tujuan kunjungan valid tersedia.

## Tampilan dan teks
- Judul Langkah 3: `Konfirmasi Kunjungan`
- Daftar ringkasan rapi berisi: Nama Lengkap, Nomor Telepon, Instansi / Perusahaan, Tujuan Kunjungan, Catatan (jika diisi), dan Waktu Kedatangan.
- Tombol aksi: `Kembali` dan `Konfirmasi & Selesai`.
- Layar Sukses: judul `Terima Kasih, Kunjungan Tercatat`, nomor registrasi ukuran menonjol `tabular-nums`, keterangan survei WhatsApp pukul `17.00 WIB`, hitung mundur *"Kembali ke halaman awal dalam X detik..."*, dan tombol `Selesai Sekarang`.

## Kasus uji

| ID | Input | Hasil yang diharapkan | Sumber |
| :--- | :--- | :--- | :--- |
| UJ-4.3-01 | Belum ada kunjungan di bulan baru (`2027-01-01`) | `generateRegistrationNumber` mengembalikan `1` | Iterasi pengguna (reset bulanan) |
| UJ-4.3-02 | Sudah ada 2 kunjungan (`1`, `2`) di bulan `2026-12` pada hari berbeda | `generateRegistrationNumber` mengembalikan `3` | Iterasi pengguna |
| UJ-4.3-03 | Timestamp `2026-12-16T08:50:00+07:00` | `formatDateId` -> `16 Desember 2026`, `formatTimeWib` -> `08.50 WIB` | Bagian 6 Format Indonesia |
| UJ-4.3-04 | Konfirmasi kunjungan tamu `Budi Santoso` ke `Emilya Yanti` | Tersimpan di `visits` dengan nomor urut `3` dan `waSurveyStatus: 'SCHEDULED'` | PRD 4.3 & Iterasi |

## Di luar lingkup
- Halaman petugas (`PRD-6.1`, `PRD-6.2`, `PRD-6.3`).

## Pertanyaan terbuka
Tidak ada. Seluruh perilaku Langkah 3 sudah mengikuti keputusan Tahap 1 (`6` detik), pembaruan iterasi (nomor urut `1, 2, 3` reset bulanan), dan pedoman desain.
