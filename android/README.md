# Jeda Android 1.0.0

Klien Android System WebView untuk https://jeda-mu.vercel.app/ dengan ikon adaptif, tampilan saat memuat, tombol coba lagi dan navigasi kembali. Memerlukan Android 8.0 atau lebih baru, WebView terkini dan koneksi internet. Data akun berasal dari layanan Jeda. Cookie aplikasi terpisah dari browser.

## Build

Gunakan Linux dengan JDK 21, zip, Android SDK Platform 35 dan Build Tools 35.0.0. Atur ANDROID_HOME, JEDA_KEYSTORE (lokasi absolut keystore dengan alias jeda), dan JEDA_PASSWORD melalui pengelola rahasia. Jalankan bash android/build.sh dari root. Hasil di android/build/Jeda-1.0.0.apk. Untuk pembaruan pertahankan sertifikat penandatangan dan naikkan versionCode manifest. Jangan commit rahasia atau kunci privat.

SHA-256 sertifikat rilis 1.0.0
`6d9ce7e83b9181ed9826c6ac38a6591de9ee70d817b4471b1a8552331c681deb`
