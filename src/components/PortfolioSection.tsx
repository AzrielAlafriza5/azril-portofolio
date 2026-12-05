import { useState } from 'react';
import { FolderCog } from 'lucide-react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';
import { ProjectItem } from '../types/portfolio';
import { ProjectCard } from './ProjectCard';

interface PortfolioSectionProps {
  onSelectProject: (project: ProjectItem) => void;
  onOpenMediaManager: (tab?: 'projects') => void;
}

const filterCategories = [
  { id: 'all', label: 'Semua Proyek' },
  { id: 'iot', label: 'IoT & Hardware' },
  { id: 'web-app', label: 'Android & Web' },
  { id: 'ai', label: 'Artificial Intelligence' },
];

export function PortfolioSection({
  onSelectProject,
  onOpenMediaManager,
}: PortfolioSectionProps) {
  const { projects } = usePortfolioMedia();
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredProjects = projects.filter((project) => {
    if (activeFilter === 'all') return true;
    const cat = project.category.toLowerCase();
    if (activeFilter === 'iot') return cat.includes('iot') || cat.includes('internet of things');
    if (activeFilter === 'web-app') return cat.includes('android') || cat.includes('web development');
    if (activeFilter === 'ai') return cat.includes('artificial intelligence');
    return true;
  });

  return (
    <section id="portofolio" className="relative border-t border-[#343D30] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-medium tracking-widest text-[#B5D45D]">
              Portofolio Teknologi
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F7EF] sm:text-4xl">
              Proyek & Eksplorasi Sistem.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A1AA9B] sm:text-base">
              Setiap proyek memiliki galeri visual independen dan tautan dokumen asli yang dapat
              dikonfigurasi secara terpisah.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenMediaManager('projects')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium whitespace-nowrap text-[#DCECB8] transition-colors hover:border-[#B5D45D] hover:text-[#B5D45D]"
            >
              <FolderCog className="h-4 w-4" />
              <span>Pengelola Galeri & URL</span>
            </button>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter proyek teknologi"
          className="mt-8 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#343D30] bg-[#171A17] p-1.5 sm:w-fit"
        >
          {filterCategories.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                activeFilter === tab.id
                  ? 'bg-[#B5D45D] text-[#101510]'
                  : 'text-[#A1AA9B] hover:text-[#F5F7EF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
