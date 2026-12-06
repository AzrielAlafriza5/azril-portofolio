import { useState } from 'react';
import { ImagePlus, Settings2, User } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';
import { getImageRenderProps } from '../utils/imageStyle';

interface AboutProps {
  canEdit?: boolean;
  onOpenEditor?: (tab?: 'profile') => void;
}

export function About({ canEdit = false, onOpenEditor }: AboutProps) {
  const { profile } = usePortfolioMedia();
  const [imgError, setImgError] = useState(false);

  const hasPhoto = Boolean(profile.profileImage) && !imgError;
  const renderProps = getImageRenderProps(profile.profileTransform, 'cover');

  return (
    <section
      id="tentang-saya"
      className="relative scroll-mt-16 border-t border-[#343D30] py-6 lg:py-8"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Vertical Portrait Profile Photo Area (3:4 Aspect Ratio) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-center lg:col-span-4"
          >
            <div className="liquid-glass w-full max-w-[250px] overflow-hidden rounded-2xl p-3 sm:max-w-[275px]">
              {hasPhoto ? (
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#101510]">
                  <img
                    src={profile.profileImage}
                    alt={`Foto profil ${profile.fullName}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    style={renderProps.style}
                    className={`h-full w-full ${renderProps.objectClass}`}
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="liquid-glass-subtle relative flex aspect-[3/4] w-full flex-col items-center justify-center overflow-hidden rounded-xl p-5 text-center">
                  <div className="liquid-glass-subtle flex h-14 w-14 items-center justify-center rounded-2xl text-[#B5D45D]">
                    <User className="h-7 w-7" />
                  </div>
                  <p className="mt-3.5 font-display text-base font-semibold text-[#F5F7EF]">
                    {profile.fullName}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1AA9B]">
                    Mahasiswa Teknik Informatika & Creative Technologist.
                  </p>
                  {canEdit && onOpenEditor && (
                    <button
                      type="button"
                      onClick={() => onOpenEditor('profile')}
                      className="liquid-glass-subtle liquid-glass-interactive mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium text-[#B5D45D]"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Atur Foto Profil</span>
                    </button>
                  )}
                </div>
              )}

              <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-[#A1AA9B]">
                <span className="font-mono">{profile.fullName}</span>
                {canEdit && onOpenEditor && (
                  <button
                    type="button"
                    onClick={() => onOpenEditor('profile')}
                    className="inline-flex items-center gap-1 font-medium text-[#DCECB8] transition-colors hover:text-[#B5D45D]"
                  >
                    <Settings2 className="h-3 w-3" />
                    <span>Edit Foto</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>

          {/* Editorial Bio & Complete Identity Grid */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-8"
          >
            <p className="font-mono text-xs font-medium tracking-widest text-[#B5D45D]">
              Tentang Saya
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#F5F7EF] sm:text-3xl lg:text-4xl">
              {profile.aboutHeadline}
            </h2>

            <div className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[#A1AA9B] sm:text-[15px]">
              {profile.aboutParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Compact 2-Row Identity Table so all 5 fields fit comfortably on screen */}
            <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-[#343D30] pt-4 sm:grid-cols-2 lg:grid-cols-3">
              {profile.info.map((item) => {
                const isUniversity = item.label === 'Universitas';
                return (
                  <div
                    key={item.label}
                    className={`space-y-0.5 ${isUniversity ? 'sm:col-span-2 lg:col-span-2' : ''}`}
                  >
                    <dt className="font-mono text-[11px] text-[#A1AA9B]">{item.label}</dt>
                    <dd className="text-sm font-medium text-[#F5F7EF]">{item.value}</dd>
                  </div>
                );
              })}
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
