# Pembuat CV ATS

Alat web untuk membuat CV satu kolom yang mudah dibaca ATS (Applicant Tracking
System), dengan pratinjau langsung, pemeriksaan ATS sederhana, dan unduhan PDF.
Data tersimpan di browser dan bisa disimpan sebagai file.

**Coba langsung:** https://khadiam.github.io/pembuat-cv-ats/

![Tampilan Pembuat CV ATS](docs/screenshot.png)

## Fitur

- Isian data diri, ringkasan, pengalaman, pendidikan, keahlian, dan sertifikasi.
  Setiap entri bisa ditambah, dihapus, dan diurutkan.
- Pratinjau ukuran A4 yang berubah saat mengetik.
- Judul bagian dan nama bulan dalam bahasa Indonesia atau Inggris.
- **Cek ATS**: kontak lengkap, format email, panjang ringkasan, jumlah poin per
  pengalaman, poin yang memuat angka hasil kerja, panjang poin, urutan tanggal,
  dan perkiraan jumlah halaman.
- **Unduh PDF** lewat dialog cetak browser. Saat dicetak, yang keluar hanya
  halaman CV, dengan teks asli (bukan gambar), sehingga tetap bisa dibaca ATS.
- Simpan dan buka data CV sebagai file JSON.

## Kenapa formatnya begini

ATS membaca CV sebagai teks. Tata letak yang aman:

- Satu kolom, tanpa tabel, tanpa ikon, dan tanpa teks di dalam gambar.
- Judul bagian standar seperti "Pengalaman Kerja" dan "Pendidikan".
- Font umum (Arial) dan tanggal dengan format yang konsisten.

## Cara kerja

- [`src/lib/cv.js`](src/lib/cv.js) berisi model data, format tanggal, pemeriksaan
  ATS (`atsChecks`), dan pembaca file (`importCv`). Pembaca file hanya mengambil
  field yang dikenal dan membuang sisanya.
- [`src/CvPage.jsx`](src/CvPage.jsx) menggambar halaman A4 (794 × 1123 piksel pada
  96 dpi). Halamannya diperkecil dengan `transform: scale` agar muat di layar, dan
  ukuran aslinya dipakai untuk memperkirakan jumlah halaman.
- CSS `@media print` menyembunyikan semua bagian aplikasi kecuali halaman CV,
  lalu mengatur ukuran kertas A4 dengan margin 14 mm.

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:5173/pembuat-cv-ats/
npm test        # unit test format tanggal, cek ATS, dan impor file
npm run build
```

Setiap push ke `main` menjalankan test, build, lalu menerbitkan hasilnya ke
GitHub Pages lewat [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

Data contoh di aplikasi memakai orang dan perusahaan fiktif.

## Teknologi

React 19, Vite, Tailwind CSS, Vitest. Font editor: Inter. Isi CV memakai Arial supaya aman dibaca ATS.
