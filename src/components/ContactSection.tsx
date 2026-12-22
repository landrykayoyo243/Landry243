import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { Badge, ButtonLink, Card } from "@/components/ui";

export interface ContactSectionProfile {
  email: string;
  phone: string;
  phoneHref: string;
  whatsappNumber: string;
  whatsappMessage: string;
  location: string;
  availabilityStatus: string;
}

interface ContactSectionProps {
  profile: ContactSectionProfile;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const whatsappHref = `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(
    profile.whatsappMessage
  )}`;

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="space-y-6 lg:col-span-5">
        <Card className="p-7 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="success">{profile.availabilityStatus}</Badge>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-muted)]">
              <Clock className="h-3.5 w-3.5" />
              Réponse &lt; 24h
            </span>
          </div>

          <h3 className="ds-h3 mt-5">Coordonnées directes</h3>
          <p className="ds-body-sm mt-1.5">
            Basé à {profile.location}. Interventions sur site et à distance.
          </p>

          <div className="mt-6 divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
            <a
              href={`mailto:${profile.email}`}
              className="flex items-center gap-3.5 py-4 text-sm text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-primary)]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-primary)]">
                <Mail className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="ds-caption">E-mail</p>
                <p className="truncate font-medium">{profile.email}</p>
              </div>
            </a>

            <a
              href={profile.phoneHref}
              className="flex items-center gap-3.5 py-4 text-sm text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-primary)]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-primary)]">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <p className="ds-caption">Téléphone</p>
                <p className="font-medium">{profile.phone}</p>
              </div>
            </a>

            <div className="flex items-center gap-3.5 pt-4 text-sm text-[var(--color-text-primary)]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-primary)]">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <p className="ds-caption">Localisation</p>
                <p className="font-medium">{profile.location}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card variant="subtle" className="p-7">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-emerald-50 text-[var(--color-success)]">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="space-y-3">
              <div>
                <h4 className="ds-h4">Échange rapide sur WhatsApp</h4>
                <p className="ds-body-sm mt-1">
                  Besoin d&apos;une réponse immédiate ou d&apos;un premier
                  cadrage ? Écrivez-nous directement.
                </p>
              </div>
              <ButtonLink
                href={whatsappHref}
                external
                variant="outline"
                size="sm"
              >
                <MessageCircle className="h-4 w-4 text-[var(--color-success)]" />
                Démarrer la discussion
              </ButtonLink>
            </div>
          </div>
        </Card>
      </div>

      <div className="lg:col-span-7">
        <ContactForm />
      </div>
    </div>
  );
}
