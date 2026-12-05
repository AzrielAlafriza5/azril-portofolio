import { ProjectItem } from '../types/portfolio';

/**
 * KONFIGURASI PROYEK TEKNOLOGI
 * ---------------------------------------------------------------------------
 * Setiap proyek memiliki:
 * - coverImage & gallery[] yang independen (tidak berbagi satu gambar yang sama).
 * - Untuk deployment Vercel permanen, tempatkan file Anda di:
 *   public/images/projects/<slug>/cover.png, screenshot-01.png, dst.
 *   lalu perbarui path di bawah ini, atau gunakan panel Pengelola Galeri di website.
 * - documentUrl: isi dengan link asli (Google Drive, Google Docs, PDF, GitHub, dll.).
 *   Jika kosong (""), tombol "Lihat Dokumen Asli" otomatis dinonaktifkan.
 */
export const projectsData: ProjectItem[] = [
  {
    id: 'mediconnect-pro',
    number: '01',
    slug: 'mediconnect',
    title: 'MEDICONNECT PRO',
    category: 'Android Application / Healthcare Technology',
    shortDescription:
      'Pengembangan aplikasi konsultasi dokter online berbasis Android dengan konsep layanan konsultasi kesehatan terpadu.',
    problemStatement:
      'Masyarakat sering membutuhkan akses informasi kesehatan awal, pemantauan kondisi pribadi, serta konsultasi dokter secara cepat tanpa harus selalu datang langsung ke fasilitas kesehatan.',
    solution:
      'Merancang aplikasi mobile berbasis Android yang menggabungkan layanan konsultasi kesehatan online, pemantauan kondisi harian melalui health tracker, dan alat bantu kalkulator medis dalam satu antarmuka yang mudah dipahami.',
    contribution:
      'Perancangan konsep produk, desain UI/UX aplikasi Android, pemetaan alur fitur konsultasi, dan perancangan modul alat bantu kesehatan.',
    features: [
      'Konsultasi kesehatan online',
      'Health tracker harian',
      'Kalkulator medis terintegrasi',
    ],
    technologies: ['Android', 'UI/UX Design', 'Healthcare System', 'Mobile Architecture'],
    coverImage: '/src/assets/images/mediconnect_pro_cover_1796457749816.jpg',
    coverFitMode: 'cover',
    gallery: [
      {
        id: 'mediconnect-cover',
        src: '/src/assets/images/mediconnect_pro_cover_1796457749816.jpg',
        caption: 'Visual Utama — Antarmuka Aplikasi Android MediConnect Pro',
        kind: 'mockup',
        fitMode: 'cover',
      },
    ],
    documentUrl: '',
    documentLabel: 'Lihat Dokumen Asli',
  },
  {
    id: 'iot-esport-monitor',
    number: '02',
    slug: 'iot-esport',
    title: 'IOT HEART RATE MONITOR FOR E-SPORT PLAYERS',
    category: 'Internet of Things / Healthcare Technology',
    shortDescription:
      'Proyek pengembangan perangkat pemantau detak jantung pemain e-sport menggunakan teknologi Internet of Things.',
    problemStatement:
      'Pemain e-sport kompetitif mengalami beban kognitif dan tekanan stres tinggi selama pertandingan, namun kondisi detak jantung mereka jarang terpantau secara terukur.',
    solution:
      'Mengembangkan perangkat keras IoT yang mampu membaca sinyal detak jantung pemain secara berkelanjutan selama sesi bermain untuk membantu pengamatan kondisi fisiologis.',
    contribution:
      'Perancangan konsep perangkat IoT, integrasi sensor detak jantung, dan perancangan alur pemantauan data biometrik pemain.',
    features: [
      'Sensor pembacaan detak jantung real-time',
      'Perangkat ringkas untuk pemain e-sport',
      'Konektivitas pemantauan berbasis IoT',
    ],
    technologies: ['Internet of Things', 'Heart Rate Sensor', 'Microcontroller', 'Telemetry'],
    coverImage: '/src/assets/images/iot_esport_cover_1796457750899.jpg',
    coverFitMode: 'cover',
    gallery: [
      {
        id: 'iot-esport-cover',
        src: '/src/assets/images/iot_esport_cover_1796457750899.jpg',
        caption: 'Konsep Perangkat Pemantau Detak Jantung Pemain E-Sport',
        kind: 'hardware',
        fitMode: 'cover',
      },
    ],
    documentUrl: '',
    documentLabel: 'Lihat Dokumen Asli',
  },
  {
    id: 'iot-igd-monitoring',
    number: '03',
    slug: 'iot-igd',
    title: 'IOT EMERGENCY ROOM HEART RATE MONITORING',
    category: 'Internet of Things / Healthcare Technology',
    shortDescription:
      'Sistem monitoring dan pemantauan detak jantung pasien IGD secara online dengan integrasi Telegram untuk pengiriman informasi pemantauan.',
    problemStatement:
      'Pemantauan kondisi detak jantung pasien di ruang IGD memerlukan penyampaian informasi yang cepat dan dapat diakses secara jarak jauh oleh tenaga terkait.',
    solution:
      'Membangun sistem IoT monitoring detak jantung pasien IGD yang terhubung secara online dan terintegrasi dengan bot Telegram untuk mengirimkan informasi pemantauan secara langsung.',
    contribution:
      'Perancangan arsitektur sistem IoT medis, integrasi sensor ke jaringan online, dan konfigurasi pengiriman notifikasi pemantauan melalui Telegram.',
    features: [
      'Pemantauan detak jantung pasien IGD secara online',
      'Integrasi otomatis ke Telegram Bot',
      'Pencatatan dan pengiriman informasi kondisi secara cepat',
    ],
    technologies: ['Internet of Things', 'Telegram Bot API', 'Heart Rate Sensor', 'Online Monitoring'],
    coverImage: '/src/assets/images/iot_igd_cover_1796457751009.jpg',
    coverFitMode: 'cover',
    gallery: [
      {
        id: 'iot-igd-cover',
        src: '/src/assets/images/iot_igd_cover_1796457751009.jpg',
        caption: 'Modul Monitoring & Telemetri Detak Jantung Pasien IGD',
        kind: 'hardware',
        fitMode: 'cover',
      },
    ],
    documentUrl: '',
    documentLabel: 'Lihat Dokumen Asli',
  },
  {
    id: 'rfid-attendance',
    number: '04',
    slug: 'rfid-attendance',
    title: 'RFID STUDENT ATTENDANCE SYSTEM',
    category: 'IoT / Automation System',
    shortDescription:
      'Sistem absensi siswa berbasis RFID yang dikembangkan untuk SMP Wahid Hasyim Jipo, Kepohbaru, Bojonegoro.',
    problemStatement:
      'Proses pencatatan kehadiran siswa secara manual memerlukan waktu lebih lama dan rentan terhadap kesalahan rekapitulasi administrasi sekolah.',
    solution:
      'Mengimplementasikan sistem absensi otomatis berbasis kartu RFID sehingga siswa cukup melakukan pemindaian kartu pada perangkat pembaca untuk mencatat kehadiran secara terstruktur.',
    contribution:
      'Pengembangan sistem absensi berbasis RFID untuk lingkungan sekolah di SMP Wahid Hasyim Jipo, Kepohbaru, Bojonegoro.',
    features: [
      'Pemindaian kartu identitas siswa berbasis RFID',
      'Otomatisasi pencatatan kehadiran harian',
      'Mendukung rekapitulasi data kehadiran siswa sekolah',
    ],
    technologies: ['RFID-Based System', 'Internet of Things', 'Automation', 'Database Design'],
    coverImage: '/src/assets/images/rfid_attendance_cover_1796457751389.jpg',
    coverFitMode: 'cover',
    gallery: [
      {
        id: 'rfid-cover',
        src: '/src/assets/images/rfid_attendance_cover_1796457751389.jpg',
        caption: 'Perangkat Terminal Absensi RFID & Kartu Identitas Siswa',
        kind: 'hardware',
        fitMode: 'cover',
      },
    ],
    documentUrl: '',
    documentLabel: 'Lihat Dokumen Asli',
  },
  {
    id: 'it-azril-clas',
    number: '05',
    slug: 'it-azril-clas',
    title: 'IT AZRIL CLAS',
    category: 'Web Development / Education Technology',
    shortDescription:
      'Platform administrasi kelas berbasis website yang dikembangkan untuk pengelolaan aktivitas pembelajaran secara terstruktur dan interaktif.',
    problemStatement:
      'Pengelolaan kelas seperti absensi, distribusi materi, pengumpulan tugas, hingga motivasi belajar peserta sering tersebar di berbagai platform terpisah.',
    solution:
      'Membangun platform administrasi kelas berbasis web yang menyatukan dashboard admin dan siswa dengan fitur gamifikasi (XP, login streak, leaderboard) serta rekap dan ekspor data.',
    contribution:
      'Perancangan antarmuka, pengembangan frontend & alur sistem dashboard admin dan siswa, sistem gamifikasi pembelajaran, serta fitur rekap data.',
    features: [
      'Dashboard admin & dashboard siswa',
      'Manajemen siswa, absensi, dan pengumpulan tugas',
      'Distribusi materi pembelajaran',
      'Sistem XP, login streak, dan leaderboard',
      'Rekap dan ekspor data administrasi kelas',
    ],
    technologies: ['Web Development', 'Frontend Development', 'Database & System Design', 'UI/UX Design'],
    coverImage: '/src/assets/images/it_azril_clas_cover_1796457753296.jpg',
    coverFitMode: 'cover',
    gallery: [
      {
        id: 'azril-clas-cover',
        src: '/src/assets/images/it_azril_clas_cover_1796457753296.jpg',
        caption: 'Tampilan Platform Web Administrasi Kelas IT Azril Clas',
        kind: 'screenshot',
        fitMode: 'cover',
      },
    ],
    documentUrl: '',
    documentLabel: 'Lihat Dokumen Asli',
  },
  {
    id: 'azriel-startup',
    number: '06',
    slug: 'azriel-startup',
    title: 'AZRIEL STARTUP',
    category: 'Artificial Intelligence / 3D Web Experience',
    shortDescription:
      'Konsep platform asisten pengerjaan dokumen berbasis AI dengan visualisasi lingkungan kantor virtual 3D.',
    problemStatement:
      'Alur penerimaan, pemrosesan, pemformatan, dan pemeriksaan dokumen digital sering terasa kaku dan kurang memberikan pengalaman kolaborasi virtual yang intuitif.',
    solution:
      'Mengonsepkan platform asisten dokumen berbasis AI Agent terintegrasi Gemini AI yang divisualisasikan dalam ruang kerja kantor virtual 3D interaktif.',
    contribution:
      'Perancangan konsep produk AI & 3D web, pemetaan alur kerja AI Agent untuk pemrosesan hingga pemeriksaan dokumen, dan eksplorasi visual lingkungan kantor virtual 3D.',
    features: [
      'Lingkungan kantor virtual 3D',
      'AI Agent terintegrasi Gemini AI',
      'Alur penerimaan tugas & pemrosesan dokumen',
      'Pemformatan dan pemeriksaan dokumen otomatis',
    ],
    technologies: ['Gemini AI', 'AI Agent', '3D Web Experience', 'Google AI Studio', 'UI/UX Design'],
    coverImage: '/src/assets/images/azriel_startup_cover_1796457751775.jpg',
    coverFitMode: 'cover',
    gallery: [
      {
        id: 'azriel-startup-cover',
        src: '/src/assets/images/azriel_startup_cover_1796457751775.jpg',
        caption: 'Konsep Visual Lingkungan Kantor Virtual 3D & Alur AI Agent',
        kind: 'mockup',
        fitMode: 'cover',
      },
    ],
    documentUrl: '',
    documentLabel: 'Lihat Dokumen Asli',
  },
];
