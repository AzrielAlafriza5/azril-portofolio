import { useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, ImagePlus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GalleryImage } from '../types/portfolio';
import { getImageRenderProps } from '../utils/imageStyle';

interface ProjectGalleryProps {
  title: string;
  images: GalleryImage[];
  onOpenLightbox: (images: GalleryImage[], initialIndex: number, title: string) => void;
  canEdit?: boolean;
  onManageImages?: () => void;
}

export function ProjectGallery({
  title,
  images,
  onOpenLightbox,
  canEdit = false,
  onManageImages,
}: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const safeIndex = activeIndex < images.length ? activeIndex : 0;
  const activeImage = images[safeIndex];

  const handlePrev = () => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  if (!activeImage) {
    return (
      <div className="liquid-glass-subtle flex aspect-[16/10] flex-col items-center justify-center rounded-2xl p-8 text-center">
        <p className="font-display text-base font-semibold text-[#F5F7EF]">
          Belum Ada Gambar Galeri
        </p>
        <p className="mt-2 max-w-sm text-xs text-[#A1AA9B]">
          Belum ada dokumentasi gambar tambahan pada proyek ini.
        </p>
        {canEdit && onManageImages && (
          <button
            type="button"
            onClick={onManageImages}
            className="liquid-glass-subtle liquid-glass-interactive mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-[#B5D45D]"
          >
            <ImagePlus className="h-4 w-4" />
            <span>Tambah Gambar</span>
          </button>
        )}
      </div>
    );
  }

  const defaultFit =
    activeImage.fitMode === 'contain' ||
    activeImage.kind === 'screenshot' ||
    activeImage.kind === 'mockup' ||
    activeImage.kind === 'diagram'
      ? 'contain'
      : 'cover';

  const renderProps = getImageRenderProps(activeImage, defaultFit);
  const hasError = Boolean(failedIds[activeImage.id]);

  return (
    <div className="space-y-4">
      {/* Main Interactive Frame */}
      <div
        onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStartX === null || images.length <= 1) return;
          const diff = e.changedTouches[0].clientX - touchStartX;
          if (diff > 40) handlePrev();
          if (diff < -40) handleNext();
          setTouchStartX(null);
        }}
        className="liquid-glass-subtle group relative aspect-[16/10] w-full overflow-hidden rounded-2xl"
      >
        <AnimatePresence mode="wait">
          {!hasError ? (
            <motion.button
              key={activeImage.id}
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => onOpenLightbox(images, safeIndex, title)}
              aria-label={`Perbesar gambar: ${activeImage.caption || title}`}
              className="block h-full w-full cursor-zoom-in focus-visible:outline-none"
            >
              <img
                src={activeImage.src}
                alt={activeImage.caption || title}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedIds((prev) => ({ ...prev, [activeImage.id]: true }))
                }
                style={renderProps.style}
                className={`h-full w-full transition-transform duration-300 ${renderProps.objectClass} ${
                  renderProps.objectClass === 'object-contain' ? 'p-2 sm:p-4' : ''
                }`}
              />
            </motion.button>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#101510] p-6 text-center">
              <p className="font-display text-sm font-semibold text-[#F5F7EF]">
                Gambar tidak dapat dimuat
              </p>
              <p className="mt-1 font-mono text-xs text-[#A1AA9B]">{activeImage.src}</p>
            </div>
          )}
        </AnimatePresence>

        {/* Controls Overlay */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Gambar sebelumnya"
              className="liquid-glass-subtle liquid-glass-interactive absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[#F5F7EF] hover:text-[#B5D45D]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Gambar berikutnya"
              className="liquid-glass-subtle liquid-glass-interactive absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[#F5F7EF] hover:text-[#B5D45D]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => onOpenLightbox(images, safeIndex, title)}
          aria-label="Buka mode layar penuh"
          className="liquid-glass-subtle liquid-glass-interactive absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#F5F7EF] hover:text-[#B5D45D]"
        >
          <Expand className="h-3.5 w-3.5" />
          <span>Perbesar</span>
        </button>
      </div>

      {/* Caption + Metadata Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#A1AA9B]">
        <p className="text-[#DCECB8]">{activeImage.caption || title}</p>
        <div className="flex items-center gap-3">
          <span className="font-mono tabular-nums">
            {safeIndex + 1} / {images.length}
          </span>
          {canEdit && onManageImages && (
            <button
              type="button"
              onClick={onManageImages}
              className="inline-flex items-center gap-1 font-medium text-[#B5D45D] hover:underline"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Kelola Galeri</span>
            </button>
          )}
        </div>
      </div>

      {/* Thumbnail Strip */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
        {images.map((img, idx) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Pilih gambar ${idx + 1}: ${img.caption || title}`}
            className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border bg-[#101510] transition-all ${
              idx === safeIndex
                ? 'border-[#B5D45D] ring-1 ring-[#B5D45D]'
                : 'border-[#343D30] opacity-65 hover:opacity-100'
            }`}
          >
            <img
              src={img.src}
              alt={img.caption || title}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </button>
        ))}
        {canEdit && onManageImages && (
          <button
            type="button"
            onClick={onManageImages}
            className="flex h-16 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[#343D30] bg-[#101510]/70 text-[11px] font-medium text-[#A1AA9B] transition-colors hover:border-[#B5D45D] hover:text-[#B5D45D]"
          >
            <ImagePlus className="h-4 w-4" />
            <span>Tambah</span>
          </button>
        )}
      </div>
    </div>
  );
}
