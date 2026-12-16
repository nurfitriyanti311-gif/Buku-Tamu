# PRD-6.2 Halaman Petugas: Manajemen Data Pegawai

Sumber PRD: Bagian 6 (Fitur Halaman Petugas — Poin 2 Manajemen Data Pegawai)

## Tujuan
Petugas dapat menambah, mengubah, serta mengaktifkan atau menonaktifkan data pegawai agar daftar pegawai pada Langkah 2 selalu sesuai dengan kondisi kantor terbaru.

## Alur
1. Di halaman petugas, petugas membuka tab **Data Pegawai**.
2. Sistem menampilkan daftar seluruh pegawai (aktif dan nonaktif) beserta kolom pencarian, tombol `Tambah Pegawai`, serta tombol `Ubah` dan `Nonaktifkan` / `Aktifkan` di setiap baris pegawai.
3. Saat petugas menambah atau mengubah pegawai:
   - Muncul formulir berisi `Nama Lengkap Pegawai` (wajib) dan `Jabatan / Tim Kerja` (opsional).
   - Setelah divalidasi dan disimpan, perubahan langsung tersimpan ke penyimpanan lokal dan langsung berlaku di Langkah 2.
4. Saat petugas menekan `Nonaktifkan` atau `Aktifkan`, status `isActive` pegawai langsung berubah sehingga pegawai nonaktif tidak muncul di pilihan tamu Langkah 2 tanpa menghapus riwayat kunjungan lamanya.

## Data
Menggunakan kunci berikut dari `src/config.ts`:
- `INITIAL_EMPLOYEES`
- `EmployeeRecord`

## Aturan dan rumus
1. **Validasi Formulir Pegawai (`validateEmployeeForm`)**:
   - `name`: setelah di-trim wajib minimal 2 karakter.
   - `position`: opsional, spasi tepi dihapus, maksimal 100 karakter.
2. **Penambahan Pegawai (`addEmployeeRecord`)**:
   - Membuat ID unik `emp-${Date.now()}` dan `isActive: true`.
3. **Pengubahan Status Aktif (`toggleEmployeeActive`)**:
   - Membalik nilai `isActive` untuk ID pegawai terkait tanpa mengubah atau menghapus data kunjungan lama.

## Input dan validasi

| Kolom | Sifat | Aturan Valid | Atribut HTML | Pesan Error |
| :--- | :--- | :--- | :--- | :--- |
| Nama Lengkap Pegawai | Wajib | Setelah di-trim minimal 2 karakter | `type="text"`, `name="employeeName"` | `Masukkan nama lengkap pegawai, contoh: Emilya Yanti.` |
| Jabatan / Tim Kerja | Opsional | Maksimal 100 karakter | `type="text"`, `name="employeePosition"` | `Jabatan maksimal 100 karakter.` |

## Tampilan dan teks
- Tab navigasi di halaman petugas: `Riwayat Kunjungan` dan `Data Pegawai`.
- Judul bagian: `Data Pegawai`
- Badge status per pegawai: `Aktif` (`bg-emerald-50 text-emerald-800`) dan `Nonaktif` (`bg-neutral-100 text-neutral-800`).
- Tombol: `Tambah Pegawai`, `Simpan`, `Batal`, `Ubah`, `Nonaktifkan`, `Aktifkan`.

## Kasus uji

| ID | Input | Hasil yang diharapkan | Sumber |
| :--- | :--- | :--- | :--- |
| UJ-6.2-01 | Tambah pegawai `name: " Dewi Sartika "` dan `position: "Analis"` | Tersimpan dengan `name` ter-trim dan `isActive: true` | PRD 6.2 |
| UJ-6.2-02 | Tambah pegawai dengan nama kosong `""` | Muncul pesan error di bawah kolom Nama Lengkap Pegawai | Tambahan (validasi) |
| UJ-6.2-03 | Nonaktifkan pegawai `emp-08` (`Emilya Yanti`) | `isActive` menjadi `false` dan `getActiveEmployees` tidak menampilkannya lagi | PRD 6.2 & 4.2 |
| UJ-6.2-04 | Ubah jabatan `emp-08` menjadi `"Koordinator Layanan"` | Jabatan terperbarui tanpa mengubah ID maupun riwayat kunjungan lama | PRD 6.2 |

## Di luar lingkup
- Monitoring & pengiriman survei WhatsApp 17.00 WIB serta ubah PIN/link SKM (`PRD-5 & PRD-6.3`).

## Pertanyaan terbuka
Tidak ada. Pengelolaan pegawai memakai daftar ringkas dengan formulir tambah/ubah di bagian atas daftar.
