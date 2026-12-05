import { useEffect } from 'react';
import { ExternalLink, Settings2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { GalleryImage, ProjectItem } from '../types/portfolio';
import { ProjectGallery } from './ProjectGallery';

interface ProjectDetailProps {
  project: ProjectItem | null;
  onClose: () => void;
  onOpenLightbox: (images: GalleryImage[], initialIndex: number, title: string) => void;
  onManageProject: (projectId: string) => void;
}

export function ProjectDetail({
  project,
  onClose,
  onOpenLightbox,
  onManageProject,
}: ProjectDetailProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detail proyek ${project.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101510]/88 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#343D30] bg-[#171A17] p-6 sm:p-8"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#343D30] pb-6">
          <div>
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
            <h2 className="mt-2 font-display text-2xl font-bold text-[#F5F7EF] sm:text-3xl">
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail proyek"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#343D30] bg-[#101510] text-[#F5F7EF] transition-colors hover:border-[#B5D45D] hover:text-[#B5D45D]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Interactive Gallery */}
        <div className="mt-6">
          <ProjectGallery
            title={project.title}
            images={project.gallery}
            onOpenLightbox={onOpenLightbox}
            onManageImages={() => onManageProject(project.id)}
          />
        </div>

        {/* Editorial Case Study Details */}
        <div className="mt-8 grid grid-cols-1 gap-8 border-t border-[#343D30] pt-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <h3 className="font-mono text-xs font-medium tracking-wider text-[#B5D45D]">
                Deskripsi Proyek
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#F5F7EF]">
                {project.shortDescription}
              </p>
            </div>

            <div>
              <h3 className="font-mono text-xs font-medium tracking-wider text-[#B5D45D]">
                Problem Statement
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A1AA9B]">
                {project.problemStatement}
              </p>
            </div>

            <div>
              <h3 className="font-mono text-xs font-medium tracking-wider text-[#B5D45D]">
                Solusi yang Dikembangkan
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A1AA9B]">
                {project.solution}
              </p>
            </div>

            <div>
              <h3 className="font-mono text-xs font-medium tracking-wider text-[#B5D45D]">
                Kontribusi
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A1AA9B]">
                {project.contribution}
              </p>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[#343D30] bg-[#101510] p-5">
              <h3 className="font-mono text-xs font-medium tracking-wider text-[#B5D45D]">
                Fitur & Kemampuan Sistem
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#DCECB8]">
                {project.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B5D45D]"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#343D30] bg-[#101510] p-5">
              <h3 className="font-mono text-xs font-medium tracking-wider text-[#B5D45D]">
                Teknologi yang Digunakan
              </h3>
              <p className="mt-3 font-mono text-xs leading-relaxed text-[#F5F7EF]">
                {project.technologies.join(' · ')}
              </p>
            </div>

            {/* Document & Config Actions */}
            <div className="flex flex-col gap-3">
              {project.documentUrl ? (
                <a
                  href={project.documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#B5D45D] px-5 py-3 text-sm font-semibold text-[#101510] transition-colors hover:bg-[#DCECB8]"
                >
                  <span>Lihat Dokumen Asli</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <div className="rounded-xl border border-dashed border-[#343D30] bg-[#101510]/60 p-4">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="inline-flex min-h-[40px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium text-[#A1AA9B]"
                  >
                    <span>Lihat Dokumen Asli (URL Belum Diatur)</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                  <p className="mt-2 text-center text-[11px] text-[#A1AA9B]">
                    Atur URL Google Drive, PDF, atau GitHub proyek ini melalui tombol di bawah.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => onManageProject(project.id)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#343D30] bg-[#101510] px-5 py-2.5 text-xs font-medium text-[#DCECB8] transition-colors hover:border-[#B5D45D] hover:text-[#B5D45D]"
              >
                <Settings2 className="h-4 w-4" />
                <span>Kelola Gambar & URL Dokumen Proyek Ini</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
