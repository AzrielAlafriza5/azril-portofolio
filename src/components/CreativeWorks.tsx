import { useState } from 'react';
import { ExternalLink, Eye, Layers, Film, Plus, Sparkles, Video, X } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';
import { CreativeCategory, CreativeWorkItem, GalleryImage } from '../types/portfolio';
import { getImageRenderProps } from '../utils/imageStyle';

interface CreativeWorksProps {
  onOpenLightbox: (images: GalleryImage[], initialIndex: number, title: string) => void;
  canEdit?: boolean;
  onOpenEditor?: (tab?: 'creative', itemId?: string) => void;
}

const categories: ('Semua' | CreativeCategory)[] = [
  'Semua',
  'Graphic Design',
  'Video Editing',
  'Content Creation',
  'PKKMB PDD',
];

function getCategoryIcon(category: CreativeCategory) {
  switch (category) {
    case 'Graphic Design':
      return Layers;
    case 'Video Editing':
      return Film;
    case 'Content Creation':
      return Video;
    case 'PKKMB PDD':
      return Sparkles;
  }
}

export function CreativeWorks({
  onOpenLightbox,
  canEdit = false,
  onOpenEditor,
}: CreativeWorksProps) {
  const { creativeWorks } = usePortfolioMedia();
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | CreativeCategory>('Semua');
  const [selectedWork, setSelectedWork] = useState<CreativeWorkItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filtered =
    selectedCategory === 'Semua'
      ? creativeWorks
      : creativeWorks.filter((item) => item.category === selectedCategory);

  return (
    <section
      id="karya-kreatif"
      className="relative scroll-mt-16 border-t border-[#343D30] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-medium tracking-widest text-[#B5D45D]">
              Portofolio Desain Grafis & Multimedia
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F7EF] sm:text-4xl">
              Creativity Beyond Code.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A1AA9B] sm:text-base">
              Ruang kurasi karya visual, desain publikasi, penyuntingan video UMKM, dan produksi
              konten digital dalam tampilan kartu rasio 9:16 yang rapi.
            </p>
          </div>

          {canEdit && onOpenEditor && (
            <button
              type="button"
              onClick={() => onOpenEditor('creative')}
              className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[40px] w-fit items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap text-[#DCECB8] hover:text-[#B5D45D]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah / Kelola Karya Kreatif</span>
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter karya kreatif"
          className="liquid-glass-subtle mt-8 flex flex-wrap items-center gap-1.5 rounded-xl p-1.5 sm:w-fit"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#B5D45D] text-[#101510]'
                  : 'text-[#A1AA9B] hover:text-[#F5F7EF]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Uniform Neat 9:16 Portrait Cards Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((work, idx) => {
            const Icon = getCategoryIcon(work.category);
            const hasImage = Boolean(work.coverImage) && !failedImages[work.id];
            const coverMeta = work.images.find((i) => i.src === work.coverImage);
            const renderProps = getImageRenderProps(coverMeta, 'cover');

            return (
              <motion.article
                key={work.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
                className="liquid-glass liquid-glass-interactive group relative flex aspect-[9/16] w-full flex-col justify-between overflow-hidden rounded-2xl"
              >
                {/* Full-bleed 9:16 Visual */}
                <button
                  type="button"
                  onClick={() => setSelectedWork(work)}
                  aria-label={`Lihat karya ${work.title}`}
                  className="absolute inset-0 h-full w-full overflow-hidden bg-[#101510] text-left focus-visible:outline-none"
                >
                  {hasImage ? (
                    <img
                      src={work.coverImage}
                      alt={work.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [work.id]: true }))
                      }
                      style={renderProps.style}
                      className={`h-full w-full transition-transform duration-500 group-hover:scale-[1.03] ${renderProps.objectClass}`}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_top,rgba(181,212,93,0.12),rgba(16,21,16,0.92)_75%)] p-6 pb-28 text-center">
                      <div className="liquid-glass-subtle flex h-12 w-12 items-center justify-center rounded-xl text-[#B5D45D]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="mt-4 font-mono text-[11px] tracking-wider text-[#B5D45D]">
                        {work.category}
                      </p>
                      <p className="mt-1.5 font-display text-sm font-semibold text-[#F5F7EF]">
                        Arsip Karya Visual
                      </p>
                    </div>
                  )}
                </button>

                {/* Top Subtle Scrim + Metadata */}
                <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2 bg-gradient-to-b from-[#101510]/85 via-[#101510]/40 to-transparent px-4 pt-4 pb-8">
                  <span className="font-mono text-[11px] font-medium text-[#B5D45D]">
                    {work.category}
                  </span>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[#DCECB8]">
                    {work.year && <span>{work.year}</span>}
                    {work.year && work.images.length > 0 && <span aria-hidden="true">·</span>}
                    {work.images.length > 0 && <span>{work.images.length} File</span>}
                  </div>
                </div>

                {/* Bottom Liquid Glass Info Panel & Actions */}
                <div className="relative z-10 mt-auto border-t border-white/12 bg-[#101510]/68 px-4 pt-4 pb-4 backdrop-blur-xl">
                  <h3 className="line-clamp-2 font-display text-base font-bold leading-snug text-[#F5F7EF] sm:text-lg">
                    {work.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A1AA9B]">
                    {work.description}
                  </p>

                  <div className="mt-3.5 flex items-center gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setSelectedWork(work)}
                      className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#B5D45D] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#101510] transition-colors hover:bg-[#DCECB8]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Lihat Karya</span>
                    </button>

                    {work.workUrl && (
                      <a
                        href={work.workUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Lihat Karya Asli"
                        aria-label={`Lihat karya asli ${work.title}`}
                        className="liquid-glass-subtle liquid-glass-interactive inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg text-[#F5F7EF] hover:text-[#B5D45D]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Creative Work Detail Modal */}
      {selectedWork && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail karya ${selectedWork.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101510]/75 p-4 backdrop-blur-sm sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedWork(null);
          }}
        >
          <div className="liquid-glass-modal max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="font-mono text-xs text-[#B5D45D]">{selectedWork.category}</p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#F5F7EF]">
                  {selectedWork.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWork(null)}
                aria-label="Tutup detail karya"
                className="liquid-glass-subtle liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#F5F7EF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#A1AA9B]">
              {selectedWork.description}
            </p>

            {selectedWork.images.length > 0 || selectedWork.coverImage ? (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(selectedWork.images.length > 0
                  ? selectedWork.images
                  : [
                      {
                        id: 'cover',
                        src: selectedWork.coverImage,
                        caption: selectedWork.title,
                        kind: 'cover' as const,
                        fitMode: 'contain' as const,
                      },
                    ]
                ).map((img, i, arr) => {
                  const renderProps = getImageRenderProps(img, 'contain');
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => onOpenLightbox(arr, i, selectedWork.title)}
                      className="liquid-glass-subtle liquid-glass-interactive group relative aspect-[9/16] overflow-hidden rounded-xl"
                    >
                      <img
                        src={img.src}
                        alt={img.caption || selectedWork.title}
                        referrerPolicy="no-referrer"
                        style={renderProps.style}
                        className={`h-full w-full p-2 transition-transform duration-200 ${renderProps.objectClass}`}
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="liquid-glass-subtle mt-6 rounded-xl p-6 text-center">
                <p className="text-sm text-[#A1AA9B]">
                  Belum ada file karya visual yang terlampir pada kategori ini.
                </p>
                {canEdit && onOpenEditor && (
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedWork.id;
                      setSelectedWork(null);
                      onOpenEditor('creative', id);
                    }}
                    className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tambahkan Karya Sekarang</span>
                  </button>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#343D30] pt-5">
              {selectedWork.workUrl ? (
                <a
                  href={selectedWork.workUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8]"
                >
                  <span>Lihat Karya / Dokumen Asli</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="text-xs text-[#A1AA9B]">
                  Tautan karya eksternal belum ditautkan.
                </span>
              )}

              {canEdit && onOpenEditor && (
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedWork.id;
                    setSelectedWork(null);
                    onOpenEditor('creative', id);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#343D30] bg-[#101510] px-4 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D]"
                >
                  <span>Kelola Media Karya</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
