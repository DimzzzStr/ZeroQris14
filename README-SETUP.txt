ZEROQRIS14 — PENGHITUNG PENGUNJUNG UNIK

ISI PROJECT
- index.html       Website ZeroQris14 + tampilan counter
- api/visit.js     API serverless untuk menghitung pengunjung
- README-SETUP.txt Panduan pemasangan

PENTING: JANGAN PISAHKAN FILE API DARI FOLDER api
Vercel membaca file api/visit.js sebagai endpoint /api/visit.
Kalau semua file diletakkan sejajar tanpa folder api, endpoint tersebut tidak dibuat.

CARA DEPLOY
1. Ekstrak ZIP ini.
2. Upload/import SELURUH isi folder project ke repository GitHub.
   Pastikan index.html berada di root project dan folder api tetap ada.
3. Import repository tersebut ke Vercel lalu deploy.
4. Buat database Upstash Redis (bisa melalui Vercel Marketplace).
5. Di Vercel > Project > Settings > Environment Variables, tambahkan:
   UPSTASH_REDIS_REST_URL     = REST URL dari Upstash
   UPSTASH_REDIS_REST_TOKEN   = REST TOKEN dari Upstash
   VISITOR_HASH_SECRET        = string acak panjang, rahasiakan
6. Redeploy project setelah Environment Variables disimpan.

HASIL
- Browser membuat ID acak dan menyimpannya di localStorage.
- API menghitung ID browser yang belum pernah tercatat.
- Total disimpan di Redis sehingga tetap ada lintas kunjungan/deploy.
- Tidak memakai atau menyimpan alamat IP.

BATASAN
Ini menghitung browser/profil browser, bukan identitas perangkat keras.
Browser lain, mode privat, atau penghapusan data situs dapat menghasilkan ID baru
dan dihitung lagi. Perlu koneksi internet dan konfigurasi Upstash agar counter aktif.

JANGAN memasukkan token Upstash atau VISITOR_HASH_SECRET ke index.html.
Semua nilai rahasia hanya disimpan di Environment Variables Vercel.
