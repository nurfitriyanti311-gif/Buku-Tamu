# DESIGN.md — Keputusan Desain & Token Visual

Dokumen ini mencatat seluruh keputusan desain yang disetujui pengguna pada Tahap 2 serta aturan tampilan tetap aplikasi **Buku Tamu Digital**.

## Keputusan Desain Pengguna

| Aspek | Pilihan Disetujui | Keterangan |
| :--- | :--- | :--- |
| Kesan visual | Formal dan tenang | Jenis huruf IBM Plex Sans (ketebalan 400, 500, 600) |
| Warna aksen | Biru (`blue`) | Satu warna aksen utama untuk tombol utama, elemen terpilih, dan cincin fokus |
| Sapaan pengguna | Anda | Bahasa Indonesia formal sesuai EYD V |
| Susunan halaman | Langkah bertahap | Alur pendaftaran 3 langkah sesuai PRD |
| Posisi aksi utama | Di akhir konten | Tombol utama berada di bagian bawah kartu isi formulir |
| Gambar | Logo resmi & gambar dari tim | 3 logo instansi di header, logo menu Tamu & Tamu Baru, dan latar belakang gelombang biru dari tim dengan alt berbahasa Indonesia |
| Pilihan status Langkah 1 | Berdampingan di desktop, bertumpuk di ponsel | Logo gambar dari tim di sebelah judul opsi (tanpa kotak ikon di atas judul) dan penanda langkah 1-2-3 |
| Pilihan pegawai Langkah 2 | Daftar pilihan dengan kotak pencarian cepat | Memudahkan pemindaian nama pegawai langsung di layar |
| Daftar riwayat kunjungan | Tabel di desktop, daftar ringkas di ponsel | Data tetap terbaca nyaman di layar 360 px |

## Penyesuaian dari Panduan Desain PRD

Untuk menjaga kesederhanaan, keterbacaan, dan keterjangkauan kontras sesuai pedoman proyek:
- Latar belakang halaman memakai warna bersih `bg-neutral-50` tanpa pola titik dekoratif.
- Kartu kontainer memakai warna putih `bg-white` dengan sudut `rounded-2xl` tanpa bayangan pada elemen statis.
- Penanda langkah ditampilkan dengan kalimat yang jelas (misalnya `Langkah 1 dari 3`) tanpa label berhuruf kapital kecil di atas judul.
- Seluruh aksi utama memakai warna aksen biru (`bg-blue-700`) agar konsisten dan memiliki kontras tinggi.

## Token Visual Tetap

- **Latar halaman:** `bg-neutral-50`
- **Kartu dan panel:** `bg-white rounded-2xl`
- **Garis tepi (input, tabel, pemisah):** `border-neutral-200`
- **Sudut tombol dan input:** `rounded-xl`
- **Sudut badge:** `rounded-full`
- **Teks utama:** `text-neutral-900`
- **Teks pendukung:** `text-neutral-600`
- **Teks placeholder:** `text-neutral-500`
- **Tombol utama:** `bg-blue-700 hover:bg-blue-800 text-white`
- **Teks aksen:** `text-blue-700`
- **Elemen terpilih:** `border-blue-700 bg-blue-50`
- **Cincin fokus:** `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700`
- **Angka:** `tabular-nums`
- **Status:** Pasangan `-800` dan `-50` (hijau berhasil, merah gagal, amber peringatan, netral informasi) disertai ikon dan label teks.
- **Aksesibilitas:** Dirancang mulai lebar 360 px, aksi utama terlihat tanpa menggulir pada layar 360 × 740 px, area sentuh minimal 44 × 44 px, teks minimal 14 px, dan teks di dalam kolom input minimal 16 px.
