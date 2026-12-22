# Jeda

Aplikasi Next.js dan CSS responsif untuk memantau satu kebiasaan per akun. Buka Masuk → Daftar untuk memulai. Mode contoh berisi simulasi 12 hari dan disimpan terpisah di browser. Hindari memasukkan informasi pribadi di mode contoh.

## Menjalankan aplikasi

1. Gunakan Node.js 24 dan jalankan `npm ci`.
2. Salin .env.example ke .env.local dan isi DATABASE_URL dari menu Connect di Neon. Jangan bagikan file ini. Skema sudah terpasang pada proyek Jeda. Untuk database baru, jalankan schema.sql di Neon SQL Editor.
3. Jalankan `npm run dev` dan buka http://localhost:3000.
4. Untuk produksi, isi DATABASE_URL dan APP_ORIGIN (alamat HTTPS aplikasi tanpa path) di pengaturan hosting. Gunakan `npm run build` lalu `npm start` atau impor repo ke hosting Next.js.

## Perilaku

- Durasi dihitung dari waktu mulai atau relapse terakhir. Check-in harian memakai tanggal lokal perangkat. Rekor dihitung dalam periode 24 jam penuh.
- Jeda 60 detik bisa diulang. Dorongan terlewati dicatat setelah dikonfirmasi.
- Setiap relapse memiliki tugas yang bisa diganti. Selesaikan tugas terbaru untuk melihat tugas sebelumnya.
- Kata sandi diproses dengan scrypt. Sesi memakai cookie HttpOnly selama 30 hari. Catatan akun tersimpan di PostgreSQL dan dapat dibaca administrator database. Perubahan bersamaan diperiksa berdasarkan versi.
- Belum tersedia verifikasi email atau pemulihan kata sandi. Sebelum membuka pendaftaran publik, tambahkan verifikasi email, pembatasan trafik di hosting, dan kebijakan penghapusan data.
