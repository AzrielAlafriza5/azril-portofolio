import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Cloud,
  CloudOff,
  Copy,
  ExternalLink,
  ImagePlus,
  Lock,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';
import { ADMIN_EMAIL, formatSupabaseAuthError, isRunningInIframe } from '../supabase';
import {
  CreativeCategory,
  GalleryImage,
  ImageFitMode,
  ImageTransform,
  MediaKind,
} from '../types/portfolio';
import { getImageRenderProps } from '../utils/imageStyle';
import { readAndCompressImageFile } from '../utils/mediaCompression';

export type EditorTab = 'projects' | 'creative' | 'achievements' | 'profile' | 'contact';

interface EditorPageProps {
  initialTab?: EditorTab;
  initialItemId?: string;
  onBackToSite: () => void;
  onLockAndExit: () => void;
}

interface ImagePreviewEditorProps {
  title: string;
  src: string;
  aspectClass?: string;
  transform: ImageTransform;
  caption?: string;
  showCaptionInput?: boolean;
  kind?: MediaKind;
  showKindSelect?: boolean;
  onChangeSrc?: (newSrc: string) => void;
  onChangeTransform: (next: ImageTransform) => void;
  onChangeCaption?: (caption: string) => void;
  onChangeKind?: (kind: MediaKind) => void;
  onResetTransform: () => void;
}

