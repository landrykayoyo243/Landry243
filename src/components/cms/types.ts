export type ContentType = "article" | "project";

export type ContentStatus = "draft" | "pending" | "published" | "archived";

export interface MediaAssetRow {
  id: number;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
  caption: string;
  folder: string;
  createdAt: string | Date;
}

export interface ArticleAdminRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  tags: string[];
  excerpt: string;
  content: string;
  readTime: string;
  coverImage: string | null;
  coverAlt: string | null;
  status: string;
  scheduledAt: string | Date | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  canonicalUrl: string | null;
  featured: boolean;
  published: boolean;
  publishedAt: string | Date;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface ProjectAdminRow {
  id: number;
  slug: string;
  title: string;
  client: string;
  category: string;
  year: string;
  summary: string;
  content: string;
  challenge: string;
  solution: string;
  impact: string;
  techStack: string[];
  gallery: string[];
  coverImage: string | null;
  coverAlt: string | null;
  liveUrl: string | null;
  status: string;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface MessageAdminRow {
  id: number;
  fullName: string;
  email: string;
  organization: string | null;
  serviceType: string;
  subject: string;
  message: string;
  status: string;
  emailSent: boolean;
  createdAt: string;
  replyCount?: number;
  lastReplyAt?: string | null;
}

export interface ContactReplyRow {
  id: number;
  messageId: number;
  subject: string;
  body: string;
  sentBy: string;
  emailSent: boolean;
  error: string | null;
  createdAt: string;
}

export interface SiteProfileRow {
  id: number;
  name: string;
  fullName: string;
  brandName: string;
  title: string;
  headline: string;
  bio: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  location: string;
  linkedinUrl: string;
  youtubeUrl: string;
  xUrl: string;
  facebookUrl: string;
  availabilityStatus: string;
  heroImageUrl: string;
  portraitImageUrl: string;
}
