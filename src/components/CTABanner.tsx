import { ArrowRight, MessageCircle } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { siteProfile as siteProfileFallback } from "@/data/site";
import { getSiteProfile } from "@/lib/queries";

interface CTABannerProps {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  whatsappText?: string;
  showWhatsApp?: boolean;
}

export async function CTABanner({
  title = "Un projet ou un besoin d'audit ?",
  description = "Discutons de votre infrastructure, de la sécurité de vos données ou de votre future application web.",
  primaryLabel = "Prendre contact",
  primaryHref = "/contact",
  whatsappText = siteProfileFallback.whatsappMessage,
  showWhatsApp = true,
}: CTABannerProps) {
  const siteProfile = await getSiteProfile();
  const whatsappHref = `https://wa.me/${siteProfile.whatsappNumber}?text=${encodeURIComponent(
    whatsappText
  )}`;

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-lg)] bg-[var(--color-secondary)] p-8 text-white shadow-[var(--shadow-md)] sm:p-12 lg:p-16">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(26,75,255,0.28),transparent_55%)]"
        aria-hidden
      />
      <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-xl space-y-3">
          <h2 className="ds-h2 text-white!">{title}</h2>
          <p className="text-sm leading-relaxed text-white/75 sm:text-base">
            {description}
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <ButtonLink href={primaryHref} variant="white" size="lg">
            {primaryLabel}
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
          {showWhatsApp && (
            <ButtonLink
              href={whatsappHref}
              external
              variant="ghost"
              size="lg"
              className="border border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </ButtonLink>
          )}
        </div>
      </div>
    </div>
  );
}
