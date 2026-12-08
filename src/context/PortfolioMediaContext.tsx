import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  DocumentReference,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AchievementItem,
  ContactChannel,
  CreativeWorkItem,
  GalleryImage,
  ImageTransform,
  ProfileConfig,
  ProjectItem,
} from '../types/portfolio';
import { profileConfig as defaultProfile } from '../data/profile';
import { projectsData as defaultProjects } from '../data/projects';
import { achievementsData as defaultAchievements } from '../data/achievements';
import { creativeWorksData as defaultCreativeWorks } from '../data/creativeWorks';
import { contactChannelsData as defaultContactChannels } from '../data/contact';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  formatFirebaseAuthError,
  googleProvider,
  handleFirestoreError,
  isRunningInIframe,
} from '../firebase';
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

export type NewProjectInput = Omit<ProjectItem, 'id' | 'number' | 'slug'>;
export type NewCreativeWorkInput = Omit<CreativeWorkItem, 'id'>;
export type CloudSyncState = 'idle' | 'saving' | 'synced' | 'error';

interface PortfolioMediaContextValue {
  profile: ProfileConfig;
  projects: ProjectItem[];
  achievements: AchievementItem[];
  creativeWorks: CreativeWorkItem[];
  contactChannels: ContactChannel[];
  hasLocalOverrides: boolean;
  authReady: boolean;
  user: User | null;
  isAdminSignedIn: boolean;
  cloudReady: boolean;
  cloudSyncState: CloudSyncState;
  cloudError: string;
  signInAdminWithGoogle: () => Promise<void>;
  signInAdminWithRedirect: () => Promise<void>;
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
    src: (img.src || '').slice(0, 512),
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

export function PortfolioMediaProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<PersistedOverrides>(() => {
    if (typeof window === 'undefined') return {};
    return loadOverrides();
  });

  const [mediaMap, setMediaMap] = useState<Record<string, string>>(() => {
    if (typeof window === 'undefined') return {};
    return loadMediaCache();
  });

  // Cloud states loaded from Firestore for all visitors
  const [cloudProfile, setCloudProfile] = useState<CloudProfileDoc | null>(null);
  const [cloudContacts, setCloudContacts] = useState<
    Record<string, { value: string; url: string }> | null
  >(null);
  const [cloudProjects, setCloudProjects] = useState<Record<string, CloudProjectDoc>>({});
  const [cloudCreatives, setCloudCreatives] = useState<Record<string, CloudCreativeDoc>>({});
  const [cloudAchievements, setCloudAchievements] = useState<Record<string, CloudAchievementDoc>>({});
  const [cloudReady, setCloudReady] = useState(false);

