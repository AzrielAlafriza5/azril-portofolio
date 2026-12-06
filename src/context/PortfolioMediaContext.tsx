import React, { createContext, useContext, useEffect, useState } from 'react';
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

const STORAGE_KEY = 'azril_portfolio_media_v1';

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

export type NewProjectInput = Omit<ProjectItem, 'id' | 'number' | 'slug'>;
export type NewCreativeWorkInput = Omit<CreativeWorkItem, 'id'>;

interface PortfolioMediaContextValue {
  profile: ProfileConfig;
  projects: ProjectItem[];
  achievements: AchievementItem[];
  creativeWorks: CreativeWorkItem[];
  contactChannels: ContactChannel[];
  hasLocalOverrides: boolean;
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

function slugify(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `project-${Date.now()}`;
}

export function PortfolioMediaProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<PersistedOverrides>(() => {
    if (typeof window === 'undefined') return {};
    return loadOverrides();
  });

  useEffect(() => {
    try {
      if (Object.keys(overrides).length === 0) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
      }
    } catch {
      // Abaikan jika quota localStorage penuh; state tetap tersedia di memori sesi
    }
  }, [overrides]);

  const profile: ProfileConfig = {
    ...defaultProfile,
    profileImage:
      overrides.profileImage !== undefined ? overrides.profileImage : defaultProfile.profileImage,
    profileTransform: overrides.profileTransform ?? defaultProfile.profileTransform,
    cvUrl: overrides.cvUrl !== undefined ? overrides.cvUrl : defaultProfile.cvUrl,
  };

  const deletedProjectSet = new Set(overrides.deletedProjectIds ?? []);
  const mergedDefaultProjects: ProjectItem[] = defaultProjects
    .filter((project) => !deletedProjectSet.has(project.id))
    .map((project) => {
      const patch = overrides.projects?.[project.id];
      if (!patch) return project;
      return {
        ...project,
        ...patch,
        coverImage: patch.coverImage ?? project.coverImage,
        gallery: patch.gallery ?? project.gallery,
        documentUrl: patch.documentUrl ?? project.documentUrl,
      };
    });

  const customProjects: ProjectItem[] = (overrides.customProjects ?? []).filter(
    (p) => !deletedProjectSet.has(p.id)
  );
  const projects: ProjectItem[] = [...mergedDefaultProjects, ...customProjects];

  const achievements: AchievementItem[] = defaultAchievements.map((item) => {
    const patch = overrides.achievements?.[item.id];
    if (!patch) return item;
    return {
      ...item,
      images: patch.images ?? item.images,
    };
  });

  const deletedCreativeSet = new Set(overrides.deletedCreativeIds ?? []);
  const mergedDefaultCreativeWorks: CreativeWorkItem[] = defaultCreativeWorks
    .filter((work) => !deletedCreativeSet.has(work.id))
    .map((work) => {
      const patch = overrides.creativeWorks?.[work.id];
      if (!patch) return work;
      return {
        ...work,
        ...patch,
        coverImage: patch.coverImage ?? work.coverImage,
        images: patch.images ?? work.images,
        workUrl: patch.workUrl ?? work.workUrl,
      };
    });

  const customCreativeWorks: CreativeWorkItem[] = (overrides.customCreativeWorks ?? []).filter(
    (w) => !deletedCreativeSet.has(w.id)
  );
  const creativeWorks: CreativeWorkItem[] = [...mergedDefaultCreativeWorks, ...customCreativeWorks];

  const contactChannels: ContactChannel[] = defaultContactChannels.map((channel) => {
    const patch = overrides.contactChannels?.[channel.id];
    if (!patch) return channel;
    return {
      ...channel,
      value: patch.value,
      url: patch.url,
    };
  });

  const updateProfileMedia = (patch: {
    profileImage?: string;
    profileTransform?: ImageTransform;
    cvUrl?: string;
  }) => {
    setOverrides((prev) => ({
      ...prev,
      ...(patch.profileImage !== undefined ? { profileImage: patch.profileImage } : {}),
      ...(patch.profileTransform !== undefined ? { profileTransform: patch.profileTransform } : {}),
      ...(patch.cvUrl !== undefined ? { cvUrl: patch.cvUrl } : {}),
    }));
  };

  const addProject = (input: NewProjectInput): string => {
    const id = `custom-proj-${Date.now()}`;
    const slug = slugify(input.title);
    const nextNumber = String(projects.length + 1).padStart(2, '0');
    const created: ProjectItem = {
      ...input,
      id,
      number: nextNumber,
      slug,
    };
    setOverrides((prev) => ({
      ...prev,
      customProjects: [...(prev.customProjects ?? []), created],
    }));
    return id;
  };

  const updateProject = (projectId: string, patch: Partial<ProjectItem>) => {
    setOverrides((prev) => {
      const customIdx = (prev.customProjects ?? []).findIndex((p) => p.id === projectId);
      if (customIdx >= 0 && prev.customProjects) {
        const nextCustom = [...prev.customProjects];
        nextCustom[customIdx] = { ...nextCustom[customIdx], ...patch };
        return {
          ...prev,
          customProjects: nextCustom,
        };
      }

      const base = defaultProjects.find((p) => p.id === projectId);
      if (!base) return prev;
      const existing = prev.projects?.[projectId] ?? {};
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [projectId]: {
            ...existing,
            ...patch,
          },
        },
      };
    });
  };

  const updateProjectMedia = (
    projectId: string,
    patch: { coverImage?: string; gallery?: GalleryImage[]; documentUrl?: string }
  ) => {
    updateProject(projectId, patch);
  };

  const deleteProject = (projectId: string) => {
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
      return {
        ...prev,
        deletedProjectIds: Array.from(deletedIds),
      };
    });
  };

  const updateAchievementImages = (achievementId: string, images: GalleryImage[]) => {
    setOverrides((prev) => ({
      ...prev,
      achievements: {
        ...prev.achievements,
        [achievementId]: { images },
      },
    }));
  };

  const addCreativeWork = (input: NewCreativeWorkInput): string => {
    const id = `custom-creative-${Date.now()}`;
    const created: CreativeWorkItem = {
      ...input,
      id,
    };
    setOverrides((prev) => ({
      ...prev,
      customCreativeWorks: [...(prev.customCreativeWorks ?? []), created],
    }));
    return id;
  };

  const updateCreativeWork = (workId: string, patch: Partial<CreativeWorkItem>) => {
    setOverrides((prev) => {
      const customIdx = (prev.customCreativeWorks ?? []).findIndex((w) => w.id === workId);
      if (customIdx >= 0 && prev.customCreativeWorks) {
        const nextCustom = [...prev.customCreativeWorks];
        nextCustom[customIdx] = { ...nextCustom[customIdx], ...patch };
        return {
          ...prev,
          customCreativeWorks: nextCustom,
        };
      }

      const base = defaultCreativeWorks.find((w) => w.id === workId);
      if (!base) return prev;
      const existing = prev.creativeWorks?.[workId] ?? {};
      return {
        ...prev,
        creativeWorks: {
          ...prev.creativeWorks,
          [workId]: {
            ...existing,
            ...patch,
          },
        },
      };
    });
  };

  const updateCreativeWorkMedia = (
    workId: string,
    patch: { coverImage?: string; images?: GalleryImage[]; workUrl?: string }
  ) => {
    updateCreativeWork(workId, patch);
  };

  const deleteCreativeWork = (workId: string) => {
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
      return {
        ...prev,
        deletedCreativeIds: Array.from(deletedIds),
      };
    });
  };

  const updateContactChannel = (channelId: string, patch: { value: string; url: string }) => {
    setOverrides((prev) => ({
      ...prev,
      contactChannels: {
        ...prev.contactChannels,
        [channelId]: patch,
      },
    }));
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
