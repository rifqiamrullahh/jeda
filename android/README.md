# Jeda Android 1.0.0

Klien Android System WebView untuk https://jeda-mu.vercel.app/ dengan ikon adaptif, tampilan saat memuat, tombol coba lagi dan navigasi kembali. Memerlukan Android 8.0 atau lebih baru, WebView terkini dan koneksi internet. Data akun berasal dari layanan Jeda. Cookie aplikasi terpisah dari browser.

## Build

Gunakan Linux dengan JDK 21, zip, Android SDK Platform 35 dan Build Tools 35.0.0. Atur ANDROID_HOME, JEDA_KEYSTORE (lokasi absolut keystore dengan alias jeda), dan JEDA_PASSWORD melalui pengelola rahasia. Jalankan bash android/build.sh dari root. Hasil di android/build/Jeda-1.1.0.apk. Untuk pembaruan pertahankan sertifikat penandatangan dan naikkan versionCode manifest. Jangan commit rahasia atau kunci privat.

SHA-256 sertifikat rilis 1.0.0
`6d9ce7e83b9181ed9826c6ac38a6591de9ee70d817b4471b1a8552331c681deb`

## 1.1.0 · Notifikasi pagi

Build menghasilkan build/Jeda-1.1.0.apk. Pasang sebagai pembaruan 1.0.0. Setelah masuk, buka Pengaturan → Notifikasi pagi, pilih jam dan tekan Aktifkan. Notifikasi menggunakan AlarmManager tanpa izin alarm presisi. Pengiriman dapat tertunda oleh penghemat daya. Jadwal dipasang kembali setelah reboot atau perubahan waktu lokal. Tombol Coba notifikasi mengirim satu contoh.

Aplikasi menerima waktu mulai atau relapse terakhir melalui WebMessagePort setelah data akun dimuat dan setiap kali tersimpan. Pengingat memakai salinan lokal terakhir, tidak mengambil data baru di latar belakang. Nama kebiasaan hanya disimpan jika diizinkan. Keluar atau berganti akun menghapus salinan pengingat. Tidak ada pengingat untuk mode contoh.

Uji logika dengan javac -d build/test src/Progress.java test/ProgressTest.java lalu java -ea -cp build/test id.qreativa.jeda.ProgressTest dari direktori android.

## 1.1.1 · Ikon dan pemulihan jadwal

Ikon tunas dan gelombang tersedia di peluncur, layar pemuatan, dan notifikasi. Saat aplikasi kembali aktif, Jeda memeriksa apakah jadwal hilang dan memasang ulang jika diperlukan. Penerima alarm tetap bekerja secara lokal dengan data terakhir tanpa membuka halaman. Setelah paksa berhenti, buka kembali aplikasi. Android dapat menunda alarm saat penghematan daya aktif.
