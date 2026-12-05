import { useState } from 'react';
import { ImagePlus, Settings2, User } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';

interface AboutProps {
  onOpenMediaManager: (tab?: 'profile') => void;
}

export function About({ onOpenMediaManager }: AboutProps) {
  const { profile } = usePortfolioMedia();
  const [imgError, setImgError] = useState(false);

  const hasPhoto = Boolean(profile.profileImage) && !imgError;

  return (
    <section id="tentang-saya" className="relative border-t border-[#343D30] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Portrait / Profile Photo Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden rounded-2xl border border-[#343D30] bg-[#171A17] p-4">
              {hasPhoto ? (
                <div className="relative h-full min-h-[340px] w-full overflow-hidden rounded-xl bg-[#101510]">
                  <img
                    src={profile.profileImage}
                    alt={`Foto profil ${profile.fullName}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101510]/80 via-transparent to-transparent" />
                </div>
              ) : (
                <div className="relative flex h-full min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#343D30] bg-[radial-gradient(circle_at_top,#1e271c,#101510_75%)] p-8 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#343D30] bg-[#171A17] text-[#B5D45D]">
                    <User className="h-9 w-9" />
                  </div>
                  <p className="mt-5 font-display text-lg font-semibold text-[#F5F7EF]">
                    Slot Foto Profil
                  </p>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#A1AA9B]">
                    Tempatkan foto profil Anda di{' '}
                    <code className="font-mono text-xs text-[#DCECB8]">
                      public{profile.profileImageHint}
                    </code>{' '}
                    atau unggah pratinjau langsung.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenMediaManager('profile')}
                    className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium text-[#B5D45D] transition-colors hover:border-[#B5D45D]"
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>Atur Foto Profil</span>
                  </button>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between px-1 text-xs text-[#A1AA9B]">
                <span className="font-mono">{profile.fullName}</span>
                <button
                  type="button"
                  onClick={() => onOpenMediaManager('profile')}
                  className="inline-flex items-center gap-1.5 font-medium text-[#DCECB8] transition-colors hover:text-[#B5D45D]"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  <span>Konfigurasi Foto</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Editorial Bio & Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-7"
          >
            <p className="font-mono text-xs font-medium tracking-widest text-[#B5D45D]">
              Tentang Saya
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F7EF] sm:text-4xl">
              {profile.aboutHeadline}
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-[#A1AA9B]">
              {profile.aboutParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Structured Identity Table */}
            <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-[#343D30] pt-8 sm:grid-cols-2">
              {profile.info.map((item) => (
                <div key={item.label} className="space-y-1">
                  <dt className="font-mono text-xs text-[#A1AA9B]">{item.label}</dt>
                  <dd className="text-sm font-medium text-[#F5F7EF]">{item.value}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
