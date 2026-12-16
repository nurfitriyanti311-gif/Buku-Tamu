# PRD-4.1 Identifikasi Status Tamu (Langkah 1 dari 3)

Sumber PRD: Bagian 4.1 (Langkah 1 dari 3: Identifikasi Status Tamu — Opsi A Tamu & Opsi B Tamu Baru)

## Tujuan
Tamu dapat mengenali dirinya sebagai tamu terdaftar lewat nomor telepon atau mendaftarkan data diri sebagai tamu baru sebelum memilih tujuan kunjungan.

## Alur
1. Layar menampilkan pertanyaan pembuka dan dua pilihan status: **Tamu** (sudah pernah terdaftar) dan **Tamu Baru** (belum pernah terdaftar).
2. Jika tamu memilih **Masuk sebagai Tamu**:
   - Muncul tampilan **Cari Data Tamu** dengan kolom `Nomor Telepon` serta tombol `Kembali` dan `Cari`.
   - Saat tombol `Cari` ditekan, nomor telepon dinormalisasi lalu dicocokkan dengan daftar tamu di penyimpanan lokal.
   - Jika ditemukan: sistem menampilkan ringkasan profil tamu (`Nama Lengkap`, `Nomor Telepon`, `Alamat`, `Instansi / Perusahaan`) beserta tombol `Kembali` dan `Lanjutkan` ke Langkah 2.
   - Jika tidak ditemukan: sistem menampilkan pemberitahuan *"Nomor belum terdaftar"* beserta tombol pintasan `Daftar sebagai Tamu Baru` (mengisi awal nomor telepon yang baru dicari).
3. Jika tamu memilih **Daftar sebagai Tamu Baru**:
   - Muncul formulir **Data Tamu Baru** dengan keterangan *"Lengkapi data diri Anda"* dan tombol `Kembali` serta `Lanjutkan`.
   - Saat tombol `Lanjutkan` ditekan, seluruh kolom divalidasi.
   - Jika nomor telepon ternyata sudah terdaftar di sistem: muncul pemberitahuan bahwa nomor sudah terdaftar beserta tombol pintasan untuk langsung memakai data tamu yang ada.
   - Jika valid dan belum terdaftar: data tamu baru disimpan (atau disiapkan menuju Langkah 2 dan tersimpan penuh saat konfirmasi akhir, sekaligus tersedia di daftar tamu) lalu berlanjut ke Langkah 2.

## Data
Menggunakan kunci berikut dari `src/config.ts`:
- `APP_CONFIG.storageKey`
- `INITIAL_GUESTS`
- `WIZARD_STEPS`

## Aturan dan rumus
1. **Normalisasi Nomor Telepon Indonesia (`normalizePhoneNumber`)**:
   - Hapus spasi, tanda hubung (`-`), titik, tanda kurung, dan karakter non-angka selain tanda `+` di awal.
   - Jika diawali `+62`, ubah awalan `+62` menjadi `62`.
   - Jika diawali `0`, ubah awalan `0` menjadi `62`.
   - Jika sudah diawali `62`, pertahankan.
   - Simpan nomor sebagai angka saja dalam format `628xxx`.
2. **Format Tampilan Nomor Telepon (`formatPhoneDisplay`)**:
   - Nomor tersimpan `628xxx` ditampilkan kembali ke tamu dalam format yang mudah dibaca, misalnya `081234567890` (mengganti awalan `62` menjadi `0` untuk tampilan layar, sementara di data tersimpan tetap `628xxx`).
3. **Aturan Nomor Telepon Valid**:
   - Setelah dinormalisasi, harus diawali `628` dan memiliki panjang total 11 sampai 15 digit angka.
4. **Pencarian Tamu Terdaftar (`findGuestByPhone`)**:
   - Bandingkan hasil `normalizePhoneNumber(input)` dengan `guest.phoneNumber`.

## Input dan validasi

| Kolom | Sifat | Aturan Valid | Atribut HTML | Pesan Error |
| :--- | :--- | :--- | :--- | :--- |
| Nomor Telepon (Cari) | Wajib | Tidak kosong; setelah normalisasi harus diawali `628` dengan panjang 11–15 digit | `type="tel"`, `inputMode="tel"`, `autoComplete="tel"`, `name="searchPhone"` | `Masukkan nomor WhatsApp aktif yang valid, contoh: 081234567890.` |
| Nama Lengkap | Wajib | Setelah di-trim minimal 2 karakter | `type="text"`, `autoComplete="name"`, `name="fullName"` | `Masukkan nama lengkap Anda, contoh: Budi Santoso.` |
| Nomor Telepon (Baru) | Wajib | Tidak kosong; setelah normalisasi harus diawali `628` dengan panjang 11–15 digit | `type="tel"`, `inputMode="tel"`, `autoComplete="tel"`, `name="phoneNumber"` | `Masukkan nomor WhatsApp aktif yang valid, contoh: 081234567890.` |
| Alamat | Wajib | Setelah di-trim minimal 3 karakter | `type="text"`, `autoComplete="street-address"`, `name="address"` | `Masukkan alamat atau domisili Anda, contoh: Bantul, DIY.` |
| Instansi / Perusahaan | Wajib | Setelah di-trim minimal 2 karakter | `type="text"`, `autoComplete="organization"`, `name="organization"` | `Masukkan nama instansi atau perusahaan Anda, contoh: PT Maju Jaya.` |

