# PRD-4.2 Pemilihan Tujuan Kunjungan (Langkah 2 dari 3)

Sumber PRD: Bagian 4.2 (Langkah 2 dari 3: Pemilihan Tujuan Kunjungan)

## Tujuan
Tamu dapat memilih tujuan kunjungan antara bertemu pegawai tertentu atau mengakses salah satu dari tiga layanan publik sebelum meninjau ringkasan kunjungan.

## Alur
1. Layar menampilkan penanda `Langkah 2 dari 3`, ringkasan singkat nama tamu yang sedang mendaftar, serta dua kategori tujuan utama: **Bertemu Orang / Pegawai** dan **Ke Pelayanan**.
2. Jika tamu memilih **Bertemu Orang / Pegawai**:
   - Sistem langsung menampilkan daftar pegawai yang berstatus aktif (`isActive === true`) dari `employees`, lengkap dengan kolom pencarian cepat berdasarkan nama atau jabatan serta kolom opsional `Keperluan / Catatan Janji Temu`.
   - Tamu memilih salah satu pegawai aktif, lalu menekan tombol `Lanjutkan` ke Langkah 3.
3. Jika tamu memilih **Ke Pelayanan**:
   - Sistem langsung menampilkan 3 pilihan layanan publik (`Konsultasi & Perizinan`, `Monitoring & Pengawasan`, `Penertiban & Gangguan Frekuensi`) beserta deskripsi lengkapnya dari PRD.
   - Tamu memilih salah satu layanan, boleh mengisi catatan singkat (opsional), lalu menekan tombol `Lanjutkan` ke Langkah 3.
4. Tombol `Kembali` mengembalikan tamu ke Langkah 1.

## Data
Menggunakan kunci berikut dari `src/config.ts`:
- `PUBLIC_SERVICES` (3 layanan publik beserta deskripsi lengkap)
- `INITIAL_EMPLOYEES` (sumber awal daftar pegawai di penyimpanan lokal)
- `WIZARD_STEPS`

## Aturan dan rumus
1. **Filter Pegawai Aktif (`getActiveEmployees`)**:
   - Hanya pegawai dengan `isActive === true` yang ditampilkan pada daftar pilihan Langkah 2.
   - Pencarian cepat mencocokkan teks (huruf kecil/besar diabaikan, spasi tepi dihapus) terhadap `employee.name` dan `employee.position`.
2. **Validasi Pemilihan Tujuan (`validateStepTwoSelection`)**:
   - Jika kategori `MEET_EMPLOYEE`, `employeeId` wajib terisi dan harus merujuk ke pegawai yang aktif.
   - Jika kategori `PUBLIC_SERVICE`, `serviceCategory` wajib terisi dan harus termasuk salah satu dari 3 kode layanan di `PUBLIC_SERVICES`.
   - Kolom `appointmentNote` bersifat opsional (maksimal 200 karakter setelah di-trim).

## Input dan validasi

| Kolom | Sifat | Aturan Valid | Atribut HTML | Pesan Error |
| :--- | :--- | :--- | :--- | :--- |
| Kategori Tujuan | Wajib | Harus memilih `Bertemu Orang / Pegawai` atau `Ke Pelayanan` | Tombol radio / pilihan | `Pilih kategori tujuan kunjungan Anda terlebih dahulu.` |
| Nama Pegawai | Kondisional (wajib jika `MEET_EMPLOYEE`) | Harus memilih salah satu pegawai aktif | `name="employeeId"` | `Pilih nama pegawai yang ingin Anda temui, contoh: Ir. Hendra Wijaya, M.T.` |
| Jenis Pelayanan | Kondisional (wajib jika `PUBLIC_SERVICE`) | Harus memilih salah satu dari 3 layanan | `name="serviceCategory"` | `Pilih jenis pelayanan yang Anda tuju, contoh: Konsultasi & Perizinan.` |
| Keperluan / Catatan | Opsional | Maksimal 200 karakter | `type="text"`, `name="appointmentNote"` | `Catatan maksimal 200 karakter.` |

## Tampilan dan teks
- Judul bagian: `Pilih Tujuan Kunjungan`
- Dua kategori utama:
  - `Bertemu Orang / Pegawai`
  - `Ke Pelayanan`
- Daftar layanan publik beserta deskripsi persis PRD:
  1. **Konsultasi & Perizinan**: *Bantuan informasi dan proses terkait Izin Stasiun Radio (ISR/perizinan frekuensi), sertifikasi operator radio (REOR/ORU), dan pembayaran SPP/BHP.*
  2. **Monitoring & Pengawasan**: *Pemantauan penggunaan spektrum frekuensi radio, pengukuran teknis, serta pengawasan alat dan perangkat telekomunikasi di lapangan.*
  3. **Penertiban & Gangguan Frekuensi**: *Tindak lanjut laporan penyalahgunaan frekuensi, perangkat telekomunikasi tidak sesuai ketentuan, serta penanganan gangguan frekuensi.*
- Kondisi kosong pada pencarian pegawai: tampil pesan *"Tidak ada pegawai aktif yang cocok dengan pencarian Anda."*
- Tombol aksi di bagian bawah: `Kembali` dan `Lanjutkan`.

## Kasus uji

| ID | Input | Hasil yang diharapkan | Sumber |
| :--- | :--- | :--- | :--- |
| UJ-4.2-01 | Daftar pegawai berisi 36 aktif dan 1 nonaktif | `getActiveEmployees` hanya menampilkan 36 pegawai aktif | PRD 4.2 & 6.2 |
| UJ-4.2-02 | Cari pegawai dengan kata kunci `"emilya"` | Menampilkan `Emilya Yanti` | PRD 4.2 & Daftar Pegawai |
| UJ-4.2-03 | Pilih `MEET_EMPLOYEE` tanpa memilih pegawai, tekan `Lanjutkan` | Muncul error wajib memilih pegawai dan tidak lanjut ke Langkah 3 | Tambahan (validasi) |
| UJ-4.2-04 | Pilih `PUBLIC_SERVICE` lalu pilih `KONSULTASI_PERIZINAN` | Valid dan meneruskan pilihan layanan ke Langkah 3 | PRD 4.2 |
| UJ-4.2-05 | Pilih `PUBLIC_SERVICE` tanpa memilih satu pun dari 3 layanan | Muncul error wajib memilih layanan | Tambahan (validasi) |

## Di luar lingkup
- Penyimpanan log kunjungan dan nomor registrasi pada Langkah 3 (`PRD-4.3`).
- Tambah/ubah/nonaktifkan data pegawai pada halaman petugas (`PRD-6.2`).

## Keputusan Tampilan & Data Fitur
- Pilihan daftar pegawai menggunakan daftar pilihan dengan kotak pencarian cepat langsung di layar (`1A`).
- Daftar pegawai awal diisi 37 nama pegawai dari gambar yang dikirim pengguna.

## Pertanyaan terbuka
Tidak ada. Semua pertanyaan sudah dijawab pengguna.
