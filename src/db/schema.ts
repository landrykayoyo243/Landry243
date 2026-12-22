import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  varchar,
} from "drizzle-orm/pg-core";

export const siteProfile = pgTable("site_profile", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  fullName: varchar("full_name", { length: 180 }).notNull(),
  brandName: varchar("brand_name", { length: 100 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  headline: text("headline").notNull(),
  bio: text("bio").notNull(),
  email: varchar("email", { length: 180 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  whatsappNumber: varchar("whatsapp_number", { length: 30 }).notNull(),
  location: varchar("location", { length: 120 }).notNull(),
  linkedinUrl: text("linkedin_url").notNull(),
  youtubeUrl: text("youtube_url").notNull(),
  xUrl: text("x_url").notNull(),
  facebookUrl: text("facebook_url").notNull(),
  availabilityStatus: varchar("availability_status", { length: 120 }).notNull(),
  heroImageUrl: text("hero_image_url").notNull(),
  portraitImageUrl: text("portrait_image_url").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  client: varchar("client", { length: 140 }).notNull(),
  category: varchar("category", { length: 80 }).notNull(),
  year: varchar("year", { length: 20 }).notNull(),
  summary: text("summary").notNull(),
  content: text("content").notNull().default(""),
  challenge: text("challenge").notNull(),
  solution: text("solution").notNull(),
  impact: text("impact").notNull(),
  techStack: jsonb("tech_stack").$type<string[]>().notNull().default([]),
  gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
  coverImage: text("cover_image"),
  coverAlt: text("cover_alt"),
  liveUrl: text("live_url"),
  status: varchar("status", { length: 30 }).notNull().default("published"),
  seoTitle: varchar("seo_title", { length: 220 }),
  seoDescription: text("seo_description"),
  ogImage: text("og_image"),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  title: varchar("title", { length: 220 }).notNull(),
  category: varchar("category", { length: 80 }).notNull(),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  readTime: varchar("read_time", { length: 30 }).notNull().default("4 min"),
  coverImage: text("cover_image"),
  coverAlt: text("cover_alt"),
  status: varchar("status", { length: 30 }).notNull().default("published"),
  scheduledAt: timestamp("scheduled_at"),
  seoTitle: varchar("seo_title", { length: 220 }),
  seoDescription: text("seo_description"),
  ogImage: text("og_image"),
  canonicalUrl: text("canonical_url"),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(true),
  publishedAt: timestamp("published_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  fullName: varchar("full_name", { length: 140 }).notNull(),
  email: varchar("email", { length: 180 }).notNull(),
  organization: varchar("organization", { length: 160 }),
  serviceType: varchar("service_type", { length: 100 }).notNull(),
  subject: varchar("subject", { length: 200 }).notNull(),
  message: text("message").notNull(),
  status: varchar("status", { length: 30 }).notNull().default("new"),
  emailSent: boolean("email_sent").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contactReplies = pgTable("contact_replies", {
  id: serial("id").primaryKey(),
  messageId: integer("message_id").notNull(),
  subject: varchar("subject", { length: 240 }).notNull(),
  body: text("body").notNull(),
  sentBy: varchar("sent_by", { length: 180 }).notNull(),
  emailSent: boolean("email_sent").notNull().default(false),
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 180 }).notNull().unique(),
  name: varchar("name", { length: 120 }),
  active: boolean("active").notNull().default(true),
  status: varchar("status", { length: 30 }).notNull().default("active"),
  source: varchar("source", { length: 60 }).notNull().default("site"),
  unsubscribeToken: varchar("unsubscribe_token", { length: 120 }),
  lastInteractionAt: timestamp("last_interaction_at"),
  unsubscribedAt: timestamp("unsubscribed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const newsletterCampaigns = pgTable("newsletter_campaigns", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  subject: varchar("subject", { length: 240 }).notNull(),
  preheader: varchar("preheader", { length: 260 }).notNull().default(""),
  content: text("content").notNull().default(""),
  senderName: varchar("sender_name", { length: 140 })
    .notNull()
    .default("Landry Kayoyo — Landry Net"),
  senderEmail: varchar("sender_email", { length: 180 }).notNull().default(""),
  replyTo: varchar("reply_to", { length: 180 }).notNull().default(""),
  audience: varchar("audience", { length: 40 }).notNull().default("active"),
  status: varchar("status", { length: 30 }).notNull().default("draft"),
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  totalRecipients: integer("total_recipients").notNull().default(0),
  sentCount: integer("sent_count").notNull().default(0),
  failedCount: integer("failed_count").notNull().default(0),
  lastError: text("last_error"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const newsletterDeliveryLogs = pgTable("newsletter_delivery_logs", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull(),
  subscriberId: integer("subscriber_id"),
  email: varchar("email", { length: 180 }).notNull(),
  status: varchar("status", { length: 30 }).notNull(),
  error: text("error"),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 180 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mediaAssets = pgTable("media_assets", {
  id: serial("id").primaryKey(),
  filename: varchar("filename", { length: 255 }).notNull(),
  url: text("url").notNull().unique(),
  mimeType: varchar("mime_type", { length: 120 }).notNull().default("image/jpeg"),
  sizeBytes: integer("size_bytes").notNull().default(0),
  altText: text("alt_text").notNull().default(""),
  caption: text("caption").notNull().default(""),
  folder: varchar("folder", { length: 60 }).notNull().default("general"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 120 }).notNull().unique(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
