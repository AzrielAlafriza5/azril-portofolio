import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AchievementItem,
  ContactChannel,
  CreativeWorkItem,
  GalleryImage,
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
  cvUrl?: string;
  projects?: Record<
    string,
    {
      coverImage: string;
      gallery: GalleryImage[];
      documentUrl: string;
    }
  >;
  achievements?: Record<
    string,
    {
      images: GalleryImage[];
    }
  >;
  creativeWorks?: Record<
    string,
    {
      coverImage: string;
      images: GalleryImage[];
      workUrl: string;
    }
  >;
  contactChannels?: Record<
    string,
    {
      value: string;
      url: string;
    }
  >;
}

interface PortfolioMediaContextValue {
  profile: ProfileConfig;
  projects: ProjectItem[];
  achievements: AchievementItem[];
  creativeWorks: CreativeWorkItem[];
  contactChannels: ContactChannel[];
  hasLocalOverrides: boolean;
  updateProfileMedia: (patch: { profileImage?: string; cvUrl?: string }) => void;
  updateProjectMedia: (
    projectId: string,
    patch: { coverImage?: string; gallery?: GalleryImage[]; documentUrl?: string }
  ) => void;
  updateAchievementImages: (achievementId: string, images: GalleryImage[]) => void;
  updateCreativeWorkMedia: (
    workId: string,
    patch: { coverImage?: string; images?: GalleryImage[]; workUrl?: string }
  ) => void;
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
    cvUrl: overrides.cvUrl !== undefined ? overrides.cvUrl : defaultProfile.cvUrl,
  };

  const projects: ProjectItem[] = defaultProjects.map((project) => {
    const patch = overrides.projects?.[project.id];
    if (!patch) return project;
    return {
      ...project,
      coverImage: patch.coverImage ?? project.coverImage,
      gallery: patch.gallery ?? project.gallery,
      documentUrl: patch.documentUrl ?? project.documentUrl,
    };
  });

  const achievements: AchievementItem[] = defaultAchievements.map((item) => {
    const patch = overrides.achievements?.[item.id];
    if (!patch) return item;
    return {
      ...item,
      images: patch.images ?? item.images,
    };
  });

  const creativeWorks: CreativeWorkItem[] = defaultCreativeWorks.map((work) => {
    const patch = overrides.creativeWorks?.[work.id];
    if (!patch) return work;
    return {
      ...work,
      coverImage: patch.coverImage ?? work.coverImage,
      images: patch.images ?? work.images,
      workUrl: patch.workUrl ?? work.workUrl,
    };
  });

  const contactChannels: ContactChannel[] = defaultContactChannels.map((channel) => {
    const patch = overrides.contactChannels?.[channel.id];
    if (!patch) return channel;
    return {
      ...channel,
      value: patch.value,
      url: patch.url,
    };
  });

  const updateProfileMedia = (patch: { profileImage?: string; cvUrl?: string }) => {
    setOverrides((prev) => ({
      ...prev,
      ...(patch.profileImage !== undefined ? { profileImage: patch.profileImage } : {}),
      ...(patch.cvUrl !== undefined ? { cvUrl: patch.cvUrl } : {}),
    }));
  };

  const updateProjectMedia = (
    projectId: string,
    patch: { coverImage?: string; gallery?: GalleryImage[]; documentUrl?: string }
  ) => {
    const base = defaultProjects.find((p) => p.id === projectId);
    if (!base) return;
    setOverrides((prev) => {
      const existing = prev.projects?.[projectId] ?? {
        coverImage: base.coverImage,
        gallery: base.gallery,
        documentUrl: base.documentUrl,
      };
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [projectId]: {
            coverImage: patch.coverImage ?? existing.coverImage,
            gallery: patch.gallery ?? existing.gallery,
            documentUrl: patch.documentUrl ?? existing.documentUrl,
          },
        },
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

  const updateCreativeWorkMedia = (
    workId: string,
    patch: { coverImage?: string; images?: GalleryImage[]; workUrl?: string }
  ) => {
    const base = defaultCreativeWorks.find((w) => w.id === workId);
    if (!base) return;
    setOverrides((prev) => {
      const existing = prev.creativeWorks?.[workId] ?? {
        coverImage: base.coverImage,
        images: base.images,
        workUrl: base.workUrl,
      };
      return {
        ...prev,
        creativeWorks: {
          ...prev.creativeWorks,
          [workId]: {
            coverImage: patch.coverImage ?? existing.coverImage,
            images: patch.images ?? existing.images,
            workUrl: patch.workUrl ?? existing.workUrl,
          },
        },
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
          title: p.title,
          coverImage: p.coverImage.startsWith('data:')
            ? `/images/projects/${p.slug}/cover.jpg`
            : p.coverImage,
          documentUrl: p.documentUrl,
          galleryCount: p.gallery.length,
        })),
        creativeWorks: creativeWorks.map((c) => ({
          id: c.id,
          title: c.title,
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
        updateProjectMedia,
        updateAchievementImages,
        updateCreativeWorkMedia,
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
