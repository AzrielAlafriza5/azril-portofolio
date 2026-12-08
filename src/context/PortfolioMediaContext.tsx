import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import {
  AchievementItem,
  ContactChannel,
  CreativeWorkItem,
  GalleryImage,
  ImageTransform,
  ProjectItem,
} from '../types/portfolio';
import { profileConfig as defaultProfile } from '../data/profile';
import { projectsData as defaultProjects } from '../data/projects';
import { achievementsData as defaultAchievements } from '../data/achievements';
import { creativeWorksData as defaultCreativeWorks } from '../data/creativeWorks';
import { contactChannelsData as defaultContactChannels } from '../data/contact';
import {
  ADMIN_EMAIL,
  MEDIA_BUCKET,
  formatSupabaseAuthError,
  isRunningInIframe,
  isSupabaseConfigured,
  supabase,
} from '../supabase';
import { compressDataUrl } from '../utils/mediaCompression';

const STORAGE_KEY = 'azril_portfolio_media_v1';
const MEDIA_CACHE_KEY = 'azril_portfolio_media_cache_v1';
const MEDIA_REF_PREFIX = 'media://';

interface PersistedOverrides {
  profileImage?: string;
  profileTransform?: ImageTransform;
  cvUrl?: string;
  projects?: Record<
    string,
    Partial<ProjectItem> & {
      coverImage?: string;
      gallery?: GalleryImage[];
      documentUrl?: string;
    }
  >;
  customProjects?: ProjectItem[];
  deletedProjectIds?: string[];
  achievements?: Record<
    string,
    {
      images: GalleryImage[];
    }
  >;
  creativeWorks?: Record<
    string,
    Partial<CreativeWorkItem> & {
      coverImage?: string;
      images?: GalleryImage[];
      workUrl?: string;
    }
  >;
  customCreativeWorks?: CreativeWorkItem[];
  deletedCreativeIds?: string[];
  contactChannels?: Record<
    string,
    {
      value: string;
      url: string;
    }
  >;
}

interface CloudProfileDoc {
  profileImage: string;
  profileTransform?: ImageTransform;
  cvUrl: string;
}

interface CloudProjectDoc extends ProjectItem {
  sortOrder: number;
  isPublished: boolean;
  isDeleted: boolean;
  ownerUid: string;
}

interface CloudCreativeDoc extends CreativeWorkItem {
  sortOrder: number;
  isPublished: boolean;
  isDeleted: boolean;
  ownerUid: string;
}

interface CloudAchievementDoc {
  id: string;
  images: GalleryImage[];
  isPublished: boolean;
  ownerUid: string;
}

interface ProjectRow {
  id: string;
  number: string;
  slug: string;
  title: string;
  category: string;
  year: string | null;
  short_description: string;
  problem_statement: string;
  solution: string;
  contribution: string;
  features: string[] | null;
  technologies: string[] | null;
  cover_image: string;
  cover_fit_mode: 'cover' | 'contain' | null;
  gallery: GalleryImage[] | null;
  document_url: string;
  document_label: string;
  sort_order: number;
  is_published: boolean;
  is_deleted: boolean;
  owner_uid: string | null;
}

interface CreativeRow {
  id: string;
  title: string;
  category: CreativeWorkItem['category'];
  year: string | null;
  description: string;
  aspect_class: CreativeWorkItem['aspectClass'];
  cover_image: string;
  images: GalleryImage[] | null;
  work_url: string;
  sort_order: number;
  is_published: boolean;
  is_deleted: boolean;
  owner_uid: string | null;
}

interface AchievementRow {
  id: string;
  images: GalleryImage[] | null;
  is_published: boolean;
  owner_uid: string | null;
}

export type NewProjectInput = Omit<ProjectItem, 'id' | 'number' | 'slug'>;
export type NewCreativeWorkInput = Omit<CreativeWorkItem, 'id'>;
export type CloudSyncState = 'idle' | 'saving' | 'synced' | 'error';

interface PortfolioMediaContextValue {
  profile: typeof defaultProfile;
  projects: ProjectItem[];
  achievements: AchievementItem[];
  creativeWorks: CreativeWorkItem[];
  contactChannels: ContactChannel[];
  hasLocalOverrides: boolean;
  supabaseConfigured: boolean;
  authReady: boolean;
  user: User | null;
  isAdminSignedIn: boolean;
  cloudReady: boolean;
  cloudSyncState: CloudSyncState;
  cloudError: string;
  signInAdminWithEmailPassword: (email: string, password: string) => Promise<void>;
  signInAdminWithGoogle: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  syncLocalToCloud: () => Promise<void>;
  updateProfileMedia: (patch: {
    profileImage?: string;
    profileTransform?: ImageTransform;
    cvUrl?: string;
  }) => void;
  addProject: (input: NewProjectInput) => string;
  updateProject: (projectId: string, patch: Partial<ProjectItem>) => void;
  updateProjectMedia: (
    projectId: string,
    patch: { coverImage?: string; gallery?: GalleryImage[]; documentUrl?: string }
  ) => void;
  deleteProject: (projectId: string) => void;
  updateAchievementImages: (achievementId: string, images: GalleryImage[]) => void;
  addCreativeWork: (input: NewCreativeWorkInput) => string;
  updateCreativeWork: (workId: string, patch: Partial<CreativeWorkItem>) => void;
  updateCreativeWorkMedia: (
    workId: string,
    patch: { coverImage?: string; images?: GalleryImage[]; workUrl?: string }
  ) => void;
  deleteCreativeWork: (workId: string) => void;
  updateContactChannel: (channelId: string, patch: { value: string; url: string }) => void;
  resetAllOverrides: () => void;
  exportConfigSnapshot: () => string;
}

const PortfolioMediaContext = createContext<PortfolioMediaContextValue | null>(null);

function loadOverrides(): PersistedOverrides {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PersistedOverrides;
  } catch {
    return {};
  }
}

function loadMediaCache(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(MEDIA_CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, string>;
  } catch {
    return {};
  }
}

