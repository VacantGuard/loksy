import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  /** Pass false to render the mark without a link (e.g. hero). */
  href?: string | false;
  /** Visual size of the mark */
  size?: "nav" | "hero" | "footer" | "sidebar";
  /** On dark surfaces, sit the logo on a light plate so the white artboard reads cleanly */
  onDark?: boolean;
  priority?: boolean;
  className?: string;
};

const SIZES = {
  nav: { box: "h-10 w-10 sm:h-11 sm:w-11", px: 44 },
  sidebar: { box: "h-12 w-12", px: 48 },
  footer: { box: "h-14 w-14", px: 56 },
  hero: { box: "h-28 w-28 sm:h-36 sm:w-36 md:h-44 md:w-44", px: 176 },
} as const;

export function BrandLogo({
  href = "/",
  size = "nav",
  onDark = false,
  priority = false,
  className = "",
}: BrandLogoProps) {
  const dims = SIZES[size];
  const mark = (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md ${
        onDark ? "bg-white shadow-sm shadow-black/20" : "bg-white"
      } ${dims.box} ${className}`}
    >
      <Image
        src="/brand/loksy-logo.jpg"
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
