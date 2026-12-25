import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { Badge, ButtonLink } from "@/components/ui";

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
    <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-4">
        <div className="flex items-center gap-3">
          <Badge variant="success">{profile.availabilityStatus}</Badge>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-muted)]">
            <Clock className="h-3.5 w-3.5" />
            &lt; 24h
          </span>
        </div>

        <h2 className="ds-h3 mt-6">Coordonnées</h2>
        <p className="ds-body-sm mt-2">
          Basé à {profile.location}. Interventions sur site et à distance.
        </p>

        <div className="mt-8 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
          <a
            href={`mailto:${profile.email}`}
            className="flex items-center gap-3.5 py-4 text-sm text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-primary)]"
          >
            <Mail className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
            <div className="min-w-0">
              <p className="ds-caption">E-mail</p>
              <p className="truncate font-medium">{profile.email}</p>
            </div>
          </a>

          <a
            href={profile.phoneHref}
            className="flex items-center gap-3.5 py-4 text-sm text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-primary)]"
          >
            <Phone className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
            <div>
              <p className="ds-caption">Téléphone</p>
              <p className="font-medium">{profile.phone}</p>
            </div>
          </a>

          <div className="flex items-center gap-3.5 py-4 text-sm text-[var(--color-text-primary)]">
            <MapPin className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
            <div>
              <p className="ds-caption">Localisation</p>
              <p className="font-medium">{profile.location}</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <ButtonLink href={whatsappHref} external variant="outline" size="sm">
            <MessageCircle className="h-4 w-4 text-[var(--color-success)]" />
            Discuter sur WhatsApp
          </ButtonLink>
        </div>
      </div>

      <div className="lg:col-span-8">
        <ContactForm />
      </div>
    </div>
  );
}
