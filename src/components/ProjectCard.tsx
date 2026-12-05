import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Images } from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectItem } from '../types/portfolio';

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  onSelect: (project: ProjectItem) => void;
}

export function ProjectCard({ project, index, onSelect }: ProjectCardProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [imgError, setImgError] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - y) * 5,
      rotateY: (x - 0.5) * 5,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const hasCover = Boolean(project.coverImage) && !imgError;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.25) }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1100px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#343D30] bg-[#171A17] transition-colors duration-200 hover:border-[#B5D45D]/70"
    >
      <div>
        {/* Cover Image */}
        <button
          type="button"
          onClick={() => onSelect(project)}
          aria-label={`Lihat detail proyek ${project.title}`}
          className="relative block aspect-[4/3] w-full overflow-hidden border-b border-[#343D30] bg-[#101510] text-left"
        >
          {hasCover ? (
            <img
              src={project.coverImage}
              alt={project.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgError(true)}
              className={`h-full w-full transition-transform duration-500 group-hover:scale-[1.03] ${
                project.coverFitMode === 'contain' ? 'object-contain p-3' : 'object-cover'
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_top,#1f281d,#101510_75%)] p-6 text-center">
              <span className="font-mono text-xs text-[#B5D45D]">Project {project.number}</span>
              <p className="mt-2 font-display text-base font-semibold text-[#F5F7EF]">
                {project.title}
              </p>
            </div>
          )}

          {/* Subtle measured gradient scrim at bottom edge for gallery count legibility */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#101510]/85 to-transparent" />
          <div className="absolute right-3 bottom-3 flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[#DCECB8]">
            <Images className="h-3.5 w-3.5 text-[#B5D45D]" />
            <span>{project.gallery.length} Media</span>
          </div>
        </button>

        {/* Card Body */}
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1AA9B]">
            <span className="font-mono tabular-nums text-[#B5D45D]">
              Project {project.number}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
            {project.year && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{project.year}</span>
              </>
            )}
          </div>

          <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-[#F5F7EF]">
            {project.title}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-[#A1AA9B]">
            {project.shortDescription}
          </p>

          {/* Clean unboxed technology line (zero-pill discipline) */}
          <p className="mt-4 font-mono text-xs leading-relaxed text-[#DCECB8]">
            {project.technologies.join(' · ')}
          </p>
        </div>
      </div>

      {/* Card Actions */}
      <div className="flex flex-wrap items-center gap-3 border-t border-[#343D30]/80 px-6 py-4">
        <button
          type="button"
          onClick={() => onSelect(project)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#101510] transition-colors hover:bg-[#DCECB8]"
        >
          <span>Lihat Detail</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>

        {project.documentUrl ? (
          <a
            href={project.documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#343D30] bg-[#101510] px-4 py-2 text-xs font-medium whitespace-nowrap text-[#F5F7EF] transition-colors hover:border-[#B5D45D] hover:text-[#B5D45D]"
          >
            <span>Lihat Dokumen Asli</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            title="URL dokumen asli belum diatur di konfigurasi proyek"
            className="inline-flex min-h-[40px] cursor-not-allowed items-center gap-1.5 rounded-lg border border-[#343D30]/60 bg-[#101510]/50 px-4 py-2 text-xs font-medium whitespace-nowrap text-[#A1AA9B]/60"
          >
            <span>Lihat Dokumen Asli</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </motion.article>
  );
}
