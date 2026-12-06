import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Images } from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectItem } from '../types/portfolio';
import { getImageRenderProps } from '../utils/imageStyle';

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
      rotateX: (0.5 - y) * 4,
      rotateY: (x - 0.5) * 4,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const hasCover = Boolean(project.coverImage) && !imgError;
  const coverMeta = project.gallery.find((g) => g.src === project.coverImage);
  const renderProps = getImageRenderProps(coverMeta, project.coverFitMode);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1100px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="liquid-glass liquid-glass-interactive group relative flex aspect-[9/16] w-full flex-col justify-between overflow-hidden rounded-2xl"
    >
      {/* Full-bleed 9:16 Cover Visual */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`Lihat detail proyek ${project.title}`}
        className="absolute inset-0 h-full w-full overflow-hidden bg-[#101510] text-left focus-visible:outline-none"
      >
        {hasCover ? (
          <img
            src={project.coverImage}
            alt={project.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
            style={renderProps.style}
            className={`h-full w-full transition-transform duration-500 group-hover:scale-[1.03] ${renderProps.objectClass} ${
              renderProps.objectClass === 'object-contain' ? 'p-4' : ''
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
      </button>

      {/* Top Subtle Scrim + Metadata */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2 bg-gradient-to-b from-[#101510]/85 via-[#101510]/40 to-transparent px-4 pt-4 pb-8">
        <span className="font-mono text-[11px] font-medium tabular-nums text-[#B5D45D]">
          Project {project.number}
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[#DCECB8]">
          <Images className="h-3.5 w-3.5 text-[#B5D45D]" />
          <span>{project.gallery.length} Media</span>
        </span>
      </div>

      {/* Bottom Liquid Glass Info Panel & Actions */}
      <div className="relative z-10 mt-auto border-t border-white/12 bg-[#101510]/68 px-4 pt-4 pb-4 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#B5D45D]">
          <span className="line-clamp-1">{project.category}</span>
          {project.year && (
            <>
              <span aria-hidden="true" className="text-[#A1AA9B]">·</span>
              <span className="tabular-nums text-[#DCECB8]">{project.year}</span>
            </>
          )}
        </div>

        <h3 className="mt-1.5 line-clamp-2 font-display text-base font-bold leading-snug tracking-tight text-[#F5F7EF] sm:text-lg">
          {project.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A1AA9B]">
          {project.shortDescription}
        </p>

        <p className="mt-2 line-clamp-1 font-mono text-[11px] text-[#DCECB8]">
          {project.technologies.join(' · ')}
        </p>

        <div className="mt-3.5 flex items-center gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#B5D45D] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#101510] transition-colors hover:bg-[#DCECB8]"
          >
            <span>Lihat Detail</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          {project.documentUrl && (
            <a
              href={project.documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Lihat Dokumen Asli"
              aria-label={`Lihat dokumen asli ${project.title}`}
              className="liquid-glass-subtle liquid-glass-interactive inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg text-[#F5F7EF] hover:text-[#B5D45D]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
