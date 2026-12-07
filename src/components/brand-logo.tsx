import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  /** Pass false to render the mark without a link (e.g. hero). */
  href?: string | false;
  /** Visual size of the mark */
  size?: "nav" | "hero" | "footer" | "sidebar";
  /** Use the light (white ink) mark on dark surfaces. */
  onDark?: boolean;
  priority?: boolean;
  className?: string;
};

const SIZES = {
  nav: { box: "h-11 w-11 sm:h-12 sm:w-12", px: 48 },
  sidebar: { box: "h-14 w-14", px: 56 },
  footer: { box: "h-16 w-16", px: 64 },
  hero: { box: "h-24 w-24 sm:h-28 sm:w-28 md:h-32 md:w-32", px: 128 },
} as const;

export function BrandLogo({
  href = "/",
  size = "nav",
  onDark = false,
  priority = false,
  className = "",
}: BrandLogoProps) {
  const dims = SIZES[size];
  const src = onDark ? "/brand/loksy-logo-light.png" : "/brand/loksy-logo.png";
  const mark = (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${dims.box} ${className}`}
    >
      <Image
        src={src}
        alt="Loksy"
        width={dims.px}
        height={dims.px}
        className="h-full w-full object-contain"
        priority={priority}
      />
    </span>
  );

  if (href === false) return mark;

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2"
      aria-label="Loksy home"
    >
      {mark}
    </Link>
  );
}
