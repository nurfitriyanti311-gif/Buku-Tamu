# PRODUCT.md — Buku Tamu Digital & Survei Kepuasan Masyarakat

Dokumen ini merangkum daftar fitur dari PRD, urutan pengerjaan, ketergantungan antarfitur, serta hal-hal yang perlu diputuskan sebelum pembangunan dimulai.

## Daftar Fitur

| Kode | Nama Fitur | Prioritas | Ketergantungan | Status |
| :--- | :--- | :--- | :--- | :--- |
| PRD-4.1 | Langkah 1: Identifikasi Status Tamu (Tamu Lama & Tamu Baru) | Tinggi | - | Selesai |
| PRD-4.2 | Langkah 2: Pemilihan Tujuan Kunjungan (Bertemu Pegawai & Pelayanan) | Tinggi | PRD-4.1, PRD-6.2 | Selesai |
| PRD-4.3 | Langkah 3: Konfirmasi & Bukti Kunjungan Selesai (Mode Kios) | Tinggi | PRD-4.1, PRD-4.2 | Selesai |
| PRD-6.1 | Halaman Petugas: Akses PIN, Riwayat Kunjungan & Ekspor Data | Sedang | PRD-4.3 | Selesai |
| PRD-6.2 | Halaman Petugas: Manajemen Data Pegawai | Tinggi | - | Selesai |
| PRD-5 & PRD-6.3 | Monitoring & Pengiriman Survei WhatsApp (Jadwal 17.00 WIB) | Sedang | PRD-4.3 | Selesai |

*(Catatan urutan kerja: PRD-6.2 disiapkan datanya di konfigurasi awal agar PRD-4.2 bisa langsung menampilkan daftar pegawai aktif, lalu antarmuka manajemen pegawai dilengkapi pada tahap fitur petugas.)*

---

## Hal Ambigu, Bertentangan, dan Belum Tertulis di PRD

### 1. Pertentangan dengan Batasan Teknis (Browser-Only)
- **Database (`guests`, `employees`, `visits`):** PRD Bagian 7 merancang skema basis data server, sedangkan aturan proyek melarang server dan basis data. Penggantinya adalah penyimpanan lokal browser (`localStorage`) dalam satu kunci.
- **Pengiriman Otomatis WhatsApp pukul 17.00 WIB:** PRD Bagian 5 meminta tugas latar belakang server (*Cron Job*) dan WhatsApp Business API. Karena aplikasi berjalan sepenuhnya di browser tanpa server maupun panggilan API eksternal, pengiriman tidak bisa otomatis di latar belakang dan diganti dengan antrean siap kirim menggunakan tautan resmi `https://wa.me/...` di halaman petugas.

### 2. Pertentangan dengan Panduan Desain Proyek
- **Elemen Dekoratif & Bayangan Kartu:** PRD Bagian 3 meminta latar pola titik-titik (*dot grid*), bayangan di setiap kartu, label kapital kecil `LANGKAH 1 DARI 3` di atas judul, dan warna sekunder kuning emas untuk tombol utama Tamu Baru. Panduan desain proyek melarang pola titik dekoratif, bayangan pada kartu statis, label kecil berhuruf kapital di atas judul, dan membatasi warna aksen menjadi satu warna utama. Hal ini akan diputuskan lebih rinci pada Tahap 2 (`DESIGN.md`).
- **Emoji di Antarmuka:** Template pesan WhatsApp di PRD memakai emoji jari telunjuk (👉). Untuk antarmuka web, emoji tidak dipakai; untuk isi template pesan WhatsApp tetap mengikuti PRD atau disesuaikan jika diminta.

### 3. Hal yang Belum Tertulis di PRD
- **Identitas Instansi & Data Contoh:** Nama instansi di PRD masih memiliki dua pilihan (*Balai Monitor Spektrum Frekuensi Radio* / *Unit Layanan Infrastruktur Digital*). Belum ada daftar pegawai awal, tautan survei SKM default, maupun PIN default untuk halaman petugas.
- **Validasi Nomor Telepon & Duplikasi Tamu Baru:** PRD meminta nomor telepon unik (`628xxx`), tetapi belum menjelaskan apakah pendaftaran Tamu Baru dengan nomor yang sudah ada ditolak, diarahkan memakai data lama, atau diperbarui.
- **Format Nomor Registrasi & Ekspor:** Belum ditetapkan format nomor antrean/registrasi kunjungan di layar sukses serta format ekspor bawaan (CSV atau XLSX) yang berjalan di browser.
- **Akses Halaman Petugas:** PRD menyebut tautan dilindungi login/PIN petugas, tetapi belum menetapkan panjang/nilai PIN awal dan apakah petugas bisa mengganti PIN.

---

## Keputusan Tahap 1 (Disetujui Pengguna)
1. **Penyimpanan & Survei WhatsApp (1A):** Seluruh data tamu, pegawai, kunjungan, dan pengaturan disimpan di `localStorage` browser dalam satu kunci. Pengiriman survei WhatsApp pukul 17.00 WIB diwakili oleh antrean pesan di halaman petugas yang dikirim satu per satu melalui tautan resmi `https://wa.me/...`, lengkap dengan aturan deduplikasi harian dan log status.
2. **Instansi & Data Contoh (2A):** Nama instansi ditetapkan menjadi **Balai Monitor Spektrum Frekuensi Radio dan Infrastruktur Digital Kelas II Bengkulu**, lengkap dengan data pegawai dari daftar satker, 3 data contoh tamu, dan PIN petugas awal `1234` yang dapat diubah di halaman petugas.
3. **Duplikasi Nomor Telepon Saat Daftar Baru (3A):** Jika nomor telepon sudah terdaftar, sistem menampilkan pemberitahuan beserta tombol pintasan untuk langsung memakai data tamu yang sudah ada.
4. **Penyesuaian Teknis Lainnya:** Nomor registrasi kunjungan memakai angka urut biasa (`1`, `2`, `3`, dst.) yang mereset setiap pergantian bulan, dan ekspor riwayat kunjungan mendukung format PDF, CSV, Excel (`.xlsx`), serta Dokumen Word (`.docx`).
