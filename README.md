# With You in 2026

Website statis untuk GitHub Pages. Tidak perlu server atau database.

## Cara mengisi foto dan cerita
1. Buka `content.js`.
2. Setiap bulan memiliki `message` dan `photos`.
3. Upload foto ke `assets/photos/`.
4. Isi `photos` dengan path relatif, maksimal 5 foto per bulan.

Contoh:
```js
{
  name: "January",
  title: "Januari",
  message: "Hari itu kita pergi...",
  photos: [
    { src: "assets/photos/january-1.jpg", caption: "Hari pertama kita..." },
    "assets/photos/january-2.jpg"
  ]
}
```

## Cara menambahkan musik
1. Upload file MP3 ke `assets/music/`.
2. Tambahkan ke array `playlist` di `content.js`:
```js
{ title: "Judul lagu", artist: "Penyanyi", src: "assets/music/lagu.mp3" }
```
Gunakan lagu yang kamu punya hak atau izin untuk digunakan. Browser biasanya membutuhkan satu ketukan pengguna sebelum musik bisa diputar.

## Mengubah pesan terakhir
Ubah `finalLetter` di `content.js`. Pesan dapat sepanjang yang kamu mau; website akan menampilkannya sebagai surat. Gunakan backtick (\`) untuk membungkus teks beberapa paragraf.

## Mengatur tanggal buka
Di `content.js`:
```js
unlockAt: "2027-01-01T00:00:00+07:00"
```
Waktu mengikuti WIB (UTC+7).

## Deploy ke GitHub Pages
1. Buat repository baru bernama `with-you-in-2026`.
2. Upload semua isi folder ini (index.html, style.css, app.js, content.js, README.md, dan folder assets).
3. Buka Settings → Pages.
4. Pada Build and deployment pilih Deploy from a branch.
5. Pilih branch `main` dan folder `/ (root)`, lalu Save.
6. Tunggu proses selesai. GitHub akan menampilkan alamat website.

## Catatan tentang penguncian
Penguncian ini berbasis waktu pada browser pengunjung. Ini cukup untuk kejutan personal, tetapi bukan sistem keamanan yang mustahil dilewati: jam perangkat dapat diubah atau kode sumber dapat diperiksa. Jangan masukkan informasi yang sangat pribadi atau rahasia.
