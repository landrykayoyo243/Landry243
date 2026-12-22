export type SubscriberStatus = "active" | "unsubscribed" | "pending" | "invalid";

export interface NewsletterSubscriberRow {
  id: number;
  email: string;
  name: string | null;
  active: boolean;
  status: string;
  source: string;
  unsubscribeToken: string | null;
  lastInteractionAt: string | null;
  unsubscribedAt: string | null;
  createdAt: string;
}

export type CampaignStatus =
  | "draft"
  | "scheduled"
  | "sending"
  | "sent"
  | "partial"
  | "failed";

export interface NewsletterCampaignRow {
  id: number;
  name: string;
  subject: string;
  preheader: string;
  content: string;
  senderName: string;
  senderEmail: string;
  replyTo: string;
  audience: string;
  status: string;
  scheduledAt: string | null;
  sentAt: string | null;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterDeliveryLogRow {
  id: number;
  campaignId: number;
  subscriberId: number | null;
  email: string;
  status: string;
  error: string | null;
  sentAt: string;
}

export interface NewsletterSettingsData {
  newsletterName: string;
  senderName: string;
  senderEmail: string;
  replyTo: string;
  footerText: string;
  contactInfo: string;
  includeSocialLinks: boolean;
}

export interface SmtpStatusData {
  configured: boolean;
  host: string | null;
  port: number;
  secure: boolean;
  from: string | null;
  userMasked: string | null;
}
