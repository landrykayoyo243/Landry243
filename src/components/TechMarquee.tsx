import type { ReactNode } from "react";

interface TechItem {
  name: string;
  svg: ReactNode;
}

const techItems: TechItem[] = [
  {
    name: "Linux",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" aria-hidden>
        <path d="M12 3c-2.5 0-4 2-4 5 0 1.6-.8 3-1.7 4.4C5.4 13.8 5 15.2 5 16.5 5 19.2 7.8 21 12 21s7-1.8 7-4.5c0-1.3-.4-2.7-1.3-4.1C16.8 11 16 9.6 16 8c0-3-1.5-5-4-5Z" />
        <path d="M9.5 9.5h.01M14.5 9.5h.01M10 12.5c1.3.7 2.7.7 4 0" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "Cisco",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M4 13v-2M8 15V9M12 17V7M16 15V9M20 13v-2" />
      </svg>
    ),
  },
  {
    name: "GNS3",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="12" cy="5.5" r="2.2" />
        <circle cx="5.5" cy="17.5" r="2.2" />
        <circle cx="18.5" cy="17.5" r="2.2" />
        <path d="M10.7 7.4 6.8 15.6M13.3 7.4l3.9 8.2M7.7 17.5h8.6" />
      </svg>
    ),
  },
  {
    name: "Fortinet",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" aria-hidden>
        <path d="M12 3 4 7v5c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V7l-8-4Z" strokeLinejoin="round" />
        <path d="M9 12h6M12 9v6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "Windows Server",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
        <path d="M3 5.5 10.5 4.4v7.1H3V5.5Zm8.5-1.3L21 2.8v8.7h-9.5V4.2ZM3 12.5h7.5v7.1L3 18.5v-6Zm8.5 0H21v8.7l-9.5-1.4v-7.3Z" />
      </svg>
    ),
  },
  {
    name: "Next.js",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M9 15.5v-7l7.5 9.5M15 8.5v4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: "TypeScript",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" aria-hidden>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M7.5 11h5M10 11v6M17 11.8c-.4-.5-1-.8-1.8-.8-1 0-1.7.6-1.7 1.4 0 2 3.7 1.1 3.7 3.2 0 .9-.8 1.5-1.9 1.5-.9 0-1.6-.3-2.1-.9" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "PostgreSQL",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" aria-hidden>
        <ellipse cx="12" cy="6.5" rx="7" ry="3" />
        <path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" />
      </svg>
    ),
  },
  {
    name: "Docker",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" aria-hidden>
        <path d="M7 10h2v2H7zM10 10h2v2h-2zM13 10h2v2h-2zM10 7h2v2h-2zM3 14h14c2 0 3.5-1 4-2.5-.8-.4-2-.4-2.8.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 14c0 3.2 2.5 5 6.5 5 4.8 0 8.5-2.2 9.5-6" strokeLinecap="round" />
      </svg>
    ),
  },
];

function MarqueeTrack({ hidden = false }: { hidden?: boolean }) {
  return (
    <div
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-8 pr-8"
    >
      {techItems.map((item) => (
        <div
          key={item.name}
          className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-primary)] sm:text-[13px]"
        >
          <span className="text-[var(--color-primary)]">{item.svg}</span>
          <span>{item.name}</span>
        </div>
      ))}
    </div>
  );
}

export function TechMarquee() {
  return (
    <div className="mt-14 border-t border-[var(--color-border)] pt-7 sm:mt-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
          Environnements
        </span>

        <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="ds-marquee flex w-max py-1">
            <MarqueeTrack />
            <MarqueeTrack hidden />
          </div>
        </div>
      </div>
    </div>
  );
}
