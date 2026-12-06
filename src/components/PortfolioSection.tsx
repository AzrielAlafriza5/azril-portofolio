import { useState } from 'react';
import { Plus } from 'lucide-react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';
import { ProjectItem } from '../types/portfolio';
import { ProjectCard } from './ProjectCard';

interface PortfolioSectionProps {
  onSelectProject: (project: ProjectItem) => void;
  canEdit?: boolean;
  onOpenEditor?: (tab?: 'projects') => void;
}

const filterCategories = [
  { id: 'all', label: 'Semua Proyek' },
  { id: 'iot', label: 'IoT & Hardware' },
  { id: 'web-app', label: 'Android, Web & UI/UX' },
  { id: 'ai', label: 'Artificial Intelligence' },
];

export function PortfolioSection({
  onSelectProject,
  canEdit = false,
  onOpenEditor,
}: PortfolioSectionProps) {
  const { projects } = usePortfolioMedia();
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredProjects = projects.filter((project) => {
    if (activeFilter === 'all') return true;
    const cat = project.category.toLowerCase();
    if (activeFilter === 'iot') {
      return cat.includes('iot') || cat.includes('internet of things') || cat.includes('hardware');
    }
    if (activeFilter === 'web-app') {
      return (
        cat.includes('android') ||
        cat.includes('web') ||
        cat.includes('ui/ux') ||
        cat.includes('mobile')
      );
    }
    if (activeFilter === 'ai') {
      return cat.includes('artificial intelligence') || cat.includes('ai');
    }
    return true;
  });

  return (
    <section
      id="portofolio"
      className="relative scroll-mt-20 border-t border-[#343D30] py-12 lg:py-14"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-medium tracking-widest text-[#B5D45D]">
              Portofolio Teknologi
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F5F7EF] sm:text-3xl">
              Proyek & Eksplorasi Sistem.
            </h2>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#A1AA9B] sm:text-sm">
              Kumpulan proyek aplikasi, sistem tertanam Internet of Things, dan eksplorasi
              kecerdasan buatan dalam format kartu potret 9:16.
            </p>
          </div>

          {canEdit && onOpenEditor && (
            <button
              type="button"
              onClick={() => onOpenEditor('projects')}
              className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[40px] w-fit items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap text-[#DCECB8] hover:text-[#B5D45D]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah / Kelola Portofolio</span>
            </button>
          )}
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter proyek teknologi"
          className="liquid-glass-subtle mt-5 flex flex-wrap items-center gap-1 rounded-xl p-1 sm:w-fit"
        >
          {filterCategories.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                activeFilter === tab.id
                  ? 'bg-[#B5D45D] text-[#101510]'
                  : 'text-[#A1AA9B] hover:text-[#F5F7EF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Compact Responsive 9:16 Cards Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 xl:gap-4">
          {filteredProjects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={idx}
              onSelect={onSelectProject}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
