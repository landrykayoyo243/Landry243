"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ButtonLink } from "@/components/ui";
import { servicesList, siteProfile } from "@/data/site";

const desktopLinks = [
  { href: "/services", label: "Services" },
  { href: "/projets", label: "Réalisations" },
  { href: "/a-propos", label: "À propos" },
  { href: "/blog", label: "Blog" },
];

const drawerLinks = [
  { href: "/", label: "Accueil" },
  { href: "/services", label: "Services" },
  { href: "/projets", label: "Réalisations" },
  { href: "/a-propos", label: "À propos" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Prendre contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-white/85 backdrop-blur-xl">
        <div className="ds-container flex h-[68px] items-center justify-between">
          <BrandMark onClick={() => setOpen(false)} />

          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Navigation principale"
          >
            {desktopLinks.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-4 py-1.5 text-[13px] transition-all duration-150 ${
                    active
                      ? "bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary)]"
                      : "font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center md:flex">
            <ButtonLink href="/contact" variant="primary" size="sm">
              Prendre contact
              <ArrowRight className="h-3.5 w-3.5" />
            </ButtonLink>
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-bg-subtle)] md:hidden cursor-pointer"
            aria-label="Ouvrir le menu"
            aria-expanded={open}
            aria-controls="mobile-slide-drawer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Backdrop (click outside to close) */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden={!open}
        className={`fixed inset-0 z-50 bg-[var(--color-secondary)]/45 backdrop-blur-xs transition-opacity duration-300 md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Right slide-over drawer matching Design System */}
      <aside
        id="mobile-slide-drawer"
        aria-label="Navigation mobile"
        aria-hidden={!open}
        className={`fixed inset-y-0 right-0 z-50 flex h-[100dvh] w-[86%] max-w-[360px] flex-col overflow-y-auto bg-[var(--color-secondary)] text-white shadow-2xl transition-transform duration-300 ease-out md:hidden ${
          open ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(26,75,255,0.22),transparent_60%)]"
          aria-hidden
        />

        <div className="relative flex flex-1 flex-col px-7 pb-10 pt-6">
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              tabIndex={open ? 0 : -1}
              aria-label="Fermer le menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:bg-white/15 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
            Navigation
          </p>

          <nav className="mt-4 flex flex-col gap-1">
            {drawerLinks.map((link, idx) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              const num = String(idx + 1).padStart(2, "0");

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className={`group flex items-baseline gap-4 rounded-xl px-2 py-2.5 transition-colors ${
                    active ? "text-white" : "text-white/80 hover:text-white"
                  }`}
                >
                  <span
                    className={`font-sans text-[11px] font-medium tabular-nums ${
                      active ? "text-[var(--color-primary)]" : "text-white/35"
                    }`}
                  >
                    {num}
                  </span>
                  <span className="font-[var(--font-serif)] text-[22px] font-medium tracking-tight">
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-9 border-t border-white/10 pt-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
              Services
            </p>
            <ul className="mt-3.5 space-y-3">
              {servicesList.map((srv) => (
                <li key={srv.id}>
                  <Link
                    href={`/services/${srv.slug}`}
                    tabIndex={open ? 0 : -1}
                    onClick={() => setOpen(false)}
                    className="block text-sm leading-snug text-white/75 transition-colors hover:text-white"
                  >
                    {srv.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 border-t border-white/10 pt-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
              Suivez-moi
            </p>
            <ul className="mt-3.5 space-y-3">
              {[
                { label: "LinkedIn", href: siteProfile.linkedinUrl },
                { label: "YouTube", href: siteProfile.youtubeUrl },
                { label: "X", href: siteProfile.xUrl },
                { label: "Facebook", href: siteProfile.facebookUrl },
              ].map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={open ? 0 : -1}
                    className="inline-flex items-center gap-1.5 text-sm text-white/75 transition-colors hover:text-white"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-white/45" />
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/blog#newsletter"
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center text-sm text-white/75 transition-colors hover:text-white"
                >
                  Newsletter
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </>
  );
}
