import { useEffect, useRef, useState } from 'react';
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
import { PinModal } from './components/PinModal';
import { EditorPage, EditorTab } from './components/EditorPage';
import { GalleryImage, ProjectItem } from './types/portfolio';

const trackedSectionIds = [
  'beranda',
  'tentang-saya',
  'pengalaman',
  'portofolio',
  'karya-kreatif',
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
      className="liquid-glass-subtle overflow-hidden border-x-0 border-b-0 py-3.5"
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

  // Strict read-only mode by default; Editor requires PIN Azril90PRT via AZRIL logo
  const [isEditorUnlocked, setIsEditorUnlocked] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem('azril_editor_unlocked') === '1';
  });
  const [isEditorOpen, setIsEditorOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('editor') === '1' && window.sessionStorage.getItem('azril_editor_unlocked') === '1';
  });
  const [pinModalOpen, setPinModalOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('editor') === '1' && window.sessionStorage.getItem('azril_editor_unlocked') !== '1';
  });
  const [editorTarget, setEditorTarget] = useState<{
    tab: EditorTab;
    itemId?: string;
  }>({
    tab: 'projects',
  });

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

  const manualNavUntilRef = useRef(0);

  useEffect(() => {
    if (isEditorOpen) return;

    let rafId = 0;

    const updateActiveSection = () => {
      if (Date.now() < manualNavUntilRef.current) return;

      const scrollY = window.scrollY;
      if (scrollY < 100) {
        setActiveSection('beranda');
        return;
      }

      const reachedBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
      if (reachedBottom) {
        setActiveSection('kontak');
        return;
      }

      const headerThreshold = 150;
      let current = 'beranda';
      for (const id of trackedSectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= headerThreshold) {
          current = id === 'karya-kreatif' ? 'portofolio' : id;
        }
      }
      setActiveSection(current);
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [isEditorOpen]);

  const handleSelectSection = (id: string) => {
    setActiveSection(id);
    manualNavUntilRef.current = Date.now() + 900;
  };

  const selectedProject: ProjectItem | null =
    projects.find((p) => p.id === selectedProjectId) ?? null;

  const openLightbox = (images: GalleryImage[], initialIndex: number, title: string) => {
    setLightboxState({ isOpen: true, images, initialIndex, title });
  };

  const openEditor = (tab: EditorTab = 'projects', itemId?: string) => {
    setEditorTarget({ tab, itemId });
    if (isEditorUnlocked) {
      setSelectedProjectId(null);
      setIsEditorOpen(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setPinModalOpen(true);
    }
  };

  const handleLogoClick = () => {
    openEditor('projects');
  };

  const handlePinVerified = () => {
    try {
      window.sessionStorage.setItem('azril_editor_unlocked', '1');
    } catch {
      // Ignore storage failures
    }
    setIsEditorUnlocked(true);
    setPinModalOpen(false);
    setSelectedProjectId(null);
    setIsEditorOpen(true);
    window.scrollTo({ top: 0 });
  };

  if (isEditorOpen && isEditorUnlocked) {
    return (
      <div className="relative min-h-screen bg-[#101510] text-[#F5F7EF]">
        <div className="studio-grain pointer-events-none fixed inset-0 z-30" aria-hidden="true" />
        <CustomCursor />
        <EditorPage
          key={`${editorTarget.tab}-${editorTarget.itemId ?? 'default'}`}
          initialTab={editorTarget.tab}
          initialItemId={editorTarget.itemId}
          onBackToSite={() => {
            setIsEditorOpen(false);
            if (window.location.search.includes('editor=1')) {
              const url = new URL(window.location.href);
              url.searchParams.delete('editor');
              window.history.replaceState({}, '', url.toString());
            }
            window.scrollTo({ top: 0 });
          }}
          onLockAndExit={() => {
            try {
              window.sessionStorage.removeItem('azril_editor_unlocked');
            } catch {
              // Ignore storage failures
            }
            if (window.location.search.includes('editor=1')) {
              const url = new URL(window.location.href);
              url.searchParams.delete('editor');
              window.history.replaceState({}, '', url.toString());
            }
            setIsEditorOpen(false);
            setIsEditorUnlocked(false);
            window.scrollTo({ top: 0 });
          }}
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#101510] text-[#F5F7EF]">
      {/* Subtle Ambient Light Orbs for Liquid Glass Refraction */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute top-[38%] -left-40 h-[440px] w-[440px] rounded-full bg-[#B5D45D]/[0.06] blur-[120px]" />
        <div className="absolute top-[62%] -right-36 h-[480px] w-[480px] rounded-full bg-[#84CC16]/[0.05] blur-[130px]" />
        <div className="absolute -bottom-32 left-1/3 h-[380px] w-[380px] rounded-full bg-[#DCECB8]/[0.045] blur-[120px]" />
      </div>

      {/* Subtle Film Grain Overlay */}
      <div className="studio-grain pointer-events-none fixed inset-0 z-30" aria-hidden="true" />

      <LoadingScreen />
      <CustomCursor />
      <Navbar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onLogoClick={handleLogoClick}
      />

      <main className="relative z-10">
        <Hero onOpenCvModal={() => setCvModalOpen(true)} />
        <MarqueeDivider />
        <About
          canEdit={isEditorUnlocked}
          onOpenEditor={(tab) => openEditor(tab ?? 'profile')}
        />
        <Experience />
        <Achievements
          onOpenLightbox={openLightbox}
          canEdit={isEditorUnlocked}
          onOpenEditor={(tab) => openEditor(tab ?? 'achievements')}
        />
        <PortfolioSection
          onSelectProject={(project) => setSelectedProjectId(project.id)}
          canEdit={isEditorUnlocked}
          onOpenEditor={(tab) => openEditor(tab ?? 'projects')}
        />
        <CreativeWorks
          onOpenLightbox={openLightbox}
          canEdit={isEditorUnlocked}
          onOpenEditor={(tab, itemId) => openEditor(tab ?? 'creative', itemId)}
        />
        <Skills />
        <Contact
          canEdit={isEditorUnlocked}
          onOpenEditor={(tab) => openEditor(tab ?? 'contact')}
        />
      </main>

      <Footer onLogoClick={handleLogoClick} />

      <ProjectDetail
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        onOpenLightbox={openLightbox}
        canEdit={isEditorUnlocked}
        onManageProject={(projectId) => openEditor('projects', projectId)}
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
        canEdit={isEditorUnlocked}
        onOpenEditor={() => openEditor('profile')}
      />

      <PinModal
        isOpen={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onSuccess={handlePinVerified}
      />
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