function slugify(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (cleaned || `project-${Date.now()}`).slice(0, 120);
}

function sanitizeId(value: string): string {
  const cleaned = value.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `item-${Date.now()}`;
}

function cleanTransform(t?: ImageTransform): ImageTransform | undefined {
  if (!t) return undefined;
  const result: ImageTransform = {};
  if (t.fitMode === 'cover' || t.fitMode === 'contain') result.fitMode = t.fitMode;
  if (typeof t.posX === 'number' && Number.isFinite(t.posX)) result.posX = t.posX;
  if (typeof t.posY === 'number' && Number.isFinite(t.posY)) result.posY = t.posY;
  if (typeof t.scale === 'number' && Number.isFinite(t.scale)) result.scale = t.scale;
  if (typeof t.rotation === 'number' && Number.isFinite(t.rotation)) result.rotation = t.rotation;
  return Object.keys(result).length > 0 ? result : undefined;
}

function cleanGalleryImage(img: GalleryImage): GalleryImage {
  const cleaned: GalleryImage = {
    id: sanitizeId(img.id || `img-${Date.now()}`),
    src: (img.src || '').slice(0, 2048),
    caption: (img.caption || '').slice(0, 300),
    kind: img.kind || 'screenshot',
    fitMode: img.fitMode === 'contain' ? 'contain' : 'cover',
  };
  if (typeof img.posX === 'number' && Number.isFinite(img.posX)) cleaned.posX = img.posX;
  if (typeof img.posY === 'number' && Number.isFinite(img.posY)) cleaned.posY = img.posY;
  if (typeof img.scale === 'number' && Number.isFinite(img.scale)) cleaned.scale = img.scale;
  if (typeof img.rotation === 'number' && Number.isFinite(img.rotation)) {
    cleaned.rotation = img.rotation;
  }
  return cleaned;
}

function dataUrlToBlob(dataUrl: string, fallbackMime = 'image/webp'): { blob: Blob; mimeType: string } {
  const commaIdx = dataUrl.indexOf(',');
  const header = commaIdx >= 0 ? dataUrl.slice(0, commaIdx) : '';
  const body = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const mimeMatch = /^data:([^;]+);/i.exec(header);
  const mimeType = mimeMatch?.[1] || fallbackMime;
  const byteString = atob(body);
  const bytes = new Uint8Array(byteString.length);
  for (let i = 0; i < byteString.length; i++) {
    bytes[i] = byteString.charCodeAt(i);
  }
  return { blob: new Blob([bytes], { type: mimeType }), mimeType };
}

function rowToCloudProject(row: ProjectRow): CloudProjectDoc {
  return {
    id: row.id,
    number: row.number || '01',
    slug: row.slug,
    title: row.title,
    category: row.category,
    year: row.year ?? undefined,
    shortDescription: row.short_description ?? '',
    problemStatement: row.problem_statement ?? '',
    solution: row.solution ?? '',
    contribution: row.contribution ?? '',
    features: Array.isArray(row.features) ? row.features : [],
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    coverImage: row.cover_image ?? '',
    coverFitMode: row.cover_fit_mode || 'cover',
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    documentUrl: row.document_url ?? '',
    documentLabel: row.document_label ?? 'Lihat Dokumen Asli',
    sortOrder: row.sort_order ?? 0,
    isPublished: row.is_published ?? true,
    isDeleted: row.is_deleted ?? false,
    ownerUid: row.owner_uid ?? '',
  };
}

function rowToCloudCreative(row: CreativeRow): CloudCreativeDoc {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    year: row.year ?? undefined,
    description: row.description ?? '',
    aspectClass: row.aspect_class || 'tall',
    coverImage: row.cover_image ?? '',
    images: Array.isArray(row.images) ? row.images : [],
    workUrl: row.work_url ?? '',
    sortOrder: row.sort_order ?? 0,
    isPublished: row.is_published ?? true,
    isDeleted: row.is_deleted ?? false,
    ownerUid: row.owner_uid ?? '',
  };
}

