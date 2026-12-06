import { useState } from 'react';
import { Award, Expand, ImagePlus } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';
import { AchievementItem, GalleryImage } from '../types/portfolio';
import { getImageRenderProps } from '../utils/imageStyle';

interface AchievementsProps {
  onOpenLightbox: (images: GalleryImage[], initialIndex: number, title: string) => void;
  canEdit?: boolean;
  onOpenEditor?: (tab?: 'achievements') => void;
}

function AchievementCard({
  item,
  onOpenLightbox,
  canEdit,
  onOpenEditor,
}: {
  item: AchievementItem;
  onOpenLightbox: (images: GalleryImage[], initialIndex: number, title: string) => void;
  canEdit: boolean;
  onOpenEditor?: (tab?: 'achievements') => void;
}) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - y) * 8,
      rotateY: (x - 0.5) * 8,
      glowX: x * 100,
      glowY: y * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="liquid-glass liquid-glass-interactive relative overflow-hidden rounded-2xl p-7"
    >
      {/* Dynamic hover lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 hover:opacity-100"
        style={{
          background: `radial-gradient(380px circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(181, 212, 93, 0.11), transparent 70%)`,
        }}
      />

      <div className="relative z-10 flex flex-col justify-between gap-6">
        <div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#A1AA9B]">
              <span className="font-mono text-[#B5D45D]">Prestasi</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#DCECB8]">{item.year}</span>
            </div>
            <div className="liquid-glass-subtle flex h-10 w-10 items-center justify-center rounded-xl text-[#B5D45D]">
              <Award className="h-5 w-5" />
            </div>
          </div>

          <h3 className="mt-4 font-display text-2xl font-bold text-[#F5F7EF]">{item.title}</h3>
          <p className="mt-2 text-sm text-[#A1AA9B]">{item.category}</p>
        </div>

        {/* Certificate / Documentation Images Area */}
        <div className="border-t border-[#343D30] pt-5">
          {item.images.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#DCECB8]">
                  Dokumentasi & Sertifikat ({item.images.length})
                </span>
                {canEdit && onOpenEditor && (
                  <button
                    type="button"
                    onClick={() => onOpenEditor('achievements')}
                    className="text-xs font-medium text-[#B5D45D] hover:underline"
                  >
                    Kelola Foto
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {item.images.map((img, idx) => {
                  const renderProps = getImageRenderProps(img, 'contain');
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => onOpenLightbox(item.images, idx, item.title)}
                      className="liquid-glass-subtle liquid-glass-interactive group relative aspect-[4/3] overflow-hidden rounded-lg"
                    >
                      <img
                        src={img.src}
                        alt={img.caption || item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        style={renderProps.style}
                        className={`h-full w-full p-1 transition-transform duration-200 ${renderProps.objectClass}`}
                      />
                      <span className="absolute right-2 bottom-2 rounded bg-[#101510]/85 p-1 text-[#F5F7EF] opacity-0 transition-opacity group-hover:opacity-100">
                        <Expand className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="liquid-glass-subtle flex flex-col items-start justify-between gap-3 rounded-xl p-4 sm:flex-row sm:items-center">
              <p className="text-xs leading-relaxed text-[#A1AA9B]">{item.note}</p>
              {canEdit && onOpenEditor && (
                <button
                  type="button"
                  onClick={() => onOpenEditor('achievements')}
                  className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#B5D45D]"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Tambah Foto</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function Achievements({
  onOpenLightbox,
  canEdit = false,
  onOpenEditor,
}: AchievementsProps) {
  const { achievements } = usePortfolioMedia();

  return (
    <section id="prestasi" className="relative scroll-mt-16 border-t border-[#343D30] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div>
          <p className="font-mono text-xs font-medium tracking-widest text-[#B5D45D]">
            Prestasi
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F7EF] sm:text-4xl">
            Pengakuan & Kompetisi.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {achievements.map((item) => (
            <AchievementCard
              key={item.id}
              item={item}
              onOpenLightbox={onOpenLightbox}
              canEdit={canEdit}
              onOpenEditor={onOpenEditor}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
