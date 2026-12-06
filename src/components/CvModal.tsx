import { ExternalLink, Printer, Settings2, X } from 'lucide-react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';
import { experiencesData } from '../data/experiences';
import { skillsData } from '../data/skills';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
  canEdit?: boolean;
  onOpenEditor?: () => void;
}

export function CvModal({ isOpen, onClose, canEdit = false, onOpenEditor }: CvModalProps) {
  const { profile, projects, achievements } = usePortfolioMedia();

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ringkasan Curriculum Vitae Azril Al Afriza"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101510]/75 p-4 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass-modal max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="font-mono text-xs text-[#B5D45D]">Curriculum Vitae</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#F5F7EF]">
              {profile.fullName}
            </h2>
            <p className="mt-1 text-xs text-[#A1AA9B]">
              S1 Teknik Informatika · Universitas Nahdlatul Ulama Sunan Giri Bojonegoro
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup ringkasan CV"
            className="liquid-glass-subtle liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#F5F7EF]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-6 text-sm text-[#A1AA9B]">
          <div>
            <h3 className="font-mono text-xs font-medium text-[#B5D45D]">Profil Singkat</h3>
            <p className="mt-2 leading-relaxed text-[#F5F7EF]">{profile.aboutParagraphs[0]}</p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs font-medium text-[#B5D45D]">
                Pengalaman Utama
              </h3>
              <ul className="mt-2 space-y-2 text-xs">
                {experiencesData.map((exp) => (
                  <li key={exp.id} className="border-b border-[#343D30]/60 pb-2">
                    <p className="font-semibold text-[#F5F7EF]">{exp.role}</p>
                    <p className="text-[#A1AA9B]">
                      {exp.organization}
                      {exp.period ? ` · ${exp.period}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5">
              <div>
                <h3 className="font-mono text-xs font-medium text-[#B5D45D]">Prestasi</h3>
                <ul className="mt-2 space-y-2 text-xs">
                  {achievements.map((ach) => (
                    <li key={ach.id} className="text-[#F5F7EF]">
                      {ach.title} <span className="font-mono text-[#DCECB8]">({ach.year})</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs font-medium text-[#B5D45D]">
                  Proyek Terdokumentasi
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[#F5F7EF]">
                  {projects.map((p) => (
                    <li key={p.id}>
                      {p.number}. {p.title}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs font-medium text-[#B5D45D]">Keahlian</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#DCECB8]">
                  {skillsData.flatMap((g) => g.items).join(' · ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8]"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak / Simpan PDF</span>
            </button>

            {profile.cvUrl && (
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-[#F5F7EF]"
              >
                <span>Buka File CV Eksternal</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {canEdit && onOpenEditor && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEditor();
              }}
              className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-[#DCECB8]"
            >
              <Settings2 className="h-4 w-4" />
              <span>Tautkan File PDF CV</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
