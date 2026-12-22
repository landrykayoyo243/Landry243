import Link from "next/link";
import { siteProfile } from "@/data/site";

interface BrandMarkProps {
  size?: "sm" | "md";
  onClick?: () => void;
}

export function BrandMark({ size = "sm", onClick }: BrandMarkProps) {
  const imgSize = size === "md" ? "h-10 w-10" : "h-9 w-9";
  const textSize = size === "md" ? "text-lg" : "text-[16px]";

  return (
    <Link
      href="/"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
    >
      <img
        src={siteProfile.logoImage}
        alt={siteProfile.brandName}
        className={`${imgSize} shrink-0 rounded-md object-contain`}
      />
      <span
        className={`${textSize} font-semibold tracking-tight text-[var(--color-text-primary)]`}
      >
        Landry{" "}
        <span className="text-[var(--color-primary)]">Net</span>
      </span>
    </Link>
  );
}