Saat terjadi error validasi ketika tombol kirim ditekan, fokus berpindah otomatis ke kolom error pertama dan pesan error tampil tepat di bawah kolom terkait.

## Tampilan dan teks
- Judul bagian: `Identifikasi Status Tamu`
- Teks pembuka wajib PRD: *"Apakah Anda sudah pernah berkunjung sebelumnya?"*
- Kartu pilihan 1: judul `Tamu`, keterangan singkat `Sudah pernah berkunjung sebelumnya`, tombol `Masuk sebagai Tamu`.
- Kartu pilihan 2: badge `Baru` (atau `NEW` sesuai PRD), judul `Tamu Baru`, keterangan singkat `Belum pernah berkunjung sebelumnya`, tombol `Daftar sebagai Tamu Baru`.
- Layar Cari Data Tamu: judul `Cari Data Tamu`, input berlabel `Nomor Telepon`, placeholder `Contoh: 081234567890`, tombol `Kembali` dan `Cari`.
- Layar Profil Ditemukan: menampilkan Nama Lengkap, Nomor Telepon, Alamat, dan Instansi/Perusahaan dengan tombol `Kembali` dan `Lanjutkan`.
- Layar Nomor Tidak Ditemukan: pesan *"Nomor belum terdaftar"* dan tombol pintasan `Daftar sebagai Tamu Baru`.
- Layar Data Tamu Baru: judul `Data Tamu Baru`, subjudul *"Lengkapi data diri Anda"*, 4 kolom wajib dengan placeholder dari PRD (`Contoh: Budi Santoso`, `Contoh: 081234567890`, `Contoh: Bantul, DIY`, `Contoh: PT Maju Jaya / Hotel Maju Jaya`), tombol `Kembali` dan `Lanjutkan`.

## Kasus uji

| ID | Input | Hasil yang diharapkan | Sumber |
| :--- | :--- | :--- | :--- |
| UJ-4.1-01 | Cari dengan `081234567890` | Ditemukan tamu contoh `Budi Santoso` (`PT Maju Jaya`, `Bantul, DIY`) | PRD 4.1 & Data Contoh |
| UJ-4.1-02 | Cari dengan `+62 812-3456-7890` | Dinormalisasi menjadi `6281234567890` dan menemukan `Budi Santoso` | Tambahan (batas format) |
| UJ-4.1-03 | Cari dengan `089999999999` | Tampil pesan *"Nomor belum terdaftar"* dan tombol `Daftar sebagai Tamu Baru` | PRD 4.1 |
| UJ-4.1-04 | Cari dengan teks kosong atau `123` | Tampil pesan error di bawah kolom Nomor Telepon dan fokus ke kolom tersebut | Tambahan (validasi) |
| UJ-4.1-05 | Daftar Baru isi lengkap dengan nomor baru ` 081122334455 ` | Spasi terpotong, nomor tersimpan `6281122334455`, lanjut ke Langkah 2 | PRD 4.1 |
| UJ-4.1-06 | Daftar Baru dengan nomor `081234567890` yang sudah ada | Muncul pemberitahuan nomor sudah terdaftar beserta tombol pakai data lama | Keputusan Tahap 1 (3A) |
| UJ-4.1-07 | Daftar Baru dengan salah satu kolom kosong | Tampil pesan error di bawah kolom yang kosong dan fokus ke error pertama | Tambahan (validasi) |

## Di luar lingkup
- Pemilihan tujuan kunjungan (Pegawai / Pelayanan) pada Langkah 2 (`PRD-4.2`).
- Halaman konfirmasi dan mode reset otomatis kiosk pada Langkah 3 (`PRD-4.3`).
- Halaman petugas (`PRD-6.1`, `PRD-6.2`, `PRD-6.3`).

## Keputusan Tampilan Fitur
- Susunan dua pilihan status awal pada Langkah 1 (`Tamu` dan `Tamu Baru`) disusun berdampingan di layar komputer dan bertumpuk rapi di layar ponsel (`1A`), dengan logo gambar dari tim di sebelah judul opsi serta penanda langkah 1, 2, 3 di atas formulir.

## Pertanyaan terbuka
Tidak ada. Semua pertanyaan sudah dijawab pengguna.
