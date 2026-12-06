import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GalleryImage } from '../types/portfolio';

interface LightboxProps {
  isOpen: boolean;
  images: GalleryImage[];
  initialIndex: number;
  title: string;
  onClose: () => void;
}

export function Lightbox({
  isOpen,
  images,
  initialIndex,
  title,
  onClose,
}: LightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && images.length > 1) {
        setIndex((prev) => (prev + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        setIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, images.length, onClose]);

  if (!isOpen || images.length === 0) return null;

  const current = images[index] ?? images[0];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={`Lightbox galeri ${title}`}
        className="fixed inset-0 z-50 flex flex-col justify-between bg-[#101510]/85 p-4 backdrop-blur-md sm:p-6"
        onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStartX === null || images.length <= 1) return;
          const diff = e.changedTouches[0].clientX - touchStartX;
          if (diff > 45) handlePrev();
          if (diff < -45) handleNext();
          setTouchStartX(null);
        }}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-[#F5F7EF] sm:text-base">
              {title}
            </p>
            <p className="font-mono text-xs tabular-nums text-[#A1AA9B]">
              {index + 1} / {images.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup lightbox"
            className="liquid-glass-subtle liquid-glass-interactive inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#F5F7EF] hover:text-[#B5D45D]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Image Stage */}
        <div className="relative my-4 flex flex-1 items-center justify-center overflow-hidden">
          {images.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Gambar sebelumnya"
              className="liquid-glass-subtle liquid-glass-interactive absolute left-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#F5F7EF] hover:text-[#B5D45D] sm:left-4"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <motion.img
            key={current.id}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            src={current.src}
            alt={current.caption || title}
            referrerPolicy="no-referrer"
            style={{
              transform: current.rotation ? `rotate(${current.rotation}deg)` : undefined,
            }}
            className="max-h-[75vh] max-w-full rounded-xl object-contain"
          />

          {images.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Gambar berikutnya"
              className="liquid-glass-subtle liquid-glass-interactive absolute right-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#F5F7EF] hover:text-[#B5D45D] sm:right-4"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Caption & Thumbnails */}
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-3">
          {current.caption && (
            <p className="text-center text-xs text-[#DCECB8] sm:text-sm">{current.caption}</p>
          )}
          {images.length > 1 && (
            <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border transition-all ${
                    i === index
                      ? 'border-[#B5D45D] ring-1 ring-[#B5D45D]'
                      : 'border-[#343D30] opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.src}
                    alt={img.caption || `${title} ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
