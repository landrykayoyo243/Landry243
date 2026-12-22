import Link from "next/link";
import { Linkedin, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { Reveal } from "@/components/Reveal";
import { getSiteProfile } from "@/lib/queries";

export async function Footer() {
  const siteProfile = await getSiteProfile();
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50 text-[var(--color-text-secondary)]">
      <Reveal className="ds-container py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="space-y-4 lg:col-span-5">
            <BrandMark size="md" />
            <p className="max-w-sm text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {siteProfile.tagline}
            </p>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              {siteProfile.location}
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-3">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Navigation
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="transition-colors hover:text-[var(--color-primary)]">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/services" className="transition-colors hover:text-[var(--color-primary)]">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/projets" className="transition-colors hover:text-[var(--color-primary)]">
                  Réalisations
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className="transition-colors hover:text-[var(--color-primary)]">
                  À propos
                </Link>
              </li>
              <li>
                <Link href="/blog" className="transition-colors hover:text-[var(--color-primary)]">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-[var(--color-primary)]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Réseaux */}
          <div className="lg:col-span-4">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Contact &amp; Réseaux
            </p>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${siteProfile.email}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-[var(--color-primary)]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                  <span className="truncate">{siteProfile.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={siteProfile.phoneHref}
                  className="inline-flex items-center gap-2 transition-colors hover:text-[var(--color-primary)]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                  <span>{siteProfile.phone}</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5 pt-2">
                <a
                  href={siteProfile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
                <a
                  href={siteProfile.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  aria-label="YouTube"
                >
                  <Youtube className="h-4 w-4" />
                </a>
                <a
                  href={siteProfile.xUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  aria-label="X"
                >
                  𝕏
                </a>
                <a
                  href={siteProfile.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  aria-label="Facebook"
                >
                  f
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-text-muted)] sm:flex-row">
          <p>
            © {new Date().getFullYear()} Landry Net · {siteProfile.name}
          </p>
          <p>{siteProfile.location}</p>
        </div>
      </Reveal>
    </footer>
  );
}
