# Panduan Penyimpanan Gambar Statis (Vercel Deployment)

Folder `public/images/` disiapkan sebagai penyimpanan gambar statis permanen untuk portofolio **Azril Al Afriza**.

Struktur folder yang disarankan:
- `public/images/profile/` → Foto profil pribadi (misalnya `avatar.jpg`)
- `public/images/projects/mediconnect/` → Cover, screenshot, dan dokumentasi MediConnect Pro
- `public/images/projects/iot-esport/` → Foto perangkat dan dokumentasi IoT Heart Rate Monitor E-Sport
- `public/images/projects/iot-igd/` → Foto perangkat dan dokumentasi IoT Emergency Room
- `public/images/projects/rfid-attendance/` → Foto terminal RFID dan dokumentasi SMP Wahid Hasyim Jipo
- `public/images/projects/it-azril-clas/` → Screenshot dashboard admin, halaman siswa, dan fitur kelas
- `public/images/projects/azriel-startup/` → Visual kantor virtual 3D dan alur AI Agent
- `public/images/achievements/` → Foto sertifikat atau dokumentasi kompetisi
- `public/images/creative/` → Karya asli Graphic Design, Video Editing, Content Creation, dan PKKMB PDD

Cara mengganti secara permanen sebelum deploy ke Vercel:
1. Simpan file gambar Anda ke folder yang sesuai di dalam `public/images/`.
2. Perbarui path URL gambar pada file konfigurasi terpusat di `src/data/` (atau gunakan tombol **Pengelola Galeri** di website untuk preview langsung dan mengekspor konfigurasi JSON/TS terbaru).
