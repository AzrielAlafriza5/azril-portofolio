import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ImagePlus,
  Info,
  RotateCcw,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';
import { GalleryImage, ImageFitMode, MediaKind } from '../types/portfolio';

export type MediaManagerTab = 'projects' | 'creative' | 'achievements' | 'profile' | 'contact';

interface MediaManagerModalProps {
  isOpen: boolean;
  initialTab: MediaManagerTab;
  initialItemId?: string;
  onClose: () => void;
}

export function MediaManagerModal({
  isOpen,
  initialTab,
  initialItemId,
  onClose,
}: MediaManagerModalProps) {
  const {
    profile,
    projects,
    achievements,
    creativeWorks,
    contactChannels,
    hasLocalOverrides,
    updateProfileMedia,
    updateProjectMedia,
    updateAchievementImages,
    updateCreativeWorkMedia,
    updateContactChannel,
    resetAllOverrides,
    exportConfigSnapshot,
  } = usePortfolioMedia();

  const [activeTab, setActiveTab] = useState<MediaManagerTab>(initialTab);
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

  // Draft preview state before appending image
  const [draftSrc, setDraftSrc] = useState('');
  const [draftCaption, setDraftCaption] = useState('');
  const [draftKind, setDraftKind] = useState<MediaKind>('screenshot');
  const [draftFit, setDraftFit] = useState<ImageFitMode>('contain');
  const [copiedSnapshot, setCopiedSnapshot] = useState(false);

  if (!isOpen) return null;

  const currentProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];
  const currentCreative =
    creativeWorks.find((c) => c.id === selectedCreativeId) ?? creativeWorks[0];
  const currentAchievement =
    achievements.find((a) => a.id === selectedAchievementId) ?? achievements[0];

  const handleFilePreview = (file: File | undefined, onLoaded: (dataUrl: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetDraft = () => {
    setDraftSrc('');
    setDraftCaption('');
  };

  const handleAddProjectImage = () => {
    if (!currentProject || !draftSrc.trim()) return;
    const newImg: GalleryImage = {
      id: `img-${Date.now()}`,
      src: draftSrc.trim(),
      caption: draftCaption.trim() || currentProject.title,
      kind: draftKind,
      fitMode: draftFit,
    };
    updateProjectMedia(currentProject.id, {
      gallery: [...currentProject.gallery, newImg],
      coverImage: currentProject.coverImage || newImg.src,
    });
    resetDraft();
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
      fitMode: draftFit,
    };
    updateCreativeWorkMedia(currentCreative.id, {
      images: [...currentCreative.images, newImg],
      coverImage: currentCreative.coverImage || newImg.src,
    });
    resetDraft();
  };

  const handleAddAchievementImage = () => {
    if (!currentAchievement || !draftSrc.trim()) return;
    const newImg: GalleryImage = {
      id: `ach-${Date.now()}`,
      src: draftSrc.trim(),
      caption: draftCaption.trim() || currentAchievement.title,
      kind: 'certificate',
      fitMode: 'contain',
    };
    updateAchievementImages(currentAchievement.id, [...currentAchievement.images, newImg]);
    resetDraft();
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengelola Galeri, Dokumen, dan Konfigurasi Media"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101510]/88 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#343D30] bg-[#171A17] p-6 sm:p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#343D30] pb-5">
          <div>
            <p className="font-mono text-xs text-[#B5D45D]">Studio Media & Konfigurasi</p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#F5F7EF] sm:text-2xl">
              Pengelola Galeri, URL Dokumen & Profil
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengelola galeri"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#343D30] bg-[#101510] text-[#F5F7EF] hover:border-[#B5D45D]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Honest Storage Explanation Banner */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#343D30] bg-[#101510] p-4 text-xs leading-relaxed text-[#A1AA9B]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B5D45D]" />
          <div>
            <p className="font-medium text-[#DCECB8]">
              Catatan Penyimpanan Lokal Browser & Deployment Vercel
            </p>
            <p className="mt-1">
              Unggahan file gambar melalui browser disimpan secara lokal pada{' '}
              <code className="font-mono text-[#F5F7EF]">localStorage</code> peramban perangkat ini
              saja (tidak tersimpan permanen ke server). Untuk publikasi permanen di Vercel,
              letakkan file gambar asli Anda di folder{' '}
              <code className="font-mono text-[#F5F7EF]">public/images/</code> dan masukkan path
              statisnya pada <code className="font-mono text-[#F5F7EF]">src/data/</code>.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#343D30] bg-[#101510] p-1.5">
          {[
            { id: 'projects', label: 'Proyek Teknologi' },
            { id: 'creative', label: 'Karya Kreatif' },
            { id: 'achievements', label: 'Sertifikat Prestasi' },
            { id: 'profile', label: 'Foto Profil & CV' },
            { id: 'contact', label: 'Kontak & Sosial' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id as MediaManagerTab);
                resetDraft();
              }}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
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
        {activeTab === 'projects' && currentProject && (
          <div className="mt-6 space-y-6">
            <div>
              <label className="block font-mono text-xs text-[#A1AA9B]">
                Pilih Proyek yang Dikelola
              </label>
              <select
                value={currentProject.id}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value);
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

            {/* Document URL Input */}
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

            {/* Existing Gallery List with Reorder, Cover Toggle & Delete */}
            <div>
              <p className="font-mono text-xs text-[#A1AA9B]">
                Daftar Gambar Proyek ({currentProject.gallery.length}) — Folder Vercel:{' '}
                <code className="text-[#DCECB8]">public/images/projects/{currentProject.slug}/</code>
              </p>

              <div className="mt-3 space-y-2.5">
                {currentProject.gallery.map((img, idx) => {
                  const isCover = img.src === currentProject.coverImage;
                  return (
                    <div
                      key={img.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#343D30] bg-[#101510] p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={img.src}
                          alt={img.caption}
                          className="h-14 w-20 shrink-0 rounded-lg border border-[#343D30] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#F5F7EF]">
                            {img.caption}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-[#A1AA9B]">
                            {img.kind} · fit: {img.fitMode}
                            {isCover ? ' · Cover Utama' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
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
                  );
                })}
              </div>
            </div>

            {/* Add New Image With Preview */}
            <div className="rounded-xl border border-[#343D30] bg-[#101510] p-5">
              <h3 className="font-display text-sm font-semibold text-[#F5F7EF]">
                Tambah Gambar Baru + Pratinjau
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-xs text-[#A1AA9B]">
                    Unggah File Gambar (Pratinjau Lokal)
                  </label>
                  <label className="mt-2 flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D]">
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
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#A1AA9B]">
                    Atau Path Statis / URL Gambar
                  </label>
                  <input
                    type="text"
                    value={draftSrc}
                    onChange={(e) => setDraftSrc(e.target.value)}
                    placeholder={`/images/projects/${currentProject.slug}/screenshot-01.png`}
                    className="mt-2 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3.5 py-2.5 text-xs text-[#F5F7EF]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#A1AA9B]">
                    Keterangan / Caption Gambar
                  </label>
                  <input
                    type="text"
                    value={draftCaption}
                    onChange={(e) => setDraftCaption(e.target.value)}
                    placeholder="Contoh: Tampilan Dashboard Admin"
                    className="mt-2 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-3.5 py-2.5 text-xs text-[#F5F7EF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-xs text-[#A1AA9B]">Jenis Media</label>
                    <select
                      value={draftKind}
                      onChange={(e) => {
                        const k = e.target.value as MediaKind;
                        setDraftKind(k);
                        setDraftFit(
                          k === 'screenshot' || k === 'mockup' || k === 'diagram'
                            ? 'contain'
                            : 'cover'
                        );
                      }}
                      className="mt-2 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-2.5 py-2.5 text-xs text-[#F5F7EF]"
                    >
                      <option value="screenshot">Screenshot UI</option>
                      <option value="mockup">Mockup Desain</option>
                      <option value="diagram">Diagram Teknis</option>
                      <option value="hardware">Foto Hardware</option>
                      <option value="documentation">Foto Dokumentasi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-[#A1AA9B]">Object Fit</label>
                    <select
                      value={draftFit}
                      onChange={(e) => setDraftFit(e.target.value as ImageFitMode)}
                      className="mt-2 w-full rounded-lg border border-[#343D30] bg-[#171A17] px-2.5 py-2.5 text-xs text-[#F5F7EF]"
                    >
                      <option value="contain">Contain (Utuh)</option>
                      <option value="cover">Cover (Penuh)</option>
                    </select>
                  </div>
                </div>
              </div>

              {draftSrc && (
                <div className="mt-4 rounded-xl border border-[#343D30] bg-[#171A17] p-3">
                  <p className="font-mono text-[11px] text-[#B5D45D]">Pratinjau Sebelum Ditambahkan</p>
                  <div className="mt-2 flex h-44 items-center justify-center overflow-hidden rounded-lg bg-[#101510]">
                    <img
                      src={draftSrc}
                      alt="Pratinjau gambar baru"
                      className={`h-full w-full ${
                        draftFit === 'contain' ? 'object-contain p-2' : 'object-cover'
                      }`}
                    />
                  </div>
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

        {/* TAB 2: CREATIVE WORKS */}
        {activeTab === 'creative' && currentCreative && (
          <div className="mt-6 space-y-6">
            <div>
              <label className="block font-mono text-xs text-[#A1AA9B]">
                Pilih Item Karya Kreatif
              </label>
              <select
                value={currentCreative.id}
                onChange={(e) => {
                  setSelectedCreativeId(e.target.value);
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
              <div className="space-y-2">
                {currentCreative.images.map((img) => {
                  const isCover = img.src === currentCreative.coverImage;
                  return (
                    <div
                      key={img.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#343D30] bg-[#101510] p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={img.src}
                          alt={img.caption}
                          className="h-12 w-16 shrink-0 rounded-lg object-cover"
                        />
                        <p className="truncate text-xs text-[#F5F7EF]">{img.caption}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateCreativeWorkMedia(currentCreative.id, { coverImage: img.src })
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
                            const next = currentCreative.images.filter((i) => i.id !== img.id);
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
                  );
                })}
              </div>
            )}

            <div className="rounded-xl border border-[#343D30] bg-[#101510] p-5">
              <h3 className="font-display text-sm font-semibold text-[#F5F7EF]">
                Tambahkan Gambar Karya Asli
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
                      handleFilePreview(e.target.files?.[0], (url) => setDraftSrc(url))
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
                <input
                  type="text"
                  value={draftCaption}
                  onChange={(e) => setDraftCaption(e.target.value)}
                  placeholder="Judul / keterangan gambar"
                  className="rounded-lg border border-[#343D30] bg-[#171A17] px-3.5 py-2.5 text-xs text-[#F5F7EF] sm:col-span-2"
                />
              </div>

              {draftSrc && (
                <div className="mt-3 flex h-40 items-center justify-center overflow-hidden rounded-lg bg-[#171A17]">
                  <img src={draftSrc} alt="Pratinjau" className="h-full w-full object-contain p-2" />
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

        {/* TAB 3: ACHIEVEMENTS */}
        {activeTab === 'achievements' && currentAchievement && (
          <div className="mt-6 space-y-6">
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
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {currentAchievement.images.map((img) => (
                  <div
                    key={img.id}
                    className="relative overflow-hidden rounded-xl border border-[#343D30] bg-[#101510] p-2"
                  >
                    <img
                      src={img.src}
                      alt={img.caption}
                      className="aspect-[4/3] w-full rounded object-contain"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateAchievementImages(
                          currentAchievement.id,
                          currentAchievement.images.filter((i) => i.id !== img.id)
                        )
                      }
                      aria-label="Hapus foto sertifikat"
                      className="mt-2 flex w-full items-center justify-center gap-1 rounded border border-[#343D30] py-1 text-xs text-[#A1AA9B] hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-xl border border-[#343D30] bg-[#101510] p-5">
              <h3 className="font-display text-sm font-semibold text-[#F5F7EF]">
                Tambah Foto Sertifikat / Dokumentasi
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
                      handleFilePreview(e.target.files?.[0], (url) => setDraftSrc(url))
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
                <div className="mt-3 flex h-40 items-center justify-center overflow-hidden rounded-lg bg-[#171A17]">
                  <img src={draftSrc} alt="Pratinjau" className="h-full w-full object-contain p-2" />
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
          <div className="mt-6 space-y-6">
            <div className="rounded-xl border border-[#343D30] bg-[#101510] p-5">
              <h3 className="font-display text-sm font-semibold text-[#F5F7EF]">
                Foto Profil (Tentang Saya)
              </h3>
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
            </div>

            <div className="rounded-xl border border-[#343D30] bg-[#101510] p-5">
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
          <div className="mt-6 space-y-4">
            {contactChannels.map((channel) => (
              <div
                key={channel.id}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[#343D30] bg-[#101510] p-4 sm:grid-cols-12 sm:items-center"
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
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#343D30] pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyConfig}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#343D30] bg-[#101510] px-4 py-2 text-xs font-medium text-[#DCECB8] hover:border-[#B5D45D]"
            >
              {copiedSnapshot ? <Check className="h-4 w-4 text-[#B5D45D]" /> : <Copy className="h-4 w-4" />}
              <span>{copiedSnapshot ? 'Snapshot Disalin' : 'Salin Snapshot Konfigurasi'}</span>
            </button>

            {hasLocalOverrides && (
              <button
                type="button"
                onClick={resetAllOverrides}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#343D30] bg-[#101510] px-4 py-2 text-xs font-medium text-[#A1AA9B] hover:border-red-500/60 hover:text-red-400"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Perubahan Lokal</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center rounded-lg bg-[#B5D45D] px-5 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8]"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