function ImagePreviewEditor({
  title,
  src,
  aspectClass = 'aspect-[9/16] max-w-[190px]',
  transform,
  caption,
  showCaptionInput = false,
  kind,
  showKindSelect = false,
  onChangeSrc,
  onChangeTransform,
  onChangeCaption,
  onChangeKind,
  onResetTransform,
}: ImagePreviewEditorProps) {
  const fitMode = transform.fitMode ?? 'cover';
  const posX = transform.posX ?? 50;
  const posY = transform.posY ?? 50;
  const scale = transform.scale ?? 1;
  const rotation = transform.rotation ?? 0;

  const renderProps = getImageRenderProps(transform, fitMode);

  const handleFileChange = async (file: File | undefined) => {
    if (!file || !onChangeSrc) return;
    try {
      const compressed = await readAndCompressImageFile(file);
      onChangeSrc(compressed);
    } catch {
      // Ignore invalid file read
    }
  };

  return (
    <div className="liquid-glass-subtle rounded-xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs font-medium text-[#B5D45D]">{title}</p>
        <div className="flex flex-wrap items-center gap-2">
          {onChangeSrc && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#343D30] bg-[#101510] px-2.5 py-1.5 text-[11px] font-medium text-[#DCECB8] hover:border-[#B5D45D]">
              <Upload className="h-3.5 w-3.5" />
              <span>Ganti Gambar</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
            </label>
          )}
          <button
            type="button"
            onClick={() =>
              onChangeTransform({
                ...transform,
                rotation: (rotation + 90) % 360,
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-[#343D30] bg-[#101510] px-2.5 py-1.5 text-[11px] font-medium text-[#DCECB8] hover:border-[#B5D45D]"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Putar {rotation}°</span>
          </button>
          <button
            type="button"
            onClick={onResetTransform}
            className="inline-flex items-center gap-1 rounded-lg border border-[#343D30] bg-[#101510] px-2.5 py-1.5 text-[11px] font-medium text-[#A1AA9B] hover:border-[#B5D45D] hover:text-[#F5F7EF]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
        {/* Live Visual Preview Frame */}
        <div className="flex justify-center md:col-span-5">
          <div
            className={`relative w-full overflow-hidden rounded-xl border border-[#343D30] bg-[#101510] ${aspectClass}`}
          >
            <img
              src={src}
              alt={caption || title}
              style={renderProps.style}
              className={`h-full w-full ${renderProps.objectClass}`}
            />
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="space-y-3.5 md:col-span-7">
          {showCaptionInput && onChangeCaption && (
            <div>
              <label className="block font-mono text-[11px] text-[#A1AA9B]">
                Keterangan / Caption
              </label>
              <input
                type="text"
                value={caption ?? ''}
                onChange={(e) => onChangeCaption(e.target.value)}
                placeholder="Masukkan keterangan gambar"
                className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3 py-2 text-xs text-[#F5F7EF]"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] text-[#A1AA9B]">
                Mode Tampilan
              </label>
              <select
                value={fitMode}
                onChange={(e) =>
                  onChangeTransform({
                    ...transform,
                    fitMode: e.target.value as ImageFitMode,
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#101510] px-2.5 py-2 text-xs text-[#F5F7EF]"
              >
                <option value="cover">Cover (Penuh Frame)</option>
                <option value="contain">Contain (Utuh Tanpa Potong)</option>
              </select>
            </div>

            {showKindSelect && onChangeKind && (
              <div>
                <label className="block font-mono text-[11px] text-[#A1AA9B]">
                  Jenis Media
                </label>
                <select
                  value={kind ?? 'screenshot'}
                  onChange={(e) => onChangeKind(e.target.value as MediaKind)}
                  className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#101510] px-2.5 py-2 text-xs text-[#F5F7EF]"
                >
                  <option value="screenshot">Screenshot UI</option>
                  <option value="mockup">Mockup Desain</option>
                  <option value="diagram">Diagram Teknis</option>
                  <option value="hardware">Foto Hardware</option>
                  <option value="documentation">Foto Dokumentasi</option>
                  <option value="certificate">Sertifikat</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between font-mono text-[11px] text-[#A1AA9B]">
              <span>Zoom</span>
              <span className="tabular-nums text-[#DCECB8]">{scale.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={1}
              max={2.2}
              step={0.05}
              value={scale}
              onChange={(e) =>
                onChangeTransform({ ...transform, scale: Number(e.target.value) })
              }
              className="mt-1 w-full accent-[#B5D45D]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#A1AA9B]">
                <span>Posisi Horizontal</span>
                <span className="tabular-nums text-[#DCECB8]">{posX}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={posX}
                onChange={(e) =>
                  onChangeTransform({ ...transform, posX: Number(e.target.value) })
                }
                className="mt-1 w-full accent-[#B5D45D]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#A1AA9B]">
                <span>Posisi Vertikal</span>
                <span className="tabular-nums text-[#DCECB8]">{posY}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={posY}
                onChange={(e) =>
                  onChangeTransform({ ...transform, posY: Number(e.target.value) })
                }
                className="mt-1 w-full accent-[#B5D45D]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const emptyNewProject = {
  title: '',
  category: 'Web Development / Technology',
  year: '2026',
  shortDescription: '',
  problemStatement: '',
  solution: '',
  contribution: '',
  featuresText: '',
  technologiesText: '',
  documentUrl: '',
  coverSrc: '',
  coverTransform: {
    fitMode: 'cover',
    posX: 50,
    posY: 50,
    scale: 1,
    rotation: 0,
  } as ImageTransform,
};

const emptyNewCreative = {
  title: '',
  category: 'Graphic Design' as CreativeCategory,
  year: '2026',
  description: '',
  workUrl: '',
  coverSrc: '',
  coverTransform: {
    fitMode: 'cover',
    posX: 50,
    posY: 50,
    scale: 1,
    rotation: 0,
  } as ImageTransform,
};

export function EditorPage({
  initialTab = 'projects',
  initialItemId,
  onBackToSite,
  onLockAndExit,
}: EditorPageProps) {
  const {
    profile,
    projects,
    achievements,
    creativeWorks,
    contactChannels,
    hasLocalOverrides,
    supabaseConfigured,
    user,
    isAdminSignedIn,
    cloudSyncState,
    cloudError,
    signInAdminWithEmailPassword,
    signInAdminWithGoogle,
    signOutAdmin,
    syncLocalToCloud,
    updateProfileMedia,
    addProject,
    updateProject,
    updateProjectMedia,
    deleteProject,
    updateAchievementImages,
    addCreativeWork,
    updateCreativeWork,
    updateCreativeWorkMedia,
    deleteCreativeWork,
    updateContactChannel,
    resetAllOverrides,
    exportConfigSnapshot,
  } = usePortfolioMedia();

  const [activeTab, setActiveTab] = useState<EditorTab>(initialTab);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialItemId && projects.some((p) => p.id === initialItemId)
      ? initialItemId
      : projects[0]?.id ?? ''
  );
  const [selectedCreativeId, setSelectedCreativeId] = useState<string>(
    initialItemId && creativeWorks.some((w) => w.id === initialItemId)
      ? initialItemId
      : creativeWorks[0]?.id ?? ''
  );
  const [selectedAchievementId, setSelectedAchievementId] = useState<string>(
    achievements[0]?.id ?? ''
  );

  // Toggle creation forms & details editor
  const [showNewProjectForm, setShowNewProjectForm] = useState(false);
  const [newProjectForm, setNewProjectForm] = useState(emptyNewProject);
  const [editingProjectInfo, setEditingProjectInfo] = useState(false);

  const [showNewCreativeForm, setShowNewCreativeForm] = useState(false);
  const [newCreativeForm, setNewCreativeForm] = useState(emptyNewCreative);
  const [editingCreativeInfo, setEditingCreativeInfo] = useState(false);

  // Draft preview state before appending new image
  const [draftSrc, setDraftSrc] = useState('');
  const [draftCaption, setDraftCaption] = useState('');
  const [draftKind, setDraftKind] = useState<MediaKind>('screenshot');
  const [draftTransform, setDraftTransform] = useState<ImageTransform>({
    fitMode: 'cover',
    posX: 50,
    posY: 50,
    scale: 1,
    rotation: 0,
  });

  const [editingImageId, setEditingImageId] = useState<string | null>(null);
  const [copiedSnapshot, setCopiedSnapshot] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  const currentProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];
  const currentCreative =
    creativeWorks.find((c) => c.id === selectedCreativeId) ?? creativeWorks[0];
  const currentAchievement =
    achievements.find((a) => a.id === selectedAchievementId) ?? achievements[0];

  const notify = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(''), 3000);
  };

  const [authLoading, setAuthLoading] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState(ADMIN_EMAIL);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [authDiagnostic, setAuthDiagnostic] = useState<{
    message: string;
    isPopupOrIframeBlocked: boolean;
  } | null>(null);

  const inIframe = isRunningInIframe();
  const standaloneEditorUrl = (() => {
    if (typeof window === 'undefined') return '?editor=1';
    const url = new URL(window.location.href);
    url.searchParams.set('editor', '1');
    return url.toString();
  })();

  const handleFilePreview = async (file: File | undefined, onLoaded: (dataUrl: string) => void) => {
    if (!file) return;
    try {
      const compressed = await readAndCompressImageFile(file);
      onLoaded(compressed);
    } catch {
      // Ignore invalid file read
    }
  };

  const handleEmailPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEmailInput.trim() || !adminPasswordInput) return;
    setAuthLoading(true);
    setAuthDiagnostic(null);
    try {
      await signInAdminWithEmailPassword(adminEmailInput, adminPasswordInput);
      setAdminPasswordInput('');
      notify('Berhasil masuk ke Supabase sebagai admin.');
    } catch (err) {
      const diag = formatSupabaseAuthError(err);
      setAuthDiagnostic({
        message: diag.message,
        isPopupOrIframeBlocked: diag.isPopupOrIframeBlocked,
      });
      setStatusNotice(diag.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminGoogleLogin = async () => {
    setAuthLoading(true);
    setAuthDiagnostic(null);
    try {
      await signInAdminWithGoogle();
      notify('Mengarahkan ke login Google Supabase...');
    } catch (err) {
      const diag = formatSupabaseAuthError(err);
      setAuthDiagnostic({
        message: diag.message,
        isPopupOrIframeBlocked: diag.isPopupOrIframeBlocked,
      });
      setStatusNotice(diag.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSyncLocal = async () => {
    try {
      await syncLocalToCloud();
      notify('Seluruh perubahan lokal berhasil disinkronkan ke database Supabase.');
    } catch {
      notify('Gagal menyinkronkan data lokal ke Supabase.');
    }
  };

  const resetDraft = () => {
    setDraftSrc('');
    setDraftCaption('');
    setDraftTransform({
      fitMode: activeTab === 'achievements' ? 'contain' : 'cover',
      posX: 50,
      posY: 50,
      scale: 1,
      rotation: 0,
    });
    setEditingImageId(null);
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectForm.title.trim()) return;

    const features = newProjectForm.featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const technologies = newProjectForm.technologiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const coverSrc = newProjectForm.coverSrc.trim();
    const gallery: GalleryImage[] = coverSrc
      ? [
          {
            id: `cover-${Date.now()}`,
            src: coverSrc,
            caption: `Cover Utama — ${newProjectForm.title.trim()}`,
            kind: 'cover',
            fitMode: newProjectForm.coverTransform.fitMode ?? 'cover',
            posX: newProjectForm.coverTransform.posX,
            posY: newProjectForm.coverTransform.posY,
            scale: newProjectForm.coverTransform.scale,
            rotation: newProjectForm.coverTransform.rotation,
          },
        ]
      : [];

    const newId = addProject({
      title: newProjectForm.title.trim(),
      category: newProjectForm.category.trim() || 'Web Development',
      year: newProjectForm.year.trim() || undefined,
      shortDescription:
        newProjectForm.shortDescription.trim() ||
        `Pengembangan proyek ${newProjectForm.title.trim()}.`,
      problemStatement:
        newProjectForm.problemStatement.trim() ||
        'Perumusan kebutuhan sistem dan pengalaman pengguna yang terstruktur.',
      solution:
        newProjectForm.solution.trim() ||
        'Perancangan serta implementasi solusi digital yang terintegrasi.',
      contribution:
        newProjectForm.contribution.trim() ||
        'Perancangan konsep, desain antarmuka, dan pengembangan sistem.',
      features: features.length > 0 ? features : ['Antarmuka responsif dan terstruktur'],
      technologies: technologies.length > 0 ? technologies : ['Web Technology', 'UI/UX Design'],
      coverImage: coverSrc,
      coverFitMode: newProjectForm.coverTransform.fitMode ?? 'cover',
      gallery,
      documentUrl: newProjectForm.documentUrl.trim(),
      documentLabel: 'Lihat Dokumen Asli',
    });

    setSelectedProjectId(newId);
    setNewProjectForm(emptyNewProject);
    setShowNewProjectForm(false);
    notify('Portofolio proyek baru berhasil ditambahkan.');
  };

  const handleCreateCreative = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCreativeForm.title.trim()) return;

    const coverSrc = newCreativeForm.coverSrc.trim();
    const images: GalleryImage[] = coverSrc
      ? [
          {
            id: `creative-cover-${Date.now()}`,
            src: coverSrc,
            caption: newCreativeForm.title.trim(),
            kind: 'cover',
            fitMode: newCreativeForm.coverTransform.fitMode ?? 'cover',
            posX: newCreativeForm.coverTransform.posX,
            posY: newCreativeForm.coverTransform.posY,
            scale: newCreativeForm.coverTransform.scale,
            rotation: newCreativeForm.coverTransform.rotation,
          },
        ]
      : [];

    const newId = addCreativeWork({
      title: newCreativeForm.title.trim(),
      category: newCreativeForm.category,
      year: newCreativeForm.year.trim() || undefined,
      description:
        newCreativeForm.description.trim() ||
        `Karya visual kategori ${newCreativeForm.category}.`,
      aspectClass: 'tall',
      coverImage: coverSrc,
      images,
      workUrl: newCreativeForm.workUrl.trim(),
    });

    setSelectedCreativeId(newId);
    setNewCreativeForm(emptyNewCreative);
    setShowNewCreativeForm(false);
    notify('Karya baru di Creativity Beyond Code berhasil ditambahkan.');
  };

  const handleAddProjectImage = () => {
    if (!currentProject || !draftSrc.trim()) return;
    const newImg: GalleryImage = {
      id: `img-${Date.now()}`,
      src: draftSrc.trim(),
      caption: draftCaption.trim() || currentProject.title,
      kind: draftKind,
      fitMode: draftTransform.fitMode ?? 'cover',
      posX: draftTransform.posX,
      posY: draftTransform.posY,
      scale: draftTransform.scale,
      rotation: draftTransform.rotation,
    };
    updateProjectMedia(currentProject.id, {
      gallery: [...currentProject.gallery, newImg],
      coverImage: currentProject.coverImage || newImg.src,
    });
    resetDraft();
    notify('Gambar proyek berhasil ditambahkan.');
  };

  const handleUpdateProjectImage = (imageId: string, patch: Partial<GalleryImage>) => {
    if (!currentProject) return;
    const next = currentProject.gallery.map((g) => (g.id === imageId ? { ...g, ...patch } : g));
    const updatedTarget = next.find((g) => g.id === imageId);
    const oldTarget = currentProject.gallery.find((g) => g.id === imageId);
    const nextCover =
      oldTarget && oldTarget.src === currentProject.coverImage && updatedTarget
        ? updatedTarget.src
        : currentProject.coverImage;
    updateProjectMedia(currentProject.id, { gallery: next, coverImage: nextCover });
  };

  const handleReorderProjectImages = (index: number, direction: -1 | 1) => {
    if (!currentProject) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= currentProject.gallery.length) return;
    const next = [...currentProject.gallery];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    updateProjectMedia(currentProject.id, { gallery: next });
  };

  const handleDeleteProjectImage = (imageId: string) => {
    if (!currentProject) return;
    const removed = currentProject.gallery.find((g) => g.id === imageId);
    const next = currentProject.gallery.filter((g) => g.id !== imageId);
    const nextCover =
      removed && removed.src === currentProject.coverImage
        ? next[0]?.src ?? ''
        : currentProject.coverImage;
    if (editingImageId === imageId) setEditingImageId(null);
    updateProjectMedia(currentProject.id, {
      gallery: next,
      coverImage: nextCover,
    });
  };

  const handleAddCreativeImage = () => {
    if (!currentCreative || !draftSrc.trim()) return;
    const newImg: GalleryImage = {
      id: `creative-${Date.now()}`,
      src: draftSrc.trim(),
      caption: draftCaption.trim() || currentCreative.title,
      kind: 'documentation',
      fitMode: draftTransform.fitMode ?? 'cover',
      posX: draftTransform.posX,
      posY: draftTransform.posY,
      scale: draftTransform.scale,
      rotation: draftTransform.rotation,
    };
    updateCreativeWorkMedia(currentCreative.id, {
      images: [...currentCreative.images, newImg],
      coverImage: currentCreative.coverImage || newImg.src,
    });
    resetDraft();
    notify('Gambar karya kreatif berhasil ditambahkan.');
  };

  const handleUpdateCreativeImage = (imageId: string, patch: Partial<GalleryImage>) => {
    if (!currentCreative) return;
    const oldTarget = currentCreative.images.find((g) => g.id === imageId);
    const next = currentCreative.images.map((g) => (g.id === imageId ? { ...g, ...patch } : g));
    const updatedTarget = next.find((g) => g.id === imageId);
    const nextCover =
      oldTarget && oldTarget.src === currentCreative.coverImage && updatedTarget
        ? updatedTarget.src
        : currentCreative.coverImage;
    updateCreativeWorkMedia(currentCreative.id, { images: next, coverImage: nextCover });
  };

  const handleAddAchievementImage = () => {
    if (!currentAchievement || !draftSrc.trim()) return;
    const newImg: GalleryImage = {
      id: `ach-${Date.now()}`,
      src: draftSrc.trim(),
      caption: draftCaption.trim() || currentAchievement.title,
      kind: 'certificate',
      fitMode: draftTransform.fitMode ?? 'contain',
      posX: draftTransform.posX,
      posY: draftTransform.posY,
      scale: draftTransform.scale,
      rotation: draftTransform.rotation,
    };
    updateAchievementImages(currentAchievement.id, [...currentAchievement.images, newImg]);
    resetDraft();
    notify('Foto sertifikat prestasi berhasil ditambahkan.');
  };

  const handleUpdateAchievementImage = (imageId: string, patch: Partial<GalleryImage>) => {
    if (!currentAchievement) return;
    const next = currentAchievement.images.map((g) => (g.id === imageId ? { ...g, ...patch } : g));
    updateAchievementImages(currentAchievement.id, next);
  };

  const handleCopyConfig = async () => {
    try {
      await navigator.clipboard.writeText(exportConfigSnapshot());
      setCopiedSnapshot(true);
      window.setTimeout(() => setCopiedSnapshot(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="relative min-h-screen bg-[#101510] text-[#F5F7EF]">
      {/* Subtle Ambient Light Orbs for Liquid Glass Refraction */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-24 -left-32 h-[420px] w-[420px] rounded-full bg-[#B5D45D]/[0.06] blur-[120px]" />
        <div className="absolute top-1/2 -right-32 h-[440px] w-[440px] rounded-full bg-[#84CC16]/[0.05] blur-[130px]" />
      </div>

      {/* Dedicated Editor Header */}
      <header className="liquid-glass sticky top-0 z-40 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl font-bold tracking-tight text-[#F5F7EF]">
              AZRIL<span className="text-[#B5D45D]">.</span>
            </span>
            <span aria-hidden="true" className="text-[#343D30]">
              /
            </span>
            <span className="font-mono text-xs font-medium text-[#B5D45D]">
              Halaman Editor Portofolio
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToSite}
              className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-[#F5F7EF] hover:text-[#B5D45D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Lihat Website</span>
            </button>

            <button
              type="button"
              onClick={onLockAndExit}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] transition-colors hover:bg-[#DCECB8]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Kunci & Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 py-8">
        {/* Supabase Cloud Sync & Admin Auth Banner */}
        <div className="liquid-glass flex flex-col gap-5 rounded-2xl p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3">
              <div className="liquid-glass-subtle flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#B5D45D]">
                {isAdminSignedIn ? (
                  <Cloud className="h-5 w-5" />
                ) : (
                  <CloudOff className="h-5 w-5 text-[#A1AA9B]" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-sm font-bold text-[#F5F7EF]">
                    {isAdminSignedIn
                      ? 'Database Supabase Aktif'
                      : !supabaseConfigured
                        ? 'Menunggu Konfigurasi Environment Supabase'
                        : 'Sinkronisasi Supabase Belum Terhubung'}
                  </p>
                  {isAdminSignedIn && (
                    <span className="font-mono text-[11px] text-[#B5D45D]">
                      {cloudSyncState === 'saving'
                        ? 'Menyimpan ke Supabase...'
                        : cloudSyncState === 'synced'
                          ? 'Tersimpan otomatis'
                          : 'Siap menyimpan'}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#A1AA9B]">
                  {isAdminSignedIn
                    ? `Terhubung sebagai ${user?.email}. Setiap foto, dokumen, dan proyek yang Anda simpan langsung masuk ke Supabase dan tampil di semua perangkat.`
                    : !supabaseConfigured
                      ? 'Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY pada environment variable Vercel / .env, lalu jalankan skrip supabase/schema.sql di Supabase SQL Editor.'
                      : user && !isAdminSignedIn
                        ? `Akun saat ini (${user.email ?? 'tidak dikenal'}) bukan admin utama (${ADMIN_EMAIL}). Silakan masuk dengan akun admin agar perubahan tersimpan ke Supabase.`
                        : `Masuk dengan akun admin (${ADMIN_EMAIL}) agar setiap unggahan foto dan link dokumentasi tersimpan permanen di Supabase untuk semua pengunjung.`}
                </p>
                {(cloudError || authDiagnostic?.message) && (
                  <p className="mt-1.5 text-xs font-medium text-red-400">
                    {authDiagnostic?.message || cloudError}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isAdminSignedIn && hasLocalOverrides && (
                <button
                  type="button"
                  onClick={handleSyncLocal}
                  disabled={cloudSyncState === 'saving'}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#B5D45D] px-3.5 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8] disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Sinkronkan Draft Lokal ke Cloud</span>
                </button>
              )}

              {isAdminSignedIn && (
                <button
                  type="button"
                  onClick={() => void signOutAdmin()}
                  className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-[#A1AA9B] hover:text-[#F5F7EF]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar Admin</span>
                </button>
              )}
            </div>
          </div>

          {!isAdminSignedIn && supabaseConfigured && (
            <form
              onSubmit={handleEmailPasswordLogin}
              className="flex flex-col gap-3 border-t border-[#343D30]/70 pt-4 sm:flex-row sm:items-end"
            >
              <div className="flex-1">
                <label className="block font-mono text-[11px] text-[#A1AA9B]">
                  Email Admin Supabase
                </label>
                <input
                  type="email"
                  required
                  value={adminEmailInput}
                  onChange={(e) => setAdminEmailInput(e.target.value)}
                  placeholder={ADMIN_EMAIL}
                  className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3 py-2 text-xs text-[#F5F7EF]"
                />
              </div>

              <div className="flex-1">
                <label className="block font-mono text-[11px] text-[#A1AA9B]">
                  Password Admin
                </label>
                <input
                  type="password"
                  required
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  placeholder="Masukkan password akun Supabase"
                  className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3 py-2 text-xs text-[#F5F7EF]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8] disabled:opacity-50"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{authLoading ? 'Menghubungkan...' : 'Masuk Admin'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleAdminGoogleLogin}
                  disabled={authLoading}
                  className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#343D30] px-3.5 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D] disabled:opacity-50"
                >
                  <span>Google OAuth</span>
                </button>

                {inIframe && (
                  <a
                    href={standaloneEditorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#B5D45D]/40 px-3 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Tab Baru</span>
                  </a>
                )}
              </div>
            </form>
          )}
        </div>

        {statusNotice && (
          <div
            role="status"
            className="liquid-glass-subtle mt-4 rounded-xl border-[#B5D45D]/50 px-4 py-3 text-xs font-medium text-[#DCECB8]"
          >
            {statusNotice}
          </div>
        )}

        {/* Editor Navigation Tabs */}
        <div className="liquid-glass-subtle mt-6 flex flex-wrap items-center gap-1.5 rounded-xl p-1.5">
          {[
            { id: 'projects', label: 'Portofolio Teknologi' },
            { id: 'creative', label: 'Creativity Beyond Code' },
            { id: 'achievements', label: 'Sertifikat Prestasi' },
            { id: 'profile', label: 'Foto Profil & CV' },
            { id: 'contact', label: 'Kontak & Sosial' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id as EditorTab);
                setShowNewProjectForm(false);
                setShowNewCreativeForm(false);
                setEditingProjectInfo(false);
                setEditingCreativeInfo(false);
                resetDraft();
              }}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#B5D45D] text-[#101510]'
                  : 'text-[#A1AA9B] hover:text-[#F5F7EF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="mt-6 space-y-6">
            <div className="liquid-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#F5F7EF]">
                  Kelola & Tambah Portofolio Teknologi
                </h2>
                <p className="mt-1 text-xs text-[#A1AA9B]">
                  Setiap kartu ditampilkan dalam rasio potret 9:16 secara rapi di halaman utama.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewProjectForm((prev) => !prev)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8]"
              >
                <Plus className="h-4 w-4" />
                <span>{showNewProjectForm ? 'Tutup Form Baru' : 'Tambah Portofolio Baru'}</span>
              </button>
            </div>

            {/* New Project Form */}
            {showNewProjectForm && (
              <form
                onSubmit={handleCreateProject}
                className="liquid-glass space-y-4 rounded-2xl border-[#B5D45D]/45 p-6"
              >
                <h3 className="font-display text-base font-bold text-[#DCECB8]">
                  Buat Portofolio Proyek Baru
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-1">
                    <label className="block font-mono text-xs text-[#A1AA9B]">
                      Judul Proyek *
                    </label>
                    <input
                      type="text"
                      required
                      value={newProjectForm.title}
                      onChange={(e) =>
                        setNewProjectForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="Contoh: SMART AGRICULTURE IOT"
                      className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block font-mono text-xs text-[#A1AA9B]">
                      Kategori
                    </label>
                    <input
                      type="text"
                      value={newProjectForm.category}
                      onChange={(e) =>
                        setNewProjectForm((prev) => ({ ...prev, category: e.target.value }))
                      }
                      placeholder="Web Development / IoT / AI / UI/UX"
                      className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block font-mono text-xs text-[#A1AA9B]">Tahun</label>
                    <input
                      type="text"
                      value={newProjectForm.year}
                      onChange={(e) =>
                        setNewProjectForm((prev) => ({ ...prev, year: e.target.value }))
                      }
                      placeholder="2026"
                      className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#A1AA9B]">
                    Deskripsi Singkat *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={newProjectForm.shortDescription}
                    onChange={(e) =>
                      setNewProjectForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                    }
                    placeholder="Ringkasan proyek yang tampil pada kartu portofolio..."
                    className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-xs text-[#A1AA9B]">
                      Problem Statement
                    </label>
                    <textarea
                      rows={3}
                      value={newProjectForm.problemStatement}
                      onChange={(e) =>
                        setNewProjectForm((prev) => ({
                          ...prev,
                          problemStatement: e.target.value,
                        }))
                      }
                      placeholder="Masalah yang diselesaikan..."
                      className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3 py-2 text-xs text-[#F5F7EF]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-[#A1AA9B]">
                      Solusi yang Dikembangkan
                    </label>
                    <textarea
                      rows={3}
                      value={newProjectForm.solution}
                      onChange={(e) =>
                        setNewProjectForm((prev) => ({ ...prev, solution: e.target.value }))
                      }
                      placeholder="Solusi teknis yang dibangun..."
                      className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3 py-2 text-xs text-[#F5F7EF]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-[#A1AA9B]">Kontribusi</label>
                    <textarea
                      rows={3}
                      value={newProjectForm.contribution}
                      onChange={(e) =>
                        setNewProjectForm((prev) => ({ ...prev, contribution: e.target.value }))
                      }
                      placeholder="Peran Anda dalam proyek..."
                      className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3 py-2 text-xs text-[#F5F7EF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-xs text-[#A1AA9B]">
                      Fitur Utama (pisahkan per baris)
                    </label>
                    <textarea
                      rows={3}
                      value={newProjectForm.featuresText}
                      onChange={(e) =>
                        setNewProjectForm((prev) => ({ ...prev, featuresText: e.target.value }))
                      }
                      placeholder={'Dashboard real-time\nIntegrasi API\nEkspor laporan'}
                      className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3 py-2 text-xs text-[#F5F7EF]"
                    />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block font-mono text-xs text-[#A1AA9B]">
                        Teknologi (pisahkan dengan koma)
                      </label>
                      <input
                        type="text"
                        value={newProjectForm.technologiesText}
                        onChange={(e) =>
                          setNewProjectForm((prev) => ({
                            ...prev,
                            technologiesText: e.target.value,
                          }))
                        }
                        placeholder="React, TypeScript, Tailwind CSS, Gemini AI"
                        className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3 py-2 text-xs text-[#F5F7EF]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-xs text-[#A1AA9B]">
                        URL Dokumen / Demo Asli (Opsional)
                      </label>
                      <input
                        type="url"
                        value={newProjectForm.documentUrl}
                        onChange={(e) =>
                          setNewProjectForm((prev) => ({ ...prev, documentUrl: e.target.value }))
                        }
                        placeholder="https://github.com/... atau https://drive.google.com/..."
                        className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3 py-2 text-xs text-[#F5F7EF]"
                      />
                    </div>
                  </div>
                </div>

                {/* Upload Cover 9:16 */}
                <div className="liquid-glass-subtle rounded-xl p-4">
                  <p className="font-mono text-xs text-[#DCECB8]">
                    Cover Kartu Rasio 9:16 (Unggah Gambar atau URL)
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D]">
                      <Upload className="h-4 w-4" />
                      <span>Unggah Cover Proyek</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFilePreview(e.target.files?.[0], (url) =>
                            setNewProjectForm((prev) => ({ ...prev, coverSrc: url }))
                          )
                        }
                      />
                    </label>
                    <input
                      type="text"
                      value={newProjectForm.coverSrc}
                      onChange={(e) =>
                        setNewProjectForm((prev) => ({ ...prev, coverSrc: e.target.value }))
                      }
                      placeholder="/images/projects/nama-proyek/cover.jpg"
                      className="rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                    />
                  </div>

                  {newProjectForm.coverSrc && (
                    <div className="mt-4">
                      <ImagePreviewEditor
                        title="Pratinjau Cover Kartu 9:16"
                        src={newProjectForm.coverSrc}
                        aspectClass="aspect-[9/16] max-w-[180px]"
                        transform={newProjectForm.coverTransform}
                        onChangeSrc={(url) =>
                          setNewProjectForm((prev) => ({ ...prev, coverSrc: url }))
                        }
                        onChangeTransform={(next) =>
                          setNewProjectForm((prev) => ({ ...prev, coverTransform: next }))
                        }
                        onResetTransform={() =>
                          setNewProjectForm((prev) => ({
                            ...prev,
                            coverTransform: {
                              fitMode: 'cover',
                              posX: 50,
                              posY: 50,
                              scale: 1,
                              rotation: 0,
                            },
                          }))
                        }
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowNewProjectForm(false)}
                    className="rounded-lg border border-[#343D30] bg-[#101510] px-4 py-2 text-xs font-medium text-[#A1AA9B] hover:text-[#F5F7EF]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#B5D45D] px-5 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Simpan Portofolio Baru</span>
                  </button>
                </div>
              </form>
            )}

            {/* Existing Project Selector & Editor */}
            {currentProject && (
              <div className="liquid-glass space-y-6 rounded-2xl p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="min-w-[260px] flex-1">
                    <label className="block font-mono text-xs text-[#A1AA9B]">
                      Pilih Proyek yang Dikelola ({projects.length} Proyek)
                    </label>
                    <select
                      value={currentProject.id}
                      onChange={(e) => {
                        setSelectedProjectId(e.target.value);
                        setEditingProjectInfo(false);
                        resetDraft();
                      }}
                      className="mt-2 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.number} — {p.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProjectInfo((prev) => !prev)}
                      className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium ${
                        editingProjectInfo
                          ? 'border-[#B5D45D] bg-[#B5D45D]/15 text-[#B5D45D]'
                          : 'border-[#343D30] bg-[#101510] text-[#DCECB8] hover:border-[#B5D45D]'
                      }`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Info Proyek</span>
                    </button>

                    {projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const remaining = projects.filter((p) => p.id !== currentProject.id);
                          deleteProject(currentProject.id);
                          setSelectedProjectId(remaining[0]?.id ?? '');
                          notify('Proyek dihapus dari daftar.');
                        }}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2 text-xs font-medium text-[#A1AA9B] hover:border-red-500/60 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus Proyek</span>
                      </button>
                    )}
                  </div>
                </div>

                {editingProjectInfo && (
                  <div className="liquid-glass-subtle space-y-4 rounded-xl p-5">
                    <p className="font-mono text-xs text-[#B5D45D]">Edit Detail Teks Proyek</p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block font-mono text-[11px] text-[#A1AA9B]">Judul</label>
                        <input
                          type="text"
                          value={currentProject.title}
                          onChange={(e) =>
                            updateProject(currentProject.id, { title: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[11px] text-[#A1AA9B]">
                          Kategori
                        </label>
                        <input
                          type="text"
                          value={currentProject.category}
                          onChange={(e) =>
                            updateProject(currentProject.id, { category: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[11px] text-[#A1AA9B]">Tahun</label>
                        <input
                          type="text"
                          value={currentProject.year ?? ''}
                          onChange={(e) =>
                            updateProject(currentProject.id, { year: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] text-[#A1AA9B]">
                        Deskripsi Singkat
                      </label>
                      <textarea
                        rows={2}
                        value={currentProject.shortDescription}
                        onChange={(e) =>
                          updateProject(currentProject.id, { shortDescription: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] text-[#A1AA9B]">
                        Teknologi (pisahkan dengan koma)
                      </label>
                      <input
                        type="text"
                        value={currentProject.technologies.join(', ')}
                        onChange={(e) =>
                          updateProject(currentProject.id, {
                            technologies: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-mono text-xs text-[#A1AA9B]">
                    URL Dokumen Asli (Google Drive / Docs / PDF / GitHub / Presentasi)
                  </label>
                  <input
                    type="url"
                    value={currentProject.documentUrl}
                    onChange={(e) =>
                      updateProjectMedia(currentProject.id, { documentUrl: e.target.value })
                    }
                    placeholder="https://drive.google.com/... atau https://github.com/..."
                    className="mt-2 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF] placeholder:text-[#A1AA9B]/50"
                  />
                </div>

                {/* Existing Gallery List */}
                <div>
                  <p className="font-mono text-xs text-[#A1AA9B]">
                    Daftar Gambar Proyek ({currentProject.gallery.length}) — Folder Vercel:{' '}
                    <code className="text-[#DCECB8]">
                      public/images/projects/{currentProject.slug}/
                    </code>
                  </p>

                  <div className="mt-3 space-y-3">
                    {currentProject.gallery.map((img, idx) => {
                      const isCover = img.src === currentProject.coverImage;
                      const isEditing = editingImageId === img.id;
                      const thumbRender = getImageRenderProps(img, img.fitMode);
                      return (
                        <div
                          key={img.id}
                          className="liquid-glass-subtle space-y-3 rounded-xl p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="h-16 w-11 shrink-0 overflow-hidden rounded-lg border border-[#343D30] bg-[#171A17]">
                                <img
                                  src={img.src}
                                  alt={img.caption}
                                  style={thumbRender.style}
                                  className={`h-full w-full ${thumbRender.objectClass}`}
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-[#F5F7EF]">
                                  {img.caption}
                                </p>
                                <p className="mt-0.5 font-mono text-[11px] text-[#A1AA9B]">
                                  {img.kind} · fit: {img.fitMode}
                                  {isCover ? ' · Cover Utama (9:16)' : ''}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingImageId(isEditing ? null : img.id)}
                                className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium ${
                                  isEditing
                                    ? 'border-[#B5D45D] bg-[#B5D45D]/15 text-[#B5D45D]'
                                    : 'border-[#343D30] bg-[#171A17] text-[#DCECB8] hover:border-[#B5D45D]'
                                }`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                <span>Edit Pratinjau</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateProjectMedia(currentProject.id, { coverImage: img.src })
                                }
                                title="Jadikan Cover Utama"
                                className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium ${
                                  isCover
                                    ? 'border-[#B5D45D] bg-[#B5D45D]/15 text-[#B5D45D]'
                                    : 'border-[#343D30] bg-[#171A17] text-[#A1AA9B] hover:text-[#F5F7EF]'
                                }`}
                              >
                                <Star className="h-3.5 w-3.5" />
                                <span>Cover</span>
                              </button>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleReorderProjectImages(idx, -1)}
                                aria-label="Geser naik"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#343D30] bg-[#171A17] text-[#A1AA9B] hover:text-[#F5F7EF] disabled:opacity-40"
                              >
                                <ArrowUp className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === currentProject.gallery.length - 1}
                                onClick={() => handleReorderProjectImages(idx, 1)}
                                aria-label="Geser turun"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#343D30] bg-[#171A17] text-[#A1AA9B] hover:text-[#F5F7EF] disabled:opacity-40"
                              >
                                <ArrowDown className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProjectImage(img.id)}
                                aria-label="Hapus gambar"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#343D30] bg-[#171A17] text-[#A1AA9B] hover:border-red-500/60 hover:text-red-400"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          {isEditing && (
                            <ImagePreviewEditor
                              title="Edit Pratinjau Gambar Proyek (Rasio Kartu 9:16)"
                              src={img.src}
                              aspectClass={
                                isCover
                                  ? 'aspect-[9/16] max-w-[180px]'
                                  : 'aspect-[16/10] max-h-60'
                              }
                              transform={img}
                              caption={img.caption}
                              showCaptionInput
                              kind={img.kind}
                              showKindSelect
                              onChangeSrc={(newSrc) =>
                                handleUpdateProjectImage(img.id, { src: newSrc })
                              }
                              onChangeTransform={(next) =>
                                handleUpdateProjectImage(img.id, {
                                  fitMode: next.fitMode ?? img.fitMode,
                                  posX: next.posX,
                                  posY: next.posY,
                                  scale: next.scale,
                                  rotation: next.rotation,
                                })
                              }
                              onChangeCaption={(c) =>
                                handleUpdateProjectImage(img.id, { caption: c })
                              }
                              onChangeKind={(k) =>
                                handleUpdateProjectImage(img.id, { kind: k })
                              }
                              onResetTransform={() =>
                                handleUpdateProjectImage(img.id, {
                                  posX: 50,
                                  posY: 50,
                                  scale: 1,
                                  rotation: 0,
                                })
                              }
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Add New Image */}
                <div className="liquid-glass-subtle rounded-xl p-5">
                  <h3 className="font-display text-sm font-semibold text-[#F5F7EF]">
                    Tambah Gambar Baru + Editor Pratinjau
                  </h3>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D]">
                      <Upload className="h-4 w-4" />
                      <span>Pilih File Gambar</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFilePreview(e.target.files?.[0], (url) => setDraftSrc(url))
                        }
                      />
                    </label>
                    <input
                      type="text"
                      value={draftSrc}
                      onChange={(e) => setDraftSrc(e.target.value)}
                      placeholder={`/images/projects/${currentProject.slug}/screenshot-01.png`}
                      className="rounded-lg border border-[#343D30] bg-[#171A17] px-3.5 py-2.5 text-xs text-[#F5F7EF]"
                    />
                  </div>

                  {draftSrc && (
                    <div className="mt-4">
                      <ImagePreviewEditor
                        title="Edit Pratinjau Sebelum Ditambahkan"
                        src={draftSrc}
                        aspectClass="aspect-[9/16] max-w-[180px]"
                        transform={draftTransform}
                        caption={draftCaption}
                        showCaptionInput
                        kind={draftKind}
                        showKindSelect
                        onChangeSrc={(url) => setDraftSrc(url)}
                        onChangeTransform={setDraftTransform}
                        onChangeCaption={setDraftCaption}
                        onChangeKind={(k) => setDraftKind(k)}
                        onResetTransform={() =>
                          setDraftTransform({
                            fitMode: draftTransform.fitMode ?? 'cover',
                            posX: 50,
                            posY: 50,
                            scale: 1,
                            rotation: 0,
                          })
                        }
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={!draftSrc.trim()}
                    onClick={handleAddProjectImage}
                    className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>Tambahkan ke Galeri Proyek</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CREATIVE WORKS */}
        {activeTab === 'creative' && (
          <div className="mt-6 space-y-6">
            <div className="liquid-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#F5F7EF]">
                  Kelola & Tambah Karya — Creativity Beyond Code
                </h2>
                <p className="mt-1 text-xs text-[#A1AA9B]">
                  Semua kartu karya kreatif disusun rapi dengan rasio potret 9:16.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewCreativeForm((prev) => !prev)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8]"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {showNewCreativeForm ? 'Tutup Form Baru' : 'Tambah Karya Kreatif Baru'}
                </span>
              </button>
            </div>

            {/* New Creative Work Form */}
            {showNewCreativeForm && (
              <form
                onSubmit={handleCreateCreative}
                className="liquid-glass space-y-4 rounded-2xl border-[#B5D45D]/45 p-6"
              >
                <h3 className="font-display text-base font-bold text-[#DCECB8]">
                  Buat Karya Kreatif Baru
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-xs text-[#A1AA9B]">
                      Judul Karya *
                    </label>
                    <input
                      type="text"
                      required
                      value={newCreativeForm.title}
                      onChange={(e) =>
                        setNewCreativeForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="Contoh: Poster Event Kampus"
                      className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-[#A1AA9B]">Kategori</label>
                    <select
                      value={newCreativeForm.category}
                      onChange={(e) =>
                        setNewCreativeForm((prev) => ({
                          ...prev,
                          category: e.target.value as CreativeCategory,
                        }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                    >
                      <option value="Graphic Design">Graphic Design</option>
                      <option value="Video Editing">Video Editing</option>
                      <option value="Content Creation">Content Creation</option>
                      <option value="PKKMB PDD">PKKMB PDD</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-[#A1AA9B]">Tahun</label>
                    <input
                      type="text"
                      value={newCreativeForm.year}
                      onChange={(e) =>
                        setNewCreativeForm((prev) => ({ ...prev, year: e.target.value }))
                      }
                      placeholder="2026"
                      className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#A1AA9B]">Deskripsi *</label>
                  <textarea
                    rows={2}
                    required
                    value={newCreativeForm.description}
                    onChange={(e) =>
                      setNewCreativeForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Ceritakan singkat konsep desain atau produksi konten..."
                    className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#A1AA9B]">
                    URL Karya / Video Asli (Opsional)
                  </label>
                  <input
                    type="url"
                    value={newCreativeForm.workUrl}
                    onChange={(e) =>
                      setNewCreativeForm((prev) => ({ ...prev, workUrl: e.target.value }))
                    }
                    placeholder="https://drive.google.com/... atau https://tiktok.com/..."
                    className="mt-1.5 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                  />
                </div>

                <div className="liquid-glass-subtle rounded-xl p-4">
                  <p className="font-mono text-xs text-[#DCECB8]">
                    Visual Karya Rasio 9:16 (Unggah File atau URL)
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D]">
                      <Upload className="h-4 w-4" />
                      <span>Unggah Visual 9:16</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFilePreview(e.target.files?.[0], (url) =>
                            setNewCreativeForm((prev) => ({ ...prev, coverSrc: url }))
                          )
                        }
                      />
                    </label>
                    <input
                      type="text"
                      value={newCreativeForm.coverSrc}
                      onChange={(e) =>
                        setNewCreativeForm((prev) => ({ ...prev, coverSrc: e.target.value }))
                      }
                      placeholder="/images/creative/karya-baru.jpg"
                      className="rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                    />
                  </div>

                  {newCreativeForm.coverSrc && (
                    <div className="mt-4">
                      <ImagePreviewEditor
                        title="Pratinjau Kartu 9:16"
                        src={newCreativeForm.coverSrc}
                        aspectClass="aspect-[9/16] max-w-[180px]"
                        transform={newCreativeForm.coverTransform}
                        onChangeSrc={(url) =>
                          setNewCreativeForm((prev) => ({ ...prev, coverSrc: url }))
                        }
                        onChangeTransform={(next) =>
                          setNewCreativeForm((prev) => ({ ...prev, coverTransform: next }))
                        }
                        onResetTransform={() =>
                          setNewCreativeForm((prev) => ({
                            ...prev,
                            coverTransform: {
                              fitMode: 'cover',
                              posX: 50,
                              posY: 50,
                              scale: 1,
                              rotation: 0,
                            },
                          }))
                        }
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowNewCreativeForm(false)}
                    className="rounded-lg border border-[#343D30] bg-[#101510] px-4 py-2 text-xs font-medium text-[#A1AA9B] hover:text-[#F5F7EF]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#B5D45D] px-5 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Simpan Karya Baru</span>
                  </button>
                </div>
              </form>
            )}

            {/* Existing Creative Work Selector */}
            {currentCreative && (
              <div className="liquid-glass space-y-6 rounded-2xl p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="min-w-[260px] flex-1">
                    <label className="block font-mono text-xs text-[#A1AA9B]">
                      Pilih Item Karya Kreatif ({creativeWorks.length} Item)
                    </label>
                    <select
                      value={currentCreative.id}
                      onChange={(e) => {
                        setSelectedCreativeId(e.target.value);
                        setEditingCreativeInfo(false);
                        resetDraft();
                      }}
                      className="mt-2 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                    >
                      {creativeWorks.map((w) => (
                        <option key={w.id} value={w.id}>
                          [{w.category}] {w.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingCreativeInfo((prev) => !prev)}
                      className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium ${
                        editingCreativeInfo
                          ? 'border-[#B5D45D] bg-[#B5D45D]/15 text-[#B5D45D]'
                          : 'border-[#343D30] bg-[#101510] text-[#DCECB8] hover:border-[#B5D45D]'
                      }`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Info Karya</span>
                    </button>

                    {creativeWorks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const remaining = creativeWorks.filter(
                            (w) => w.id !== currentCreative.id
                          );
                          deleteCreativeWork(currentCreative.id);
                          setSelectedCreativeId(remaining[0]?.id ?? '');
                          notify('Karya kreatif dihapus dari daftar.');
                        }}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2 text-xs font-medium text-[#A1AA9B] hover:border-red-500/60 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus Karya</span>
                      </button>
                    )}
                  </div>
                </div>

                {editingCreativeInfo && (
                  <div className="liquid-glass-subtle space-y-4 rounded-xl p-5">
                    <p className="font-mono text-xs text-[#B5D45D]">Edit Detail Karya Kreatif</p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block font-mono text-[11px] text-[#A1AA9B]">Judul</label>
                        <input
                          type="text"
                          value={currentCreative.title}
                          onChange={(e) =>
                            updateCreativeWork(currentCreative.id, { title: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[11px] text-[#A1AA9B]">
                          Kategori
                        </label>
                        <select
                          value={currentCreative.category}
                          onChange={(e) =>
                            updateCreativeWork(currentCreative.id, {
                              category: e.target.value as CreativeCategory,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                        >
                          <option value="Graphic Design">Graphic Design</option>
                          <option value="Video Editing">Video Editing</option>
                          <option value="Content Creation">Content Creation</option>
                          <option value="PKKMB PDD">PKKMB PDD</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-mono text-[11px] text-[#A1AA9B]">Tahun</label>
                        <input
                          type="text"
                          value={currentCreative.year ?? ''}
                          onChange={(e) =>
                            updateCreativeWork(currentCreative.id, { year: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] text-[#A1AA9B]">
                        Deskripsi
                      </label>
                      <textarea
                        rows={2}
                        value={currentCreative.description}
                        onChange={(e) =>
                          updateCreativeWork(currentCreative.id, { description: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-mono text-xs text-[#A1AA9B]">
                    URL Karya / Dokumen Asli (Google Drive / Behance / TikTok / Shopee / YouTube)
                  </label>
                  <input
                    type="url"
                    value={currentCreative.workUrl}
                    onChange={(e) =>
                      updateCreativeWorkMedia(currentCreative.id, { workUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className="mt-2 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
                  />
                </div>

                {currentCreative.images.length > 0 && (
                  <div className="space-y-3">
                    {currentCreative.images.map((img) => {
                      const isCover = img.src === currentCreative.coverImage;
                      const isEditing = editingImageId === img.id;
                      const thumbRender = getImageRenderProps(img, img.fitMode);
                      return (
                        <div
                          key={img.id}
                          className="liquid-glass-subtle space-y-3 rounded-xl p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="h-16 w-11 shrink-0 overflow-hidden rounded-lg border border-[#343D30] bg-[#171A17]">
                                <img
                                  src={img.src}
                                  alt={img.caption}
                                  style={thumbRender.style}
                                  className={`h-full w-full ${thumbRender.objectClass}`}
                                />
                              </div>
                              <p className="truncate text-xs text-[#F5F7EF]">{img.caption}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingImageId(isEditing ? null : img.id)}
                                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs ${
                                  isEditing
                                    ? 'border-[#B5D45D] bg-[#B5D45D]/15 text-[#B5D45D]'
                                    : 'border-[#343D30] text-[#DCECB8] hover:border-[#B5D45D]'
                                }`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                <span>Edit Pratinjau</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCreativeWorkMedia(currentCreative.id, {
                                    coverImage: img.src,
                                  })
                                }
                                className={`rounded-lg border px-2.5 py-1 text-xs ${
                                  isCover
                                    ? 'border-[#B5D45D] text-[#B5D45D]'
                                    : 'border-[#343D30] text-[#A1AA9B]'
                                }`}
                              >
                                Cover
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = currentCreative.images.filter(
                                    (i) => i.id !== img.id
                                  );
                                  if (editingImageId === img.id) setEditingImageId(null);
                                  updateCreativeWorkMedia(currentCreative.id, {
                                    images: next,
                                    coverImage:
                                      img.src === currentCreative.coverImage
                                        ? next[0]?.src ?? ''
                                        : currentCreative.coverImage,
                                  });
                                }}
                                aria-label="Hapus karya"
                                className="rounded-lg border border-[#343D30] p-1.5 text-[#A1AA9B] hover:text-red-400"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          {isEditing && (
                            <ImagePreviewEditor
                              title="Edit Pratinjau Karya Kreatif (Rasio 9:16)"
                              src={img.src}
                              aspectClass="aspect-[9/16] max-w-[180px]"
                              transform={img}
                              caption={img.caption}
                              showCaptionInput
                              onChangeSrc={(newSrc) =>
                                handleUpdateCreativeImage(img.id, { src: newSrc })
                              }
                              onChangeTransform={(next) =>
                                handleUpdateCreativeImage(img.id, {
                                  fitMode: next.fitMode ?? img.fitMode,
                                  posX: next.posX,
                                  posY: next.posY,
                                  scale: next.scale,
                                  rotation: next.rotation,
                                })
                              }
                              onChangeCaption={(c) =>
                                handleUpdateCreativeImage(img.id, { caption: c })
                              }
                              onResetTransform={() =>
                                handleUpdateCreativeImage(img.id, {
                                  posX: 50,
                                  posY: 50,
                                  scale: 1,
                                  rotation: 0,
                                })
                              }
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="liquid-glass-subtle rounded-xl p-5">
                  <h3 className="font-display text-sm font-semibold text-[#F5F7EF]">
                    Tambahkan Gambar Karya Asli + Editor Pratinjau
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D]">
                      <Upload className="h-4 w-4" />
                      <span>Unggah File Karya</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFilePreview(e.target.files?.[0], (url) => {
                            setDraftSrc(url);
                            setDraftTransform({
                              fitMode: 'cover',
                              posX: 50,
                              posY: 50,
                              scale: 1,
                              rotation: 0,
                            });
                          })
                        }
                      />
                    </label>
                    <input
                      type="text"
                      value={draftSrc}
                      onChange={(e) => setDraftSrc(e.target.value)}
                      placeholder="/images/creative/desain-01.jpg"
                      className="rounded-lg border border-[#343D30] bg-[#171A17] px-3.5 py-2.5 text-xs text-[#F5F7EF]"
                    />
                  </div>

                  {draftSrc && (
                    <div className="mt-4">
                      <ImagePreviewEditor
                        title="Edit Pratinjau Karya (Rasio 9:16)"
                        src={draftSrc}
                        aspectClass="aspect-[9/16] max-w-[180px]"
                        transform={draftTransform}
                        caption={draftCaption}
                        showCaptionInput
                        onChangeSrc={(url) => setDraftSrc(url)}
                        onChangeTransform={setDraftTransform}
                        onChangeCaption={setDraftCaption}
                        onResetTransform={() =>
                          setDraftTransform({
                            fitMode: 'cover',
                            posX: 50,
                            posY: 50,
                            scale: 1,
                            rotation: 0,
                          })
                        }
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={!draftSrc.trim()}
                    onClick={handleAddCreativeImage}
                    className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8] disabled:opacity-40"
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>Tambahkan ke Karya Kreatif</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ACHIEVEMENTS */}
        {activeTab === 'achievements' && currentAchievement && (
          <div className="liquid-glass mt-6 space-y-6 rounded-2xl p-6">
            <div>
              <label className="block font-mono text-xs text-[#A1AA9B]">Pilih Prestasi</label>
              <select
                value={currentAchievement.id}
                onChange={(e) => {
                  setSelectedAchievementId(e.target.value);
                  resetDraft();
                }}
                className="mt-2 w-full rounded-lg border border-[#343D30] bg-[#101510] px-3.5 py-2.5 text-sm text-[#F5F7EF]"
              >
                {achievements.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} ({a.year})
                  </option>
                ))}
              </select>
            </div>

            {currentAchievement.images.length > 0 && (
              <div className="space-y-3">
                {currentAchievement.images.map((img) => {
                  const isEditing = editingImageId === img.id;
                  const thumbRender = getImageRenderProps(img, 'contain');
                  return (
                    <div
                      key={img.id}
                      className="liquid-glass-subtle space-y-3 rounded-xl p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-[#343D30] bg-[#171A17]">
                            <img
                              src={img.src}
                              alt={img.caption}
                              style={thumbRender.style}
                              className={`h-full w-full ${thumbRender.objectClass}`}
                            />
                          </div>
                          <p className="truncate text-xs text-[#F5F7EF]">{img.caption}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingImageId(isEditing ? null : img.id)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs ${
                              isEditing
                                ? 'border-[#B5D45D] bg-[#B5D45D]/15 text-[#B5D45D]'
                                : 'border-[#343D30] text-[#DCECB8] hover:border-[#B5D45D]'
                            }`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit Pratinjau</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editingImageId === img.id) setEditingImageId(null);
                              updateAchievementImages(
                                currentAchievement.id,
                                currentAchievement.images.filter((i) => i.id !== img.id)
                              );
                            }}
                            aria-label="Hapus foto sertifikat"
                            className="rounded-lg border border-[#343D30] p-1.5 text-[#A1AA9B] hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {isEditing && (
                        <ImagePreviewEditor
                          title="Edit Pratinjau Sertifikat / Dokumentasi"
                          src={img.src}
                          aspectClass="aspect-[16/10] max-h-60"
                          transform={img}
                          caption={img.caption}
                          showCaptionInput
                          onChangeSrc={(newSrc) =>
                            handleUpdateAchievementImage(img.id, { src: newSrc })
                          }
                          onChangeTransform={(next) =>
                            handleUpdateAchievementImage(img.id, {
                              fitMode: next.fitMode ?? img.fitMode,
                              posX: next.posX,
                              posY: next.posY,
                              scale: next.scale,
                              rotation: next.rotation,
                            })
                          }
                          onChangeCaption={(c) =>
                            handleUpdateAchievementImage(img.id, { caption: c })
                          }
                          onResetTransform={() =>
                            handleUpdateAchievementImage(img.id, {
                              fitMode: 'contain',
                              posX: 50,
                              posY: 50,
                              scale: 1,
                              rotation: 0,
                            })
                          }
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="liquid-glass-subtle rounded-xl p-5">
              <h3 className="font-display text-sm font-semibold text-[#F5F7EF]">
                Tambah Foto Sertifikat / Dokumentasi + Editor Pratinjau
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D]">
                  <Upload className="h-4 w-4" />
                  <span>Unggah Foto Sertifikat</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFilePreview(e.target.files?.[0], (url) => {
                        setDraftSrc(url);
                        setDraftTransform({
                          fitMode: 'contain',
                          posX: 50,
                          posY: 50,
                          scale: 1,
                          rotation: 0,
                        });
                      })
                    }
                  />
                </label>
                <input
                  type="text"
                  value={draftSrc}
                  onChange={(e) => setDraftSrc(e.target.value)}
                  placeholder="/images/achievements/sertifikat.jpg"
                  className="rounded-lg border border-[#343D30] bg-[#171A17] px-3.5 py-2.5 text-xs text-[#F5F7EF]"
                />
              </div>

              {draftSrc && (
                <div className="mt-4">
                  <ImagePreviewEditor
                    title="Edit Pratinjau Sertifikat Sebelum Disimpan"
                    src={draftSrc}
                    aspectClass="aspect-[16/10] max-h-60"
                    transform={draftTransform}
                    caption={draftCaption}
                    showCaptionInput
                    onChangeSrc={(url) => setDraftSrc(url)}
                    onChangeTransform={setDraftTransform}
                    onChangeCaption={setDraftCaption}
                    onResetTransform={() =>
                      setDraftTransform({
                        fitMode: 'contain',
                        posX: 50,
                        posY: 50,
                        scale: 1,
                        rotation: 0,
                      })
                    }
                  />
                </div>
              )}

              <button
                type="button"
                disabled={!draftSrc.trim()}
                onClick={handleAddAchievementImage}
                className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8] disabled:opacity-40"
              >
                <ImagePlus className="h-4 w-4" />
                <span>Simpan Dokumentasi Prestasi</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: PROFILE & CV */}
        {activeTab === 'profile' && (
          <div className="liquid-glass mt-6 space-y-6 rounded-2xl p-6">
            <div className="liquid-glass-subtle rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#F5F7EF]">
                    Foto Profil Vertikal 3:4 (Tentang Saya)
                  </h3>
                  <p className="mt-0.5 text-xs text-[#A1AA9B]">
                    Unggah foto lalu atur zoom, posisi fokus, rotasi, atau mode tampilan langsung
                    pada pratinjau.
                  </p>
                </div>
                {profile.profileImage && (
                  <button
                    type="button"
                    onClick={() =>
                      updateProfileMedia({
                        profileImage: '',
                        profileTransform: {
                          fitMode: 'cover',
                          posX: 50,
                          posY: 50,
                          scale: 1,
                          rotation: 0,
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-1.5 text-xs text-[#A1AA9B] hover:border-red-500/60 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus Foto</span>
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D]">
                  <Upload className="h-4 w-4" />
                  <span>Unggah Foto Profil</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFilePreview(e.target.files?.[0], (url) =>
                        updateProfileMedia({ profileImage: url })
                      )
                    }
                  />
                </label>
                <input
                  type="text"
                  value={profile.profileImage}
                  onChange={(e) => updateProfileMedia({ profileImage: e.target.value })}
                  placeholder="/images/profile/avatar.jpg"
                  className="rounded-lg border border-[#343D30] bg-[#171A17] px-3.5 py-2.5 text-xs text-[#F5F7EF]"
                />
              </div>

              {profile.profileImage && (
                <div className="mt-4">
                  <ImagePreviewEditor
                    title="Edit Pratinjau Foto Profil (Format Vertikal 3:4)"
                    src={profile.profileImage}
                    aspectClass="aspect-[3/4] max-w-[200px]"
                    transform={
                      profile.profileTransform ?? {
                        fitMode: 'cover',
                        posX: 50,
                        posY: 50,
                        scale: 1,
                        rotation: 0,
                      }
                    }
                    onChangeSrc={(url) => updateProfileMedia({ profileImage: url })}
                    onChangeTransform={(next) =>
                      updateProfileMedia({ profileTransform: next })
                    }
                    onResetTransform={() =>
                      updateProfileMedia({
                        profileTransform: {
                          fitMode: 'cover',
                          posX: 50,
                          posY: 50,
                          scale: 1,
                          rotation: 0,
                        },
                      })
                    }
                  />
                </div>
              )}
            </div>

            <div className="liquid-glass-subtle rounded-xl p-5">
              <h3 className="font-display text-sm font-semibold text-[#F5F7EF]">
                Tautan File CV (PDF / Google Drive)
              </h3>
              <input
                type="text"
                value={profile.cvUrl}
                onChange={(e) => updateProfileMedia({ cvUrl: e.target.value })}
                placeholder="/cv/Azril-Al-Afriza-CV.pdf atau https://drive.google.com/..."
                className="mt-3 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3.5 py-2.5 text-xs text-[#F5F7EF]"
              />
            </div>
          </div>
        )}

        {/* TAB 5: CONTACT */}
        {activeTab === 'contact' && (
          <div className="liquid-glass mt-6 space-y-4 rounded-2xl p-6">
            {contactChannels.map((channel) => (
              <div
                key={channel.id}
                className="liquid-glass-subtle grid grid-cols-1 gap-3 rounded-xl p-4 sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-2">
                  <span className="font-mono text-xs font-semibold text-[#B5D45D]">
                    {channel.label}
                  </span>
                </div>
                <div className="sm:col-span-5">
                  <input
                    type="text"
                    value={channel.value}
                    onChange={(e) =>
                      updateContactChannel(channel.id, {
                        value: e.target.value,
                        url: channel.url,
                      })
                    }
                    placeholder="Teks tampilan (mis. @username)"
                    className="w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                  />
                </div>
                <div className="sm:col-span-5">
                  <input
                    type="text"
                    value={channel.url}
                    onChange={(e) =>
                      updateContactChannel(channel.id, {
                        value: channel.value,
                        url: e.target.value,
                      })
                    }
                    placeholder={channel.placeholderHint}
                    className="w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3 py-2 text-xs text-[#F5F7EF]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyConfig}
              className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-[#DCECB8]"
            >
              {copiedSnapshot ? (
                <Check className="h-4 w-4 text-[#B5D45D]" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>{copiedSnapshot ? 'Snapshot Disalin' : 'Salin Snapshot Konfigurasi'}</span>
            </button>

            {hasLocalOverrides && (
              <button
                type="button"
                onClick={resetAllOverrides}
                className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-[#A1AA9B] hover:border-red-500/60 hover:text-red-400"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Perubahan Lokal</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex min-h-[40px] items-center rounded-lg bg-[#B5D45D] px-5 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8]"
          >
            Selesai & Lihat Website
          </button>
        </div>
      </main>
    </div>
  );
}
