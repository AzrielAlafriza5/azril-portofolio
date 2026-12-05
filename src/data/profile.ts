import { ProfileConfig } from '../types/portfolio';

export const profileConfig: ProfileConfig = {
  brandMark: 'AZRIL.',
  fullName: 'Azril Al Afriza',
  heroGreeting: "HELLO, I'M AZRIL.",
  heroHeadline: 'Turning Ideas Into Digital Experiences.',
  heroDescription:
    'Saya menggabungkan teknologi, desain, dan kreativitas untuk membangun pengalaman digital yang bermakna.',
  aboutHeadline: 'Lebih dari Sekadar Developer.',
  aboutParagraphs: [
    'Saya adalah mahasiswa Teknik Informatika Universitas Nahdlatul Ulama Sunan Giri Bojonegoro yang memiliki ketertarikan pada pengembangan teknologi digital, UI/UX Design, Web Development, Artificial Intelligence, dan Internet of Things.',
    'Selain bidang teknologi, saya juga aktif dalam dunia multimedia, desain grafis, video editing, dan content creation. Saya senang mengeksplorasi ide, membangun produk digital, dan mengembangkan solusi yang menggabungkan kreativitas dengan teknologi.',
  ],
  roles: [
    'Web Developer',
    'UI/UX Designer',
    'Graphic Designer',
    'AI Enthusiast',
    'IoT Developer',
    'Video Editor',
    'Content Creator',
    'Creative Technologist',
  ],
  info: [
    { label: 'Nama', value: 'Azril Al Afriza' },
    { label: 'Pendidikan', value: 'S1 Teknik Informatika' },
    { label: 'Universitas', value: 'Universitas Nahdlatul Ulama Sunan Giri Bojonegoro' },
    { label: 'Lokasi', value: 'Bojonegoro, Jawa Timur, Indonesia' },
    { label: 'Bidang', value: 'Technology & Digital Creativity' },
  ],
  // Untuk penggunaan permanen di Vercel, simpan foto di public/images/profile/avatar.jpg
  // lalu ubah nilai di bawah menjadi '/images/profile/avatar.jpg'.
  profileImage: '',
  profileImageHint: '/images/profile/avatar.jpg',
  // Isi dengan URL file CV PDF (misalnya '/cv/Azril-Al-Afriza-CV.pdf' atau link Google Drive)
  cvUrl: '',
};
