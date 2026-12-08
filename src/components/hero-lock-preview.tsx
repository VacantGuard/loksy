import Image from "next/image";

export function HeroLockPreview() {
  return (
    <div className="relative mx-auto w-full max-w-lg md:max-w-none">
      <div className="relative overflow-hidden rounded-[1.75rem] shadow-[0_24px_60px_rgba(20,35,61,0.18)]">
        <Image
          src="/brand/lockbox-hero.jpg"
          alt="Loksy lockbox mounted and ready"
          width={1200}
          height={900}
          priority
          className="h-auto w-full object-cover"
          sizes="(max-width: 768px) 100vw, 48vw"
        />
      </div>

      <div className="hero-glass absolute left-3 top-[18%] z-10 w-[min(100%,17.5rem)] -translate-y-2 rounded-2xl p-3.5 sm:left-0 sm:w-72 sm:p-4 md:-left-6 lg:-left-10">
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-brass"
            aria-hidden
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <circle cx="12" cy="16" r="1.5" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate">
                Virtual Lock
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-ok/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ok">
                <span className="h-1.5 w-1.5 rounded-full bg-ok" />
                Live
              </span>
            </div>
            <p className="mt-1 truncate text-sm font-semibold text-ink">
              Demo — Wicker Park storefront
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-steel/10 pt-3">
          {[
            { label: "Issue Keys", path: "M7 7h7l3 3v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm7 0v3h3" },
            { label: "Manage Access", path: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" },
            { label: "View Activity", path: "M4 19V9m6 10V5m6 14v-7m6 7V11" },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-paper text-lake">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d={item.path} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <p className="mt-1.5 text-[10px] font-medium leading-tight text-slate">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
