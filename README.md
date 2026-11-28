# Cari Formasi CASN 2026 (versi online)

Struktur:
- `public/index.html` : tampilan aplikasi
- `api/data.js`       : server kecil yang mengambil data terbaru dari BKN (cache 5 menit)
- `vercel.json`       : pengaturan (server di Singapura, batas waktu 30 detik)

## Cara memasang (gratis)
1. Di GitHub: **New repository**, beri nama `cari-formasi-casn`, lalu Create.
2. Klik **uploading an existing file**, seret isi folder ini (folder `public`, folder `api`, `vercel.json`, `README.md`), lalu **Commit changes**.
3. Buka vercel.com, **Sign Up with GitHub**, lalu **Add New > Project**, pilih repository tadi, dan klik **Deploy** tanpa mengubah pengaturan apa pun.
4. Setelah selesai, Anda mendapat alamat seperti `https://cari-formasi-casn.vercel.app`.

## Mengecek apakah data BKN berhasil diambil
- Buka `alamat-anda.vercel.app/api/data`. Jika muncul teks JSON panjang, berhasil.
- Jika muncul `{"error": ...}`, server BKN menolak permintaan dari Vercel. Aplikasi tetap terbuka dengan data cadangan per 27 Nov 2026.
- Di aplikasi, titik hijau di pojok kanan atas berarti data terbaru dari BKN berhasil dimuat.

Setiap kali Anda mengubah file di GitHub, Vercel memasang ulang otomatis.
