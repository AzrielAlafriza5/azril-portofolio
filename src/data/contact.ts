import { ContactChannel } from '../types/portfolio';

export const contactConfig = {
  title: 'Mari Membangun Sesuatu yang Bermakna.',
  description:
    'Memiliki ide, proyek, atau peluang kolaborasi? Mari terhubung dan menciptakan sesuatu yang bermanfaat.',
  primaryActionLabel: "Let's Collaborate",
  // Ubah ke 'whatsapp' jika ingin tombol utama mengarah ke WhatsApp setelah nomor diisi
  primaryTarget: 'email' as 'email' | 'whatsapp',
};

export const contactChannelsData: ContactChannel[] = [
  {
    id: 'email',
    label: 'Email',
    value: 'azrilalafriza5@gmail.com',
    url: 'mailto:azrilalafriza5@gmail.com',
    placeholderHint: 'azrilalafriza5@gmail.com',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    value: '',
    url: '',
    placeholderHint: 'https://wa.me/628xxxxxxxxxx',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: '',
    url: '',
    placeholderHint: 'https://linkedin.com/in/username',
  },
  {
    id: 'github',
    label: 'GitHub',
    value: '',
    url: '',
    placeholderHint: 'https://github.com/username',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    value: '',
    url: '',
    placeholderHint: 'https://instagram.com/username',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    value: '',
    url: '',
    placeholderHint: 'https://tiktok.com/@username',
  },
];
