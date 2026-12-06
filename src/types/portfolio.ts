export type ImageFitMode = 'cover' | 'contain';

export type MediaKind =
  | 'cover'
  | 'screenshot'
  | 'mockup'
  | 'hardware'
  | 'diagram'
  | 'documentation'
  | 'certificate';

export interface ImageTransform {
  fitMode?: ImageFitMode;
  posX?: number;
  posY?: number;
  scale?: number;
  rotation?: number;
}

export interface GalleryImage extends ImageTransform {
  id: string;
  src: string;
  caption: string;
  kind: MediaKind;
  fitMode: ImageFitMode;
}

export interface ProjectItem {
  id: string;
  number: string;
  slug: string;
  title: string;
  category: string;
  year?: string;
  shortDescription: string;
  problemStatement: string;
  solution: string;
  contribution: string;
  features: string[];
  technologies: string[];
  coverImage: string;
  coverFitMode: ImageFitMode;
  gallery: GalleryImage[];
  documentUrl: string;
  documentLabel?: string;
}

export interface ExperienceItem {
  id: string;
  group: 'organization' | 'professional';
  role: string;
  organization: string;
  period?: string;
  description: string;
  highlights?: string[];
}

export interface AchievementItem {
  id: string;
  title: string;
  year: string;
  category: string;
  note: string;
  images: GalleryImage[];
}

export type CreativeCategory =
  | 'Graphic Design'
  | 'Video Editing'
  | 'Content Creation'
  | 'PKKMB PDD';

export interface CreativeWorkItem {
  id: string;
  title: string;
  category: CreativeCategory;
  description: string;
  year?: string;
  aspectClass: 'tall' | 'wide' | 'square';
  coverImage: string;
  images: GalleryImage[];
  workUrl: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
}

export interface ContactChannel {
  id: 'email' | 'whatsapp' | 'linkedin' | 'github' | 'instagram' | 'tiktok';
  label: string;
  value: string;
  url: string;
  placeholderHint: string;
}

export interface ProfileConfig {
  brandMark: string;
  fullName: string;
  heroGreeting: string;
  heroHeadline: string;
  heroDescription: string;
  aboutHeadline: string;
  aboutParagraphs: string[];
  roles: string[];
  info: {
    label: string;
    value: string;
  }[];
  profileImage: string;
  profileImageHint: string;
  profileTransform?: ImageTransform;
  cvUrl: string;
}
