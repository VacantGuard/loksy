import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  /** Pass false to render the mark without a link (e.g. hero). */
  href?: string | false;
  /** Visual size of the mark */
  size?: "nav" | "hero" | "footer" | "sidebar";
  /** Use the light (white ink) mark on dark surfaces. */
  onDark?: boolean;
  /** Compact lock + wordmark used in marketing header. */
  wordmark?: boolean;
  priority?: boolean;
  className?: string;
};

const SIZES = {
  nav: { box: "h-11 w-11 sm:h-12 sm:w-12", px: 48 },
  sidebar: { box: "h-14 w-14", px: 56 },
  footer: { box: "h-16 w-16", px: 64 },
  hero: { box: "h-24 w-24 sm:h-28 sm:w-28 md:h-32 md:w-32", px: 128 },
} as const;

function WordmarkMark({ onDark = false }: { onDark?: boolean }) {
  const ink = onDark ? "#ffffff" : "#0a1128";
  const accent = "#ff6b00";
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 36 44"
        className="h-8 w-7 sm:h-9 sm:w-8"
        aria-hidden
      >
        <path
          d="M10 18.5V13a8 8 0 0 1 16 0v5.5"
          fill="none"
          stroke={ink}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <rect
          x="5"
          y="18"
          width="26"
          height="22"
          rx="5"
          fill="none"
          stroke={ink}
          strokeWidth="3.2"
        />
        <circle cx="18" cy="29" r="2.6" fill={accent} />
      </svg>
      <span
        className="text-[1.35rem] font-extrabold tracking-tight sm:text-[1.5rem]"
        style={{ color: ink }}
      >
        L
        <span className="relative inline-block">
          o
          <span
            className="absolute left-1/2 top-[42%] h-[0.28em] w-[0.28em] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: accent }}
            aria-hidden
          />
        </span>
        ksy
      </span>
    </span>
  );
}

export function BrandLogo({
  href = "/",
  size = "nav",
  onDark = false,
  wordmark = false,
  priority = false,
  className = "",
}: BrandLogoProps) {
  const dims = SIZES[size];
  const src = onDark ? "/brand/loksy-logo-light.png" : "/brand/loksy-logo.png";
  const mark = wordmark ? (
    <span className={className}>
      <WordmarkMark onDark={onDark} />
    </span>
  ) : (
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