  // Firebase Auth & Cloud sync status
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSyncState, setCloudSyncState] = useState<CloudSyncState>('idle');
  const [cloudError, setCloudError] = useState('');

  const fetchingMediaIdsRef = useRef<Set<string>>(new Set());
  const dataUrlRefMapRef = useRef<Map<string, string>>(new Map());

  const isAdminSignedIn = Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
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

  // Auth listener & redirect completion check
  useEffect(() => {
    void getRedirectResult(auth).catch((err) => {
      const diag = formatFirebaseAuthError(err);
      setCloudError(diag.message);
    });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        setCloudError('');
      }
    });
    return unsubscribe;
  }, []);

  // Live Firestore subscriptions for public & admin views
  useEffect(() => {
    let profileLoaded = false;
    let projectsLoaded = false;
    const markReady = () => {
      if (profileLoaded && projectsLoaded) {
        setCloudReady(true);
      }
    };

    const unsubProfile = onSnapshot(
      doc(db, 'siteConfig', 'profile'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as CloudProfileDoc;
          setCloudProfile({
            profileImage: data.profileImage ?? '',
            profileTransform: data.profileTransform,
            cvUrl: data.cvUrl ?? '',
          });
        }
        profileLoaded = true;
        markReady();
      },
      (err) => {
        profileLoaded = true;
        markReady();
        if (err.code === 'permission-denied') {
          handleFirestoreError(err, OperationType.GET, 'siteConfig/profile');
        }
      }
    );

    const unsubContact = onSnapshot(
      doc(db, 'siteConfig', 'contact'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as {
            channels?: { id: string; value: string; url: string }[];
          };
          if (Array.isArray(data.channels)) {
            const nextMap: Record<string, { value: string; url: string }> = {};
            for (const ch of data.channels) {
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
      },
      (err) => {
        if (err.code === 'permission-denied') {
          handleFirestoreError(err, OperationType.GET, 'siteConfig/contact');
        }
      }
    );

    const projectsQ = query(
      collection(db, 'projects'),
      where('isPublished', '==', true),
      limit(50)
    );
    const unsubProjects = onSnapshot(
      projectsQ,
      (snap) => {
        const next: Record<string, CloudProjectDoc> = {};
        for (const docSnap of snap.docs) {
          next[docSnap.id] = docSnap.data() as CloudProjectDoc;
        }
        setCloudProjects(next);
        projectsLoaded = true;
        markReady();
      },
      (err) => {
        projectsLoaded = true;
        markReady();
        if (err.code === 'permission-denied') {
          handleFirestoreError(err, OperationType.LIST, 'projects');
        }
      }
    );

    const creativeQ = query(
      collection(db, 'creativeWorks'),
      where('isPublished', '==', true),
      limit(50)
    );
    const unsubCreative = onSnapshot(
      creativeQ,
      (snap) => {
        const next: Record<string, CloudCreativeDoc> = {};
        for (const docSnap of snap.docs) {
          next[docSnap.id] = docSnap.data() as CloudCreativeDoc;
        }
        setCloudCreatives(next);
      },
      (err) => {
        if (err.code === 'permission-denied') {
          handleFirestoreError(err, OperationType.LIST, 'creativeWorks');
        }
      }
    );

    const achievementsQ = query(
      collection(db, 'achievements'),
      where('isPublished', '==', true),
      limit(50)
    );
    const unsubAchievements = onSnapshot(
      achievementsQ,
      (snap) => {
        const next: Record<string, CloudAchievementDoc> = {};
        for (const docSnap of snap.docs) {
          next[docSnap.id] = docSnap.data() as CloudAchievementDoc;
        }
        setCloudAchievements(next);
      },
      (err) => {
        if (err.code === 'permission-denied') {
          handleFirestoreError(err, OperationType.LIST, 'achievements');
        }
      }
    );

    return () => {
      unsubProfile();
      unsubContact();
      unsubProjects();
      unsubCreative();
      unsubAchievements();
    };
  }, []);

  // Resolve any `media://<id>` URLs referenced by cloud docs
  const ensureMediaResolved = useCallback(
    (src: string | undefined) => {
      if (!src || !src.startsWith(MEDIA_REF_PREFIX)) return;
      const mediaId = src.slice(MEDIA_REF_PREFIX.length);
      if (!mediaId || mediaMap[mediaId] || fetchingMediaIdsRef.current.has(mediaId)) return;

      fetchingMediaIdsRef.current.add(mediaId);
      const docPath = `portfolioMedia/${mediaId}`;
      getDoc(doc(db, 'portfolioMedia', mediaId))
        .then((snap) => {
          if (snap.exists()) {
            const data = snap.data() as { dataUrl?: string };
            if (data.dataUrl) {
              dataUrlRefMapRef.current.set(data.dataUrl, src);
              setMediaMap((prev) => ({ ...prev, [mediaId]: data.dataUrl! }));
            }
          }
        })
        .catch((err) => {
          if (err?.code === 'permission-denied') {
            handleFirestoreError(err, OperationType.GET, docPath);
          }
        })
        .finally(() => {
          fetchingMediaIdsRef.current.delete(mediaId);
        });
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

  // Upload local data URL image to /portfolioMedia/{mediaId} and return media://<mediaId>
  const prepareImageRefForCloud = useCallback(
    async (src: string, uid: string): Promise<string> => {
      if (!src) return '';
      if (src.startsWith(MEDIA_REF_PREFIX)) return src;
      if (!src.startsWith('data:image/')) {
        return src.slice(0, 512);
      }

      const existingRef = dataUrlRefMapRef.current.get(src);
      if (existingRef) return existingRef;

      const compressed = await compressDataUrl(src);
      if (compressed.dataUrl.length > 445000) {
        throw new Error('Ukuran gambar terlalu besar setelah kompresi. Gunakan gambar dengan resolusi lebih kecil.');
      }
      const mediaId = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const mediaDocRef = doc(db, 'portfolioMedia', mediaId);

      try {
        await setDoc(mediaDocRef, {
          id: mediaId,
          dataUrl: compressed.dataUrl,
          mimeType: compressed.mimeType,
          isPublic: true,
          ownerUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `portfolioMedia/${mediaId}`);
      }

      const refUrl = `${MEDIA_REF_PREFIX}${mediaId}`;
      dataUrlRefMapRef.current.set(src, refUrl);
      setMediaMap((prev) => ({ ...prev, [mediaId]: compressed.dataUrl }));
      return refUrl;
    },
    []
  );

  const upsertWithTimestamps = useCallback(
    async (
      docRef: DocumentReference,
      path: string,
      createPayload: Record<string, unknown>,
      updatePayload: Record<string, unknown>
    ) => {
      try {
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          await updateDoc(docRef, {
            ...updatePayload,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            ...createPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    []
  );

  // Merged resolved data exposed to the entire app:
  // Priority: Cloud Firestore data -> Local pending overrides (if not synced yet) -> Static defaults
  const profile: ProfileConfig = useMemo(() => {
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

  // Firestore Write Helpers (only active when signed in as Admin)
  const runCloudTask = useCallback(async (task: () => Promise<void>) => {
    setCloudSyncState('saving');
    setCloudError('');
    try {
      await task();
      setCloudSyncState('synced');
    } catch (err) {
      setCloudSyncState('error');
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan ke Firebase Firestore.';
      setCloudError(msg);
    }
  }, []);

  const persistProfileToCloud = useCallback(
    async (nextProfile: { profileImage: string; profileTransform?: ImageTransform; cvUrl: string }) => {
      if (!isAdminSignedIn || !user) return;
      await runCloudTask(async () => {
        const safeImgRef = await prepareImageRefForCloud(nextProfile.profileImage, user.uid);
        const cleanedT = cleanTransform(nextProfile.profileTransform);
        const docRef = doc(db, 'siteConfig', 'profile');
        const payload = {
          profileImage: safeImgRef.slice(0, 512),
          ...(cleanedT ? { profileTransform: cleanedT } : {}),
          cvUrl: (nextProfile.cvUrl || '').slice(0, 1024),
          updatedBy: user.uid,
        };
        await upsertWithTimestamps(docRef, 'siteConfig/profile', payload, payload);
      });
    },
    [isAdminSignedIn, user, runCloudTask, prepareImageRefForCloud, upsertWithTimestamps]
  );

  const persistProjectToCloud = useCallback(
    async (item: ProjectItem, sortOrder: number, isDeleted = false) => {
      if (!isAdminSignedIn || !user) return;
      await runCloudTask(async () => {
        const pid = sanitizeId(item.id);
        const safeCover = await prepareImageRefForCloud(item.coverImage, user.uid);
        const rawGallery = (item.gallery ?? []).slice(0, 20);
        const safeGallery: GalleryImage[] = [];
        for (const g of rawGallery) {
          const safeSrc = await prepareImageRefForCloud(g.src, user.uid);
          safeGallery.push(cleanGalleryImage({ ...g, src: safeSrc }));
        }

        const baseFields: Record<string, unknown> = {
          number: (item.number || '01').slice(0, 16),
          slug: slugify(item.slug || item.title),
          title: (item.title.trim() || 'Proyek Portofolio').slice(0, 180),
          category: (item.category.trim() || 'Web Development').slice(0, 120),
          ...(item.year?.trim() ? { year: item.year.trim().slice(0, 32) } : {}),
          shortDescription: (item.shortDescription || '').slice(0, 600),
          problemStatement: (item.problemStatement || '').slice(0, 2000),
          solution: (item.solution || '').slice(0, 2000),
          contribution: (item.contribution || '').slice(0, 2000),
          features: (item.features ?? []).slice(0, 20).map((f) => String(f).slice(0, 300)),
          technologies: (item.technologies ?? []).slice(0, 20).map((t) => String(t).slice(0, 80)),
          coverImage: safeCover.slice(0, 512),
          ...(item.coverFitMode === 'cover' || item.coverFitMode === 'contain'
            ? { coverFitMode: item.coverFitMode }
            : {}),
          gallery: safeGallery,
          documentUrl: (item.documentUrl || '').slice(0, 1024),
          documentLabel: (item.documentLabel || 'Lihat Dokumen Asli').slice(0, 120),
          sortOrder,
          isPublished: true,
          isDeleted,
        };

        const docRef = doc(db, 'projects', pid);
        await upsertWithTimestamps(
          docRef,
          `projects/${pid}`,
          {
            ...baseFields,
            id: pid,
            ownerUid: user.uid,
          },
          baseFields
        );
      });
    },
    [isAdminSignedIn, user, runCloudTask, prepareImageRefForCloud, upsertWithTimestamps]
  );

  const persistCreativeToCloud = useCallback(
    async (item: CreativeWorkItem, sortOrder: number, isDeleted = false) => {
      if (!isAdminSignedIn || !user) return;
      await runCloudTask(async () => {
        const wid = sanitizeId(item.id);
        const safeCover = await prepareImageRefForCloud(item.coverImage, user.uid);
        const rawImgs = (item.images ?? []).slice(0, 20);
        const safeImgs: GalleryImage[] = [];
        for (const g of rawImgs) {
          const safeSrc = await prepareImageRefForCloud(g.src, user.uid);
          safeImgs.push(cleanGalleryImage({ ...g, src: safeSrc }));
        }

        const baseFields: Record<string, unknown> = {
          title: (item.title.trim() || 'Karya Kreatif').slice(0, 180),
          category: item.category,
          description: (item.description || '').slice(0, 1500),
          ...(item.year?.trim() ? { year: item.year.trim().slice(0, 32) } : {}),
          aspectClass: item.aspectClass || 'tall',
          coverImage: safeCover.slice(0, 512),
          images: safeImgs,
          workUrl: (item.workUrl || '').slice(0, 1024),
          sortOrder,
          isPublished: true,
          isDeleted,
        };

        const docRef = doc(db, 'creativeWorks', wid);
        await upsertWithTimestamps(
          docRef,
          `creativeWorks/${wid}`,
          {
            ...baseFields,
            id: wid,
            ownerUid: user.uid,
          },
          baseFields
        );
      });
    },
    [isAdminSignedIn, user, runCloudTask, prepareImageRefForCloud, upsertWithTimestamps]
  );

  const persistAchievementToCloud = useCallback(
    async (achievementId: string, images: GalleryImage[]) => {
      if (!isAdminSignedIn || !user) return;
      await runCloudTask(async () => {
        const aid = sanitizeId(achievementId);
        const rawImgs = images.slice(0, 20);
        const safeImgs: GalleryImage[] = [];
        for (const g of rawImgs) {
          const safeSrc = await prepareImageRefForCloud(g.src, user.uid);
          safeImgs.push(cleanGalleryImage({ ...g, src: safeSrc }));
        }

        const docRef = doc(db, 'achievements', aid);
        await upsertWithTimestamps(
          docRef,
          `achievements/${aid}`,
          {
            id: aid,
            images: safeImgs,
            isPublished: true,
            ownerUid: user.uid,
          },
          {
            images: safeImgs,
            isPublished: true,
          }
        );
      });
    },
    [isAdminSignedIn, user, runCloudTask, prepareImageRefForCloud, upsertWithTimestamps]
  );

  const persistContactsToCloud = useCallback(
    async (nextChannels: ContactChannel[]) => {
      if (!isAdminSignedIn || !user) return;
      await runCloudTask(async () => {
        const docRef = doc(db, 'siteConfig', 'contact');
        const payload = {
          channels: nextChannels.slice(0, 10).map((c) => ({
            id: c.id,
            label: c.label.slice(0, 80),
            value: (c.value || '').slice(0, 200),
            url: (c.url || '').slice(0, 1024),
          })),
          updatedBy: user.uid,
        };
        await upsertWithTimestamps(docRef, 'siteConfig/contact', payload, payload);
      });
    },
    [isAdminSignedIn, user, runCloudTask, upsertWithTimestamps]
  );

  const signInAdminWithGoogle = async () => {
    setCloudError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const diag = formatFirebaseAuthError(err);
      if (
        (diag.code === 'auth/popup-blocked' ||
          diag.code === 'auth/operation-not-supported-in-this-environment') &&
        !isRunningInIframe()
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      setCloudError(diag.message);
      throw err;
    }
  };

  const signInAdminWithRedirect = async () => {
    setCloudError('');
    if (isRunningInIframe()) {
      const err = new Error('Login redirect hanya dapat dijalankan di tab browser terpisah.');
      setCloudError(err.message);
      throw err;
    }
    await signInWithRedirect(auth, googleProvider);
  };

  const signOutAdmin = async () => {
    await signOut(auth);
  };

  const syncLocalToCloud = async () => {
    if (!isAdminSignedIn || !user) return;
    await runCloudTask(async () => {
      if (
        overrides.profileImage !== undefined ||
        overrides.profileTransform !== undefined ||
        overrides.cvUrl !== undefined
      ) {
        const safeImgRef = await prepareImageRefForCloud(profile.profileImage, user.uid);
        const cleanedT = cleanTransform(profile.profileTransform);
        const docRef = doc(db, 'siteConfig', 'profile');
        const payload = {
          profileImage: safeImgRef.slice(0, 512),
          ...(cleanedT ? { profileTransform: cleanedT } : {}),
          cvUrl: (profile.cvUrl || '').slice(0, 1024),
          updatedBy: user.uid,
        };
        await upsertWithTimestamps(docRef, 'siteConfig/profile', payload, payload);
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
    });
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

    void persistProjectToCloud(created, projects.length, false);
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
    void persistProjectToCloud(merged, currentIdx, false);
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
      if (base) void persistProjectToCloud(base, 999, true);
    } else {
      void runCloudTask(async () => {
        try {
          await deleteDoc(doc(db, 'projects', sanitizeId(projectId)));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `projects/${projectId}`);
        }
      });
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

    void persistAchievementToCloud(achievementId, images);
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

    void persistCreativeToCloud(created, creativeWorks.length, false);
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
    void persistCreativeToCloud(merged, currentIdx, false);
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
      if (base) void persistCreativeToCloud(base, 999, true);
    } else {
      void runCloudTask(async () => {
        try {
          await deleteDoc(doc(db, 'creativeWorks', sanitizeId(workId)));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `creativeWorks/${workId}`);
        }
      });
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

    void persistContactsToCloud(nextChannels);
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
        authReady,
        user,
        isAdminSignedIn,
        cloudReady,
        cloudSyncState,
        cloudError,
        signInAdminWithGoogle,
        signInAdminWithRedirect,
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
