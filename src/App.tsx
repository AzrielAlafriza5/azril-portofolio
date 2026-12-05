import { useEffect, useState } from 'react';
import { PortfolioMediaProvider, usePortfolioMedia } from './context/PortfolioMediaContext';
import { LoadingScreen } from './components/LoadingScreen';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Achievements } from './components/Achievements';
import { PortfolioSection } from './components/PortfolioSection';
import { CreativeWorks } from './components/CreativeWorks';
import { Skills } from './components/Skills';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ProjectDetail } from './components/ProjectDetail';
import { Lightbox } from './components/Lightbox';
import { CvModal } from './components/CvModal';
import { MediaManagerModal, MediaManagerTab } from './components/MediaManagerModal';
import { GalleryImage, ProjectItem } from './types/portfolio';

const sectionIds = [
  'beranda',
  'tentang-saya',
  'pengalaman',
  'portofolio',
  'keahlian',
  'kontak',
];

function MarqueeDivider() {
  const items = [
    'Web Development',
    'UI/UX Design',
    'Artificial Intelligence',
    'Internet of Things',
    'Graphic Design',
    'Video Editing',
    'Content Creation',
  ];

  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-t border-[#343D30] bg-[#171A17]/40 py-3.5"
    >
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap font-mono text-xs tracking-widest text-[#A1AA9B]">
        {[...items, ...items].map((label, i) => (
          <span key={i} className="inline-flex items-center gap-8">
            <span>{label}</span>
            <span className="text-[#B5D45D]">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function PortfolioAppContent() {
  const { projects } = usePortfolioMedia();
  const [activeSection, setActiveSection] = useState('beranda');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);

  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    images: GalleryImage[];
    initialIndex: number;
    title: string;
  }>({
    isOpen: false,
    images: [],
    initialIndex: 0,
    title: '',
  });

  const [mediaManager, setMediaManager] = useState<{
    isOpen: boolean;
    tab: MediaManagerTab;
    itemId?: string;
  }>({
    isOpen: false,
    tab: 'projects',
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.05 }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const selectedProject: ProjectItem | null =
    projects.find((p) => p.id === selectedProjectId) ?? null;

  const openLightbox = (images: GalleryImage[], initialIndex: number, title: string) => {
    setLightboxState({ isOpen: true, images, initialIndex, title });
  };

  const openMediaManager = (tab: MediaManagerTab = 'projects', itemId?: string) => {
    setMediaManager({ isOpen: true, tab, itemId });
  };

  return (
    <div className="relative min-h-screen bg-[#101510] text-[#F5F7EF]">
      {/* Subtle Film Grain Overlay */}
      <div className="studio-grain pointer-events-none fixed inset-0 z-30" aria-hidden="true" />

      <LoadingScreen />
      <CustomCursor />
      <Navbar activeSection={activeSection} />

      <main className="relative z-10">
        <Hero onOpenCvModal={() => setCvModalOpen(true)} />
        <MarqueeDivider />
        <About onOpenMediaManager={(tab) => openMediaManager(tab ?? 'profile')} />
        <Experience />
        <Achievements
          onOpenLightbox={openLightbox}
          onOpenMediaManager={(tab) => openMediaManager(tab ?? 'achievements')}
        />
        <PortfolioSection
          onSelectProject={(project) => setSelectedProjectId(project.id)}
          onOpenMediaManager={(tab) => openMediaManager(tab ?? 'projects')}
        />
        <CreativeWorks
          onOpenLightbox={openLightbox}
          onOpenMediaManager={(tab, itemId) => openMediaManager(tab ?? 'creative', itemId)}
        />
        <Skills />
        <Contact onOpenMediaManager={(tab) => openMediaManager(tab ?? 'contact')} />
      </main>

      <Footer />

      <ProjectDetail
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        onOpenLightbox={openLightbox}
        onManageProject={(projectId) => openMediaManager('projects', projectId)}
      />

      <Lightbox
        isOpen={lightboxState.isOpen}
        images={lightboxState.images}
        initialIndex={lightboxState.initialIndex}
        title={lightboxState.title}
        onClose={() => setLightboxState((prev) => ({ ...prev, isOpen: false }))}
      />

      <CvModal
        isOpen={cvModalOpen}
        onClose={() => setCvModalOpen(false)}
        onOpenMediaManager={() => openMediaManager('profile')}
      />

      {mediaManager.isOpen && (
        <MediaManagerModal
          key={`${mediaManager.tab}-${mediaManager.itemId ?? 'default'}`}
          isOpen={mediaManager.isOpen}
          initialTab={mediaManager.tab}
          initialItemId={mediaManager.itemId}
          onClose={() => setMediaManager((prev) => ({ ...prev, isOpen: false }))}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <PortfolioMediaProvider>
      <PortfolioAppContent />
    </PortfolioMediaProvider>
  );
}