export function PortfolioMediaProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<PersistedOverrides>(() => {
    if (typeof window === 'undefined') return {};
    return loadOverrides();
  });

  const [mediaMap, setMediaMap] = useState<Record<string, string>>(() => {
    if (typeof window === 'undefined') return {};
    return loadMediaCache();
  });

  // Cloud states loaded from Supabase for all visitors
  const [cloudProfile, setCloudProfile] = useState<CloudProfileDoc | null>(null);
  const [cloudContacts, setCloudContacts] = useState<
    Record<string, { value: string; url: string }> | null
  >(null);
  const [cloudProjects, setCloudProjects] = useState<Record<string, CloudProjectDoc>>({});
  const [cloudCreatives, setCloudCreatives] = useState<Record<string, CloudCreativeDoc>>({});
  const [cloudAchievements, setCloudAchievements] = useState<Record<string, CloudAchievementDoc>>({});
  const [cloudReady, setCloudReady] = useState(!isSupabaseConfigured);

  // Supabase Auth & Sync status
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [cloudSyncState, setCloudSyncState] = useState<CloudSyncState>('idle');
  const [cloudError, setCloudError] = useState('');

  const fetchingMediaIdsRef = useRef<Set<string>>(new Set());
  const dataUrlRefMapRef = useRef<Map<string, string>>(new Map());

  const isAdminSignedIn = Boolean(
    user && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  // Persist local draft overrides
  useEffect(() => {
    try {
      if (Object.keys(overrides).length === 0) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
      }
    } catch {
      // Ignore quota errors on localStorage
    }
  }, [overrides]);

  // Persist resolved media cache locally for fast repeat views
  useEffect(() => {
    try {
      const entries = Object.entries(mediaMap);
      if (entries.length > 0) {
        window.localStorage.setItem(MEDIA_CACHE_KEY, JSON.stringify(mediaMap));
      }
    } catch {
      // Ignore localStorage cache quota overflow
    }
  }, [mediaMap]);

  // Supabase Auth listener
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    let active = true;
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setCloudError(formatSupabaseAuthError(error).message);
        }
        setUser(data.session?.user ?? null);
        setAuthReady(true);
      })
      .catch(() => {
        if (active) setAuthReady(true);
      });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
      if (session?.user) {
        setCloudError('');
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Load all public portfolio data from Supabase
  const refreshCloudData = useCallback(async () => {
    if (!supabase) {
      setCloudReady(true);
      return;
    }

    try {
      const [configRes, projRes, creativeRes, achRes] = await Promise.all([
        supabase.from('site_config').select('key, payload'),
        supabase.from('projects').select('*').eq('is_published', true).limit(100),
        supabase.from('creative_works').select('*').eq('is_published', true).limit(100),
        supabase.from('achievements').select('*').eq('is_published', true).limit(100),
      ]);

      if (!configRes.error && Array.isArray(configRes.data)) {
        for (const row of configRes.data) {
          if (row.key === 'profile' && row.payload) {
            const p = row.payload as Partial<CloudProfileDoc>;
            setCloudProfile({
              profileImage: p.profileImage ?? '',
              profileTransform: p.profileTransform,
              cvUrl: p.cvUrl ?? '',
            });
          } else if (row.key === 'contact' && row.payload) {
            const payload = row.payload as {
              channels?: { id: string; value: string; url: string }[];
            };
            if (Array.isArray(payload.channels)) {
              const nextMap: Record<string, { value: string; url: string }> = {};
              for (const ch of payload.channels) {
                if (ch && ch.id) {
                  nextMap[ch.id] = {
                    value: String(ch.value ?? ''),
                    url: String(ch.url ?? ''),
                  };
                }
              }
              setCloudContacts(nextMap);
            }
          }
        }
      }

      if (!projRes.error && Array.isArray(projRes.data)) {
        const next: Record<string, CloudProjectDoc> = {};
        for (const row of projRes.data as ProjectRow[]) {
          next[row.id] = rowToCloudProject(row);
        }
        setCloudProjects(next);
      }

      if (!creativeRes.error && Array.isArray(creativeRes.data)) {
        const next: Record<string, CloudCreativeDoc> = {};
        for (const row of creativeRes.data as CreativeRow[]) {
          next[row.id] = rowToCloudCreative(row);
        }
        setCloudCreatives(next);
      }

      if (!achRes.error && Array.isArray(achRes.data)) {
        const next: Record<string, CloudAchievementDoc> = {};
        for (const row of achRes.data as AchievementRow[]) {
          next[row.id] = {
            id: row.id,
            images: Array.isArray(row.images) ? row.images : [],
            isPublished: row.is_published ?? true,
            ownerUid: row.owner_uid ?? '',
          };
        }
        setCloudAchievements(next);
      }
    } catch {
      // Keep defaults / cached data on transient network errors
    } finally {
      setCloudReady(true);
    }
  }, []);

  useEffect(() => {
    void refreshCloudData();
    const client = supabase;
    if (!client) return;

    const channel = client
      .channel('portfolio-public-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_config' }, () => {
        void refreshCloudData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        void refreshCloudData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'creative_works' }, () => {
        void refreshCloudData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'achievements' }, () => {
        void refreshCloudData();
      })
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  }, [refreshCloudData]);

  // Resolve any `media://<id>` fallback URLs stored in `portfolio_media`
  const ensureMediaResolved = useCallback(
    (src: string | undefined) => {
      const client = supabase;
      if (!client || !src || !src.startsWith(MEDIA_REF_PREFIX)) return;
      const mediaId = src.slice(MEDIA_REF_PREFIX.length);
      if (!mediaId || mediaMap[mediaId] || fetchingMediaIdsRef.current.has(mediaId)) return;

      fetchingMediaIdsRef.current.add(mediaId);
      void (async () => {
        try {
          const { data } = await client
            .from('portfolio_media')
            .select('data_url')
            .eq('id', mediaId)
            .maybeSingle();
          if (data?.data_url) {
            dataUrlRefMapRef.current.set(data.data_url, src);
            setMediaMap((prev) => ({ ...prev, [mediaId]: data.data_url }));
          }
        } finally {
          fetchingMediaIdsRef.current.delete(mediaId);
        }
      })();
    },
    [mediaMap]
  );

  // Trigger resolution for all referenced media:// strings
  useEffect(() => {
    if (cloudProfile?.profileImage) ensureMediaResolved(cloudProfile.profileImage);
    Object.values(cloudProjects).forEach((p) => {
      ensureMediaResolved(p.coverImage);
      p.gallery?.forEach((g) => ensureMediaResolved(g.src));
    });
    Object.values(cloudCreatives).forEach((w) => {
      ensureMediaResolved(w.coverImage);
      w.images?.forEach((g) => ensureMediaResolved(g.src));
    });
    Object.values(cloudAchievements).forEach((a) => {
      a.images?.forEach((g) => ensureMediaResolved(g.src));
    });
  }, [cloudProfile, cloudProjects, cloudCreatives, cloudAchievements, ensureMediaResolved]);

  const resolveMediaSrc = useCallback(
    (src: string): string => {
      if (!src) return '';
      if (!src.startsWith(MEDIA_REF_PREFIX)) return src;
      const mediaId = src.slice(MEDIA_REF_PREFIX.length);
      return mediaMap[mediaId] ?? '';
    },
    [mediaMap]
  );

  // Upload local data URL image to Supabase Storage bucket (`portfolio-media`)
  // with fallback to `portfolio_media` table if the bucket hasn't been created yet.
  const prepareImageRefForCloud = useCallback(
    async (src: string, uid: string): Promise<string> => {
      if (!src) return '';
      if (src.startsWith(MEDIA_REF_PREFIX)) return src;
      if (!src.startsWith('data:image/')) {
        return src.slice(0, 2048);
      }

      const existingRef = dataUrlRefMapRef.current.get(src);
      if (existingRef) return existingRef;

      if (!supabase) {
        throw new Error('Supabase belum dikonfigurasi.');
      }

      const compressed = await compressDataUrl(src);
      const mediaId = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const { blob, mimeType } = dataUrlToBlob(compressed.dataUrl, compressed.mimeType);
      const ext = mimeType.includes('webp') ? 'webp' : mimeType.includes('png') ? 'png' : 'jpg';
      const storagePath = `uploads/${uid}/${mediaId}.${ext}`;

      const uploadRes = await supabase.storage
        .from(MEDIA_BUCKET)
        .upload(storagePath, blob, {
          contentType: mimeType,
          cacheControl: '31536000',
          upsert: true,
        });

      if (!uploadRes.error) {
        const { data: pubData } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);
        if (pubData?.publicUrl) {
          dataUrlRefMapRef.current.set(src, pubData.publicUrl);
          return pubData.publicUrl;
        }
      }

      // Fallback to portfolio_media table if Storage bucket isn't ready
      if (compressed.dataUrl.length > 445000) {
        throw new Error(
          uploadRes.error?.message ||
            'Ukuran gambar terlalu besar. Pastikan Storage bucket "portfolio-media" sudah dibuat di Supabase.'
        );
      }

      const insertRes = await supabase.from('portfolio_media').upsert({
        id: mediaId,
        data_url: compressed.dataUrl,
        mime_type: compressed.mimeType,
        is_public: true,
        owner_uid: uid,
        updated_at: new Date().toISOString(),
      });

      if (insertRes.error) {
        throw new Error(
          `Gagal menyimpan gambar ke Supabase (${insertRes.error.message}). Pastikan SQL schema & RLS sudah dijalankan.`
        );
      }

      const refUrl = `${MEDIA_REF_PREFIX}${mediaId}`;
      dataUrlRefMapRef.current.set(src, refUrl);
      setMediaMap((prev) => ({ ...prev, [mediaId]: compressed.dataUrl }));
      return refUrl;
    },
    []
  );

  // Merged resolved data exposed to the entire app
  const profile = useMemo(() => {
    const rawProfileImg =
      overrides.profileImage !== undefined
        ? overrides.profileImage
        : cloudProfile?.profileImage !== undefined
          ? cloudProfile.profileImage
          : defaultProfile.profileImage;
    const rawCvUrl =
      overrides.cvUrl !== undefined
        ? overrides.cvUrl
        : cloudProfile?.cvUrl !== undefined
          ? cloudProfile.cvUrl
          : defaultProfile.cvUrl;
    const rawTransform =
      overrides.profileTransform ?? cloudProfile?.profileTransform ?? defaultProfile.profileTransform;

    return {
      ...defaultProfile,
      profileImage: resolveMediaSrc(rawProfileImg),
      profileTransform: rawTransform,
      cvUrl: rawCvUrl,
    };
  }, [overrides.profileImage, overrides.cvUrl, overrides.profileTransform, cloudProfile, resolveMediaSrc]);

  const projects: ProjectItem[] = useMemo(() => {
    const deletedSet = new Set(overrides.deletedProjectIds ?? []);
    Object.values(cloudProjects).forEach((cp) => {
      if (cp.isDeleted) deletedSet.add(cp.id);
    });

    const mapProjectMedia = (p: ProjectItem): ProjectItem => ({
      ...p,
      coverImage: resolveMediaSrc(p.coverImage),
      gallery: (p.gallery ?? []).map((g) => ({
        ...g,
        src: resolveMediaSrc(g.src),
      })),
    });

    const defaultIds = new Set(defaultProjects.map((p) => p.id));

    const mergedDefaults = defaultProjects
      .filter((p) => !deletedSet.has(p.id))
      .map((base) => {
        const cloudPatch = cloudProjects[base.id];
        const localPatch = overrides.projects?.[base.id];
        return mapProjectMedia({
          ...base,
          ...(cloudPatch ?? {}),
          ...(localPatch ?? {}),
          coverImage:
            localPatch?.coverImage ?? cloudPatch?.coverImage ?? base.coverImage,
          gallery: localPatch?.gallery ?? cloudPatch?.gallery ?? base.gallery,
          documentUrl:
            localPatch?.documentUrl ?? cloudPatch?.documentUrl ?? base.documentUrl,
        });
      });

    const cloudCustomMap = new Map<string, ProjectItem>();
    Object.values(cloudProjects)
      .filter((cp) => !defaultIds.has(cp.id) && !cp.isDeleted && !deletedSet.has(cp.id))
      .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999))
      .forEach((cp) => {
        cloudCustomMap.set(cp.id, mapProjectMedia(cp));
      });

    (overrides.customProjects ?? [])
      .filter((lp) => !deletedSet.has(lp.id))
      .forEach((lp) => {
        const prevCloud = cloudCustomMap.get(lp.id);
        cloudCustomMap.set(lp.id, mapProjectMedia({ ...(prevCloud ?? lp), ...lp }));
      });

    return [...mergedDefaults, ...Array.from(cloudCustomMap.values())];
  }, [overrides.projects, overrides.customProjects, overrides.deletedProjectIds, cloudProjects, resolveMediaSrc]);

  const achievements: AchievementItem[] = useMemo(() => {
    return defaultAchievements.map((item) => {
      const cloudImgs = cloudAchievements[item.id]?.images;
      const localImgs = overrides.achievements?.[item.id]?.images;
      const chosen = localImgs ?? cloudImgs ?? item.images;
      return {
        ...item,
        images: chosen.map((g) => ({ ...g, src: resolveMediaSrc(g.src) })),
      };
    });
  }, [overrides.achievements, cloudAchievements, resolveMediaSrc]);

  const creativeWorks: CreativeWorkItem[] = useMemo(() => {
    const deletedSet = new Set(overrides.deletedCreativeIds ?? []);
    Object.values(cloudCreatives).forEach((cw) => {
      if (cw.isDeleted) deletedSet.add(cw.id);
    });

    const mapCreativeMedia = (w: CreativeWorkItem): CreativeWorkItem => ({
      ...w,
      coverImage: resolveMediaSrc(w.coverImage),
      images: (w.images ?? []).map((g) => ({
        ...g,
        src: resolveMediaSrc(g.src),
      })),
    });

    const defaultIds = new Set(defaultCreativeWorks.map((w) => w.id));

    const mergedDefaults = defaultCreativeWorks
      .filter((w) => !deletedSet.has(w.id))
      .map((base) => {
        const cloudPatch = cloudCreatives[base.id];
        const localPatch = overrides.creativeWorks?.[base.id];
        return mapCreativeMedia({
          ...base,
          ...(cloudPatch ?? {}),
          ...(localPatch ?? {}),
          coverImage:
            localPatch?.coverImage ?? cloudPatch?.coverImage ?? base.coverImage,
          images: localPatch?.images ?? cloudPatch?.images ?? base.images,
          workUrl: localPatch?.workUrl ?? cloudPatch?.workUrl ?? base.workUrl,
        });
      });

    const cloudCustomMap = new Map<string, CreativeWorkItem>();
    Object.values(cloudCreatives)
      .filter((cw) => !defaultIds.has(cw.id) && !cw.isDeleted && !deletedSet.has(cw.id))
      .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999))
      .forEach((cw) => {
        cloudCustomMap.set(cw.id, mapCreativeMedia(cw));
      });

    (overrides.customCreativeWorks ?? [])
      .filter((lw) => !deletedSet.has(lw.id))
      .forEach((lw) => {
        const prevCloud = cloudCustomMap.get(lw.id);
        cloudCustomMap.set(lw.id, mapCreativeMedia({ ...(prevCloud ?? lw), ...lw }));
      });

    return [...mergedDefaults, ...Array.from(cloudCustomMap.values())];
  }, [overrides.creativeWorks, overrides.customCreativeWorks, overrides.deletedCreativeIds, cloudCreatives, resolveMediaSrc]);

  const contactChannels: ContactChannel[] = useMemo(() => {
    return defaultContactChannels.map((channel) => {
      const localPatch = overrides.contactChannels?.[channel.id];
      const cloudPatch = cloudContacts?.[channel.id];
      const chosen = localPatch ?? cloudPatch;
      if (!chosen) return channel;
      return {
        ...channel,
        value: chosen.value,
        url: chosen.url,
      };
    });
  }, [overrides.contactChannels, cloudContacts]);

  // Supabase Write Helpers (only active when signed in as Admin)
  const runCloudTask = useCallback(async (task: () => Promise<void>) => {
    setCloudSyncState('saving');
    setCloudError('');
    try {
      await task();
      setCloudSyncState('synced');
    } catch (err) {
      setCloudSyncState('error');
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan ke Supabase.';
      setCloudError(msg);
      throw err;
    }
  }, []);

  const persistProfileToCloud = useCallback(
    async (nextProfile: { profileImage: string; profileTransform?: ImageTransform; cvUrl: string }) => {
      const client = supabase;
      if (!client || !isAdminSignedIn || !user) return;
      await runCloudTask(async () => {
        const safeImgRef = await prepareImageRefForCloud(nextProfile.profileImage, user.id);
        const cleanedT = cleanTransform(nextProfile.profileTransform);
        const payload: CloudProfileDoc = {
          profileImage: safeImgRef.slice(0, 2048),
          ...(cleanedT ? { profileTransform: cleanedT } : {}),
          cvUrl: (nextProfile.cvUrl || '').slice(0, 1024),
        };

        const { error } = await client.from('site_config').upsert({
          key: 'profile',
          payload,
          updated_by: user.id,
          updated_at: new Date().toISOString(),
        });
        if (error) {
          throw new Error(`Gagal menyimpan profil ke Supabase (${error.message}).`);
        }
        setCloudProfile(payload);
      });
    },
    [isAdminSignedIn, user, runCloudTask, prepareImageRefForCloud]
  );

  const persistProjectToCloud = useCallback(
    async (item: ProjectItem, sortOrder: number, isDeleted = false) => {
      const client = supabase;
      if (!client || !isAdminSignedIn || !user) return;
      await runCloudTask(async () => {
        const pid = sanitizeId(item.id);
        const safeCover = await prepareImageRefForCloud(item.coverImage, user.id);
        const rawGallery = (item.gallery ?? []).slice(0, 20);
        const safeGallery: GalleryImage[] = [];
        for (const g of rawGallery) {
          const safeSrc = await prepareImageRefForCloud(g.src, user.id);
          safeGallery.push(cleanGalleryImage({ ...g, src: safeSrc }));
        }

        const row: ProjectRow = {
          id: pid,
          number: (item.number || '01').slice(0, 16),
          slug: slugify(item.slug || item.title),
          title: (item.title.trim() || 'Proyek Portofolio').slice(0, 180),
          category: (item.category.trim() || 'Web Development').slice(0, 120),
          year: item.year?.trim() ? item.year.trim().slice(0, 32) : null,
          short_description: (item.shortDescription || '').slice(0, 600),
          problem_statement: (item.problemStatement || '').slice(0, 2000),
          solution: (item.solution || '').slice(0, 2000),
          contribution: (item.contribution || '').slice(0, 2000),
          features: (item.features ?? []).slice(0, 20).map((f) => String(f).slice(0, 300)),
          technologies: (item.technologies ?? []).slice(0, 20).map((t) => String(t).slice(0, 80)),
          cover_image: safeCover.slice(0, 2048),
          cover_fit_mode:
            item.coverFitMode === 'cover' || item.coverFitMode === 'contain'
              ? item.coverFitMode
              : null,
          gallery: safeGallery,
          document_url: (item.documentUrl || '').slice(0, 1024),
          document_label: (item.documentLabel || 'Lihat Dokumen Asli').slice(0, 120),
          sort_order: sortOrder,
          is_published: true,
          is_deleted: isDeleted,
          owner_uid: user.id,
        };

        const { error } = await client.from('projects').upsert({
          ...row,
          updated_at: new Date().toISOString(),
        });
        if (error) {
          throw new Error(`Gagal menyimpan proyek ke Supabase (${error.message}).`);
        }

        const cloudDoc = rowToCloudProject(row);
        setCloudProjects((prev) => ({ ...prev, [pid]: cloudDoc }));
      });
    },
    [isAdminSignedIn, user, runCloudTask, prepareImageRefForCloud]
  );

  const persistCreativeToCloud = useCallback(
    async (item: CreativeWorkItem, sortOrder: number, isDeleted = false) => {
      const client = supabase;
      if (!client || !isAdminSignedIn || !user) return;
      await runCloudTask(async () => {
        const wid = sanitizeId(item.id);
        const safeCover = await prepareImageRefForCloud(item.coverImage, user.id);
        const rawImgs = (item.images ?? []).slice(0, 20);
        const safeImgs: GalleryImage[] = [];
        for (const g of rawImgs) {
          const safeSrc = await prepareImageRefForCloud(g.src, user.id);
          safeImgs.push(cleanGalleryImage({ ...g, src: safeSrc }));
        }

        const row: CreativeRow = {
          id: wid,
          title: (item.title.trim() || 'Karya Kreatif').slice(0, 180),
          category: item.category,
          year: item.year?.trim() ? item.year.trim().slice(0, 32) : null,
          description: (item.description || '').slice(0, 1500),
          aspect_class: item.aspectClass || 'tall',
          cover_image: safeCover.slice(0, 2048),
          images: safeImgs,
          work_url: (item.workUrl || '').slice(0, 1024),
          sort_order: sortOrder,
          is_published: true,
          is_deleted: isDeleted,
          owner_uid: user.id,
        };

        const { error } = await client.from('creative_works').upsert({
          ...row,
          updated_at: new Date().toISOString(),
        });
        if (error) {
          throw new Error(`Gagal menyimpan karya kreatif ke Supabase (${error.message}).`);
        }

        const cloudDoc = rowToCloudCreative(row);
        setCloudCreatives((prev) => ({ ...prev, [wid]: cloudDoc }));
      });
    },
    [isAdminSignedIn, user, runCloudTask, prepareImageRefForCloud]
  );

  const persistAchievementToCloud = useCallback(
    async (achievementId: string, images: GalleryImage[]) => {
      const client = supabase;
      if (!client || !isAdminSignedIn || !user) return;
      await runCloudTask(async () => {
        const aid = sanitizeId(achievementId);
        const rawImgs = images.slice(0, 20);
        const safeImgs: GalleryImage[] = [];
        for (const g of rawImgs) {
          const safeSrc = await prepareImageRefForCloud(g.src, user.id);
          safeImgs.push(cleanGalleryImage({ ...g, src: safeSrc }));
        }

        const row: AchievementRow = {
          id: aid,
          images: safeImgs,
          is_published: true,
          owner_uid: user.id,
        };

        const { error } = await client.from('achievements').upsert({
          ...row,
          updated_at: new Date().toISOString(),
        });
        if (error) {
          throw new Error(`Gagal menyimpan sertifikat ke Supabase (${error.message}).`);
        }

        setCloudAchievements((prev) => ({
          ...prev,
          [aid]: {
            id: aid,
            images: safeImgs,
            isPublished: true,
            ownerUid: user.id,
          },
        }));
      });
    },
    [isAdminSignedIn, user, runCloudTask, prepareImageRefForCloud]
  );

  const persistContactsToCloud = useCallback(
    async (nextChannels: ContactChannel[]) => {
      const client = supabase;
      if (!client || !isAdminSignedIn || !user) return;
      await runCloudTask(async () => {
        const cleaned = nextChannels.slice(0, 10).map((c) => ({
          id: c.id,
          label: c.label.slice(0, 80),
          value: (c.value || '').slice(0, 200),
          url: (c.url || '').slice(0, 1024),
        }));

        const { error } = await client.from('site_config').upsert({
          key: 'contact',
          payload: { channels: cleaned },
          updated_by: user.id,
          updated_at: new Date().toISOString(),
        });
        if (error) {
          throw new Error(`Gagal menyimpan kontak ke Supabase (${error.message}).`);
        }

        const nextMap: Record<string, { value: string; url: string }> = {};
        for (const ch of cleaned) {
          nextMap[ch.id] = { value: ch.value, url: ch.url };
        }
        setCloudContacts(nextMap);
      });
    },
    [isAdminSignedIn, user, runCloudTask]
  );

  const signInAdminWithEmailPassword = async (email: string, password: string) => {
    setCloudError('');
    if (!supabase) {
      const diag = formatSupabaseAuthError(new Error('not-configured'));
      setCloudError(diag.message);
      throw new Error(diag.message);
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      const diag = formatSupabaseAuthError(error);
      setCloudError(diag.message);
      throw error;
    }
  };

  const signInAdminWithGoogle = async () => {
    setCloudError('');
    if (!supabase) {
      const diag = formatSupabaseAuthError(new Error('not-configured'));
      setCloudError(diag.message);
      throw new Error(diag.message);
    }

    if (isRunningInIframe()) {
      const msg =
        'Login Google OAuth tidak dapat dijalankan di dalam frame pratinjau. Gunakan login Email & Password di bawah atau klik "Buka di Tab Baru".';
      setCloudError(msg);
      throw new Error(msg);
    }

    const redirectUrl = new URL(window.location.href);
    redirectUrl.searchParams.set('editor', '1');

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl.toString(),
      },
    });
    if (error) {
      const diag = formatSupabaseAuthError(error);
      setCloudError(diag.message);
      throw error;
    }
  };

  const signOutAdmin = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const syncLocalToCloud = async () => {
    const client = supabase;
    if (!client || !isAdminSignedIn || !user) return;
    await runCloudTask(async () => {
      if (
        overrides.profileImage !== undefined ||
        overrides.profileTransform !== undefined ||
        overrides.cvUrl !== undefined
      ) {
        const safeImgRef = await prepareImageRefForCloud(profile.profileImage, user.id);
        const cleanedT = cleanTransform(profile.profileTransform);
        const payload: CloudProfileDoc = {
          profileImage: safeImgRef.slice(0, 2048),
          ...(cleanedT ? { profileTransform: cleanedT } : {}),
          cvUrl: (profile.cvUrl || '').slice(0, 1024),
        };
        const { error } = await client.from('site_config').upsert({
          key: 'profile',
          payload,
          updated_by: user.id,
          updated_at: new Date().toISOString(),
        });
        if (error) throw new Error(error.message);
        setCloudProfile(payload);
      }

      if (overrides.contactChannels) {
        await persistContactsToCloud(contactChannels);
      }

      for (let i = 0; i < projects.length; i++) {
        const p = projects[i];
        const isEditedDefault = Boolean(overrides.projects?.[p.id]);
        const isCustom = (overrides.customProjects ?? []).some((cp) => cp.id === p.id);
        if (isEditedDefault || isCustom) {
          await persistProjectToCloud(p, i, false);
        }
      }
      for (const delId of overrides.deletedProjectIds ?? []) {
        const base = defaultProjects.find((p) => p.id === delId);
        if (base) {
          await persistProjectToCloud(base, 999, true);
        }
      }

      for (let i = 0; i < creativeWorks.length; i++) {
        const w = creativeWorks[i];
        const isEditedDefault = Boolean(overrides.creativeWorks?.[w.id]);
        const isCustom = (overrides.customCreativeWorks ?? []).some((cw) => cw.id === w.id);
        if (isEditedDefault || isCustom) {
          await persistCreativeToCloud(w, i, false);
        }
      }
      for (const delId of overrides.deletedCreativeIds ?? []) {
        const base = defaultCreativeWorks.find((w) => w.id === delId);
        if (base) {
          await persistCreativeToCloud(base, 999, true);
        }
      }

      for (const [aid, patch] of Object.entries(overrides.achievements ?? {})) {
        await persistAchievementToCloud(aid, patch.images);
      }

      setOverrides({});
    });
  };

  const updateProfileMedia = (patch: {
    profileImage?: string;
    profileTransform?: ImageTransform;
    cvUrl?: string;
  }) => {
    const nextProfileImage =
      patch.profileImage !== undefined ? patch.profileImage : profile.profileImage;
    const nextTransform =
      patch.profileTransform !== undefined ? patch.profileTransform : profile.profileTransform;
    const nextCvUrl = patch.cvUrl !== undefined ? patch.cvUrl : profile.cvUrl;

    if (!isAdminSignedIn) {
      setOverrides((prev) => ({
        ...prev,
        ...(patch.profileImage !== undefined ? { profileImage: patch.profileImage } : {}),
        ...(patch.profileTransform !== undefined
          ? { profileTransform: patch.profileTransform }
          : {}),
        ...(patch.cvUrl !== undefined ? { cvUrl: patch.cvUrl } : {}),
      }));
      return;
    }

    setOverrides((prev) => {
      const next = { ...prev };
      delete next.profileImage;
      delete next.profileTransform;
      delete next.cvUrl;
      return next;
    });
    void persistProfileToCloud({
      profileImage: nextProfileImage,
      profileTransform: nextTransform,
      cvUrl: nextCvUrl,
    }).catch(() => {});
  };

  const addProject = (input: NewProjectInput): string => {
    const id = sanitizeId(`custom-proj-${Date.now()}`);
    const slug = slugify(input.title);
    const nextNumber = String(projects.length + 1).padStart(2, '0');
    const created: ProjectItem = {
      ...input,
      id,
      number: nextNumber,
      slug,
    };

    if (!isAdminSignedIn) {
      setOverrides((prev) => ({
        ...prev,
        customProjects: [...(prev.customProjects ?? []), created],
      }));
      return id;
    }

    void persistProjectToCloud(created, projects.length, false).catch(() => {});
    return id;
  };

  const updateProject = (projectId: string, patch: Partial<ProjectItem>) => {
    const currentIdx = projects.findIndex((p) => p.id === projectId);
    const existingItem = currentIdx >= 0 ? projects[currentIdx] : undefined;

    if (!isAdminSignedIn) {
      setOverrides((prev) => {
        const customIdx = (prev.customProjects ?? []).findIndex((p) => p.id === projectId);
        if (customIdx >= 0 && prev.customProjects) {
          const nextCustom = [...prev.customProjects];
          nextCustom[customIdx] = { ...nextCustom[customIdx], ...patch };
          return { ...prev, customProjects: nextCustom };
        }

        const base = defaultProjects.find((p) => p.id === projectId);
        if (!base) return prev;
        const existing = prev.projects?.[projectId] ?? {};
        return {
          ...prev,
          projects: {
            ...prev.projects,
            [projectId]: { ...existing, ...patch },
          },
        };
      });
      return;
    }

    if (!existingItem) return;
    const merged: ProjectItem = { ...existingItem, ...patch };
    void persistProjectToCloud(merged, currentIdx, false).catch(() => {});
  };

  const updateProjectMedia = (
    projectId: string,
    patch: { coverImage?: string; gallery?: GalleryImage[]; documentUrl?: string }
  ) => {
    updateProject(projectId, patch);
  };

  const deleteProject = (projectId: string) => {
    if (!isAdminSignedIn) {
      setOverrides((prev) => {
        const isCustom = (prev.customProjects ?? []).some((p) => p.id === projectId);
        if (isCustom) {
          return {
            ...prev,
            customProjects: (prev.customProjects ?? []).filter((p) => p.id !== projectId),
          };
        }
        const deletedIds = new Set(prev.deletedProjectIds ?? []);
        deletedIds.add(projectId);
        return { ...prev, deletedProjectIds: Array.from(deletedIds) };
      });
      return;
    }

    const isDefault = defaultProjects.some((p) => p.id === projectId);
    if (isDefault) {
      const base = defaultProjects.find((p) => p.id === projectId);
      if (base) void persistProjectToCloud(base, 999, true).catch(() => {});
    } else if (supabase) {
      const client = supabase;
      const pid = sanitizeId(projectId);
      void runCloudTask(async () => {
        const { error } = await client.from('projects').delete().eq('id', pid);
        if (error) {
          throw new Error(`Gagal menghapus proyek di Supabase (${error.message}).`);
        }
        setCloudProjects((prev) => {
          const next = { ...prev };
          delete next[pid];
          return next;
        });
      }).catch(() => {});
    }
  };

  const updateAchievementImages = (achievementId: string, images: GalleryImage[]) => {
    if (!isAdminSignedIn) {
      setOverrides((prev) => ({
        ...prev,
        achievements: {
          ...prev.achievements,
          [achievementId]: { images },
        },
      }));
      return;
    }

    void persistAchievementToCloud(achievementId, images).catch(() => {});
  };

  const addCreativeWork = (input: NewCreativeWorkInput): string => {
    const id = sanitizeId(`custom-creative-${Date.now()}`);
    const created: CreativeWorkItem = {
      ...input,
      id,
    };

    if (!isAdminSignedIn) {
      setOverrides((prev) => ({
        ...prev,
        customCreativeWorks: [...(prev.customCreativeWorks ?? []), created],
      }));
      return id;
    }

    void persistCreativeToCloud(created, creativeWorks.length, false).catch(() => {});
    return id;
  };

  const updateCreativeWork = (workId: string, patch: Partial<CreativeWorkItem>) => {
    const currentIdx = creativeWorks.findIndex((w) => w.id === workId);
    const existingItem = currentIdx >= 0 ? creativeWorks[currentIdx] : undefined;

    if (!isAdminSignedIn) {
      setOverrides((prev) => {
        const customIdx = (prev.customCreativeWorks ?? []).findIndex((w) => w.id === workId);
        if (customIdx >= 0 && prev.customCreativeWorks) {
          const nextCustom = [...prev.customCreativeWorks];
          nextCustom[customIdx] = { ...nextCustom[customIdx], ...patch };
          return { ...prev, customCreativeWorks: nextCustom };
        }

        const base = defaultCreativeWorks.find((w) => w.id === workId);
        if (!base) return prev;
        const existing = prev.creativeWorks?.[workId] ?? {};
        return {
          ...prev,
          creativeWorks: {
            ...prev.creativeWorks,
            [workId]: { ...existing, ...patch },
          },
        };
      });
      return;
    }

    if (!existingItem) return;
    const merged: CreativeWorkItem = { ...existingItem, ...patch };
    void persistCreativeToCloud(merged, currentIdx, false).catch(() => {});
  };

  const updateCreativeWorkMedia = (
    workId: string,
    patch: { coverImage?: string; images?: GalleryImage[]; workUrl?: string }
  ) => {
    updateCreativeWork(workId, patch);
  };

  const deleteCreativeWork = (workId: string) => {
    if (!isAdminSignedIn) {
      setOverrides((prev) => {
        const isCustom = (prev.customCreativeWorks ?? []).some((w) => w.id === workId);
        if (isCustom) {
          return {
            ...prev,
            customCreativeWorks: (prev.customCreativeWorks ?? []).filter((w) => w.id !== workId),
          };
        }
        const deletedIds = new Set(prev.deletedCreativeIds ?? []);
        deletedIds.add(workId);
        return { ...prev, deletedCreativeIds: Array.from(deletedIds) };
      });
      return;
    }

    const isDefault = defaultCreativeWorks.some((w) => w.id === workId);
    if (isDefault) {
      const base = defaultCreativeWorks.find((w) => w.id === workId);
      if (base) void persistCreativeToCloud(base, 999, true).catch(() => {});
    } else if (supabase) {
      const client = supabase;
      const wid = sanitizeId(workId);
      void runCloudTask(async () => {
        const { error } = await client.from('creative_works').delete().eq('id', wid);
        if (error) {
          throw new Error(`Gagal menghapus karya di Supabase (${error.message}).`);
        }
        setCloudCreatives((prev) => {
          const next = { ...prev };
          delete next[wid];
          return next;
        });
      }).catch(() => {});
    }
  };

  const updateContactChannel = (channelId: string, patch: { value: string; url: string }) => {
    const nextChannels = contactChannels.map((c) =>
      c.id === channelId ? { ...c, value: patch.value, url: patch.url } : c
    );

    if (!isAdminSignedIn) {
      setOverrides((prev) => ({
        ...prev,
        contactChannels: {
          ...prev.contactChannels,
          [channelId]: patch,
        },
      }));
      return;
    }

    void persistContactsToCloud(nextChannels).catch(() => {});
  };

  const resetAllOverrides = () => {
    setOverrides({});
  };

  const exportConfigSnapshot = () => {
    return JSON.stringify(
      {
        profile: {
          profileImage: profile.profileImage,
          cvUrl: profile.cvUrl,
        },
        projects: projects.map((p) => ({
          id: p.id,
          number: p.number,
          title: p.title,
          category: p.category,
          year: p.year,
          coverImage: p.coverImage.startsWith('data:')
            ? `/images/projects/${p.slug}/cover.jpg`
            : p.coverImage,
          documentUrl: p.documentUrl,
          galleryCount: p.gallery.length,
        })),
        creativeWorks: creativeWorks.map((c) => ({
          id: c.id,
          title: c.title,
          category: c.category,
          year: c.year,
          coverImage: c.coverImage.startsWith('data:')
            ? `/images/creative/${c.id}.jpg`
            : c.coverImage,
          workUrl: c.workUrl,
          imagesCount: c.images.length,
        })),
        contactChannels,
      },
      null,
      2
    );
  };

  const hasLocalOverrides = Object.keys(overrides).length > 0;

  return (
    <PortfolioMediaContext.Provider
      value={{
        profile,
        projects,
        achievements,
        creativeWorks,
        contactChannels,
        hasLocalOverrides,
        supabaseConfigured: isSupabaseConfigured,
        authReady,
        user,
        isAdminSignedIn,
        cloudReady,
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
      }}
    >
      {children}
    </PortfolioMediaContext.Provider>
  );
}

export function usePortfolioMedia() {
  const ctx = useContext(PortfolioMediaContext);
  if (!ctx) {
    throw new Error('usePortfolioMedia must be used within PortfolioMediaProvider');
  }
  return ctx;
}
