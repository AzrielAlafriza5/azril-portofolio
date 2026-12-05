import { CreativeWorkItem } from '../types/portfolio';

/**
 * KONFIGURASI KARYA KREATIF (GRAPHIC DESIGN, VIDEO EDITING, CONTENT CREATION, PKKMB PDD)
 * ------------------------------------------------------------------------------------
 * Tidak menggunakan gambar dummy sebagai karya asli.
 * Untuk menambahkan karya asli Anda secara permanen di Vercel:
 * Simpan file gambar di public/images/creative/<kategori>/<nama-file>.jpg
 * lalu isi coverImage dan array images[] pada masing-masing item di bawah ini.
 */
export const creativeWorksData: CreativeWorkItem[] = [
  {
    id: 'gd-publikasi-visual',
    title: 'Desain Grafis & Publikasi Visual',
    category: 'Graphic Design',
    description:
      'Kumpulan karya desain grafis, materi publikasi kegiatan, konten media sosial, dan tata letak visual komunikasi.',
    aspectClass: 'tall',
    coverImage: '',
    images: [],
    workUrl: '',
  },
  {
    id: 'gd-social-media',
    title: 'Desain Media Sosial & Identitas Visual',
    category: 'Graphic Design',
    description:
      'Eksplorasi desain visual untuk feed, poster publikasi, dan materi komunikasi digital dengan tipografi terstruktur.',
    aspectClass: 'square',
    coverImage: '',
    images: [],
    workUrl: '',
  },
  {
    id: 've-umkm-promo',
    title: 'Video Promosi — 3 Brand UMKM',
    category: 'Video Editing',
    description:
      'Penyuntingan video promosi dan pemasaran digital yang disesuaikan dengan karakter serta pesan visual masing-masing brand UMKM.',
    aspectClass: 'wide',
    coverImage: '',
    images: [],
    workUrl: '',
  },
  {
    id: 've-dokumentasi',
    title: 'Video Dokumentasi & Konten Digital',
    category: 'Video Editing',
    description:
      'Produksi video dokumentasi kegiatan dan materi video komunikasi visual menggunakan CapCut serta alur penyuntingan ritmis.',
    aspectClass: 'square',
    coverImage: '',
    images: [],
    workUrl: '',
  },
  {
    id: 'cc-tiktok-shopee',
    title: 'Konten Promosi Produk — TikTok & Shopee',
    category: 'Content Creation',
    description:
      'Pembuatan konten video pendek untuk platform TikTok dan Shopee dengan fokus pada pengenalan produk dan komunikasi visual yang menarik.',
    aspectClass: 'tall',
    coverImage: '',
    images: [],
    workUrl: '',
  },
  {
    id: 'pkkmb-pdd-showcase',
    title: 'Publikasi, Dekorasi & Dokumentasi PKKMB',
    category: 'PKKMB PDD',
    description:
      'Materi publikasi acara, desain visual dekorasi, serta dokumentasi rangkaian kegiatan Pengenalan Kehidupan Kampus bagi Mahasiswa Baru.',
    aspectClass: 'wide',
    coverImage: '',
    images: [],
    workUrl: '',
  },
];
