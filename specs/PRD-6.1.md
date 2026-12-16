# PRD-6.1 Halaman Petugas: Akses PIN, Riwayat Kunjungan & Ekspor Data

Sumber PRD: Bagian 6 (Fitur Halaman Petugas — Poin 1 Dashboard Riwayat Kunjungan & proteksi PIN)

## Tujuan
Petugas dapat masuk ke halaman petugas dengan PIN, memantau serta menyaring riwayat kunjungan tamu, dan mengekspor laporan kunjungan ke format PDF, CSV, Excel (.xlsx), atau Dokumen Word (.docx).

## Alur
1. Pada bagian bawah halaman tamu, petugas menekan tautan `Petugas? Lihat riwayat kunjungan ›`.
2. Sistem menampilkan layar **Masuk Halaman Petugas** berisi kolom `PIN Petugas`, tombol `Kembali ke Buku Tamu`, dan tombol `Masuk`.
3. Jika PIN sesuai dengan PIN tersimpan (`1234` secara bawaan), sistem membuka halaman petugas dengan tab navigasi (`Riwayat Kunjungan`, `Data Pegawai`, `Survei WhatsApp`).
4. Di tab **Riwayat Kunjungan**, petugas dapat:
   - Memfilter kunjungan berdasarkan tanggal awal, tanggal akhir, jenis tujuan (`Semua`, `Bertemu Pegawai`, `Ke Pelayanan`), dan kategori layanan (jika tujuan `Ke Pelayanan` atau `Semua`).
   - Melihat jumlah total kunjungan sesuai filter beserta detail setiap kunjungan (Nomor Registrasi, Tanggal & Jam WIB, Nama Tamu, Instansi, Nomor Telepon, Tujuan, Catatan, dan Status Survei WhatsApp).
   - Memilih format ekspor (`PDF (.pdf)`, `CSV (.csv)`, `Excel (.xlsx)`, atau `Dokumen Word (.docx)`) lalu menekan `Unduh Laporan` untuk mengunduh laporan baris kunjungan yang sedang tampil.
5. Tombol `Keluar ke Mode Tamu` mengembalikan aplikasi ke layar pendaftaran tamu Langkah 1.

## Data
Menggunakan kunci berikut dari `src/config.ts`:
- `APP_CONFIG.agencyName`
- `APP_CONFIG.defaultAdminPin` (`1234`)
- `APP_CONFIG.adminLinkLabel`
- `PUBLIC_SERVICES`
- `WA_STATUS_LABELS`

## Aturan dan rumus
1. **Verifikasi PIN (`verifyAdminPin`)**:
   - Bandingkan `input.trim()` dengan `adminPin` tersimpan.
2. **Filter Riwayat Kunjungan (`filterVisits`)**:
   - Urutkan kunjungan dari yang paling baru (`visitTimestamp` menurun).
   - Cocokkan tanggal WIB (`getWibDateKey`) >= `startDate` (jika diisi) dan <= `endDate` (jika diisi).
   - Cocokkan `visitType` jika filter bukan `ALL`.
   - Cocokkan `serviceCategory` jika filter kategori layanan dipilih.
3. **Susunan Kolom Ekspor (`buildVisitsReportTable`)**:
   - Kolom tetap untuk semua format: `No`, `Tanggal`, `Jam WIB`, `Nama Tamu`, `Nomor Telepon`, `Alamat`, `Instansi`, `Jenis Tujuan`, `Tujuan Detail`, `Catatan`, `Status Survei WA`.
4. **Format File Ekspor**:
   - **CSV (`.csv`)**: UTF-8 BOM (`\uFEFF`), escape tanda kutip ganda untuk sel yang mengandung koma atau kutip.
   - **Excel (`.xlsx`)**: Satu lembar kerja `Riwayat Kunjungan` berisi baris judul dan seluruh baris data.
   - **PDF (`.pdf`)**: Halaman A4 lanskap berisi judul instansi, judul laporan, tanggal cetak, dan tabel data kunjungan.
   - **Dokumen Word (`.docx`)**: Dokumen A4 lanskap berisi judul instansi, judul laporan, tanggal cetak, dan tabel data kunjungan.

## Input dan validasi

| Kolom | Sifat | Aturan Valid | Atribut HTML | Pesan Error |
| :--- | :--- | :--- | :--- | :--- |
| PIN Petugas | Wajib | Tidak kosong dan cocok dengan `adminPin` | `type="password"`, `inputMode="numeric"`, `name="adminPin"` | `PIN petugas salah, contoh PIN awal: 1234.` |
| Format Ekspor | Wajib | Salah satu dari `pdf`, `csv`, `xlsx`, `docx` | `name="exportFormat"` | - |

## Tampilan dan teks
- Judul layar PIN: `Masuk Halaman Petugas`
- Judul dashboard: `Riwayat Kunjungan`
- Pilihan `Format Ekspor`: `PDF (.pdf)`, `CSV (.csv)`, `Excel (.xlsx)`, `Dokumen Word (.docx)`.
- Tombol: `Kembali ke Buku Tamu`, `Masuk`, `Unduh Laporan` (atau `Menyiapkan…` saat memproses), `Reset Filter`, `Keluar ke Mode Tamu`.
- Kondisi kosong saat filter tidak menemukan hasil: *"Belum ada kunjungan yang sesuai dengan filter."*

## Kasus uji

| ID | Input | Hasil yang diharapkan | Sumber |
| :--- | :--- | :--- | :--- |
| UJ-6.1-01 | Masukkan PIN `1234` | `verifyAdminPin` mengembalikan `true` | Keputusan Tahap 1 |
| UJ-6.1-02 | Masukkan PIN `9999` | `verifyAdminPin` mengembalikan `false` dan tampil pesan error | Tambahan (validasi) |
| UJ-6.1-03 | Filter `visitType = 'PUBLIC_SERVICE'` dan `serviceCategory = 'KONSULTASI_PERIZINAN'` | Hanya mengembalikan kunjungan pelayanan Konsultasi & Perizinan | PRD 6.1 |
| UJ-6.1-04 | `buildVisitsCsv` dengan nama instansi mengandung koma `"PT Maju, Jaya"` | Output diawali `\uFEFF`, kolom ter-escape menjadi `"PT Maju, Jaya"` | PRD 6.1 & Tambahan |
| UJ-6.1-05 | `buildVisitsExcelBytes` untuk 1 kunjungan | Menghasilkan berkas `.xlsx` valid (header ZIP `PK`) | Iterasi pengguna |
| UJ-6.1-06 | `buildVisitsPdfBytes` untuk 1 kunjungan | Menghasilkan berkas `.pdf` valid (diawali `%PDF-`) | Iterasi pengguna |
| UJ-6.1-07 | `buildVisitsWordBytes` untuk 1 kunjungan | Menghasilkan berkas `.docx` valid (header ZIP `PK`) | Iterasi pengguna |

## Di luar lingkup
- Tambah/ubah/nonaktifkan pegawai (`PRD-6.2`).
- Antrean kirim WhatsApp `wa.me`, pengaturan link SKM, dan ganti PIN (`PRD-5 & PRD-6.3`).

## Keputusan Tampilan Fitur
- Daftar riwayat kunjungan ditampilkan sebagai tabel rapi di layar komputer dan daftar ringkas per kunjungan di layar ponsel (`1A`).

## Pertanyaan terbuka
Tidak ada. Semua pertanyaan sudah dijawab pengguna.
