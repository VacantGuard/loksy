import Image from "next/image";

export function HeroLockPreview() {
  return (
    <div className="relative mx-auto h-full min-h-[24rem] w-full max-w-md md:max-w-none md:min-h-[34rem]">
      {/* Stacked card peek behind the main lockbox */}
      <div
        className="absolute right-0 top-8 bottom-8 w-[42%] translate-x-4 rounded-[1.5rem] bg-mist/60 blur-[1px] md:top-10 md:bottom-10 md:translate-x-6 md:rounded-[2rem]"
        aria-hidden
      />
      <div
        className="absolute right-2 top-4 bottom-4 w-[48%] translate-x-2 rounded-[1.5rem] bg-gradient-to-br from-paper to-mist/80 shadow-[0_16px_40px_rgba(10,17,40,0.08)] md:top-6 md:bottom-6 md:rounded-[2rem]"
        aria-hidden
      />

      <div className="absolute inset-y-0 left-0 right-[12%] overflow-hidden rounded-[1.5rem] shadow-[0_24px_60px_rgba(10,17,40,0.16)] md:rounded-[2rem]">
        <Image
          src="/brand/lockbox-hero.jpg"
          alt="Loksy lockbox mounted and ready"
          fill
          priority
          className="object-cover object-[center_28%]"
          sizes="(max-width: 768px) 100vw, 42vw"
        />
      </div>

      <div className="hero-glass absolute left-2 top-[20%] z-10 w-[min(100%,16.5rem)] rounded-2xl p-3.5 sm:left-0 sm:w-[17rem] sm:p-4 md:-left-8 lg:-left-12">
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
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate">
                  Virtual Lock
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-ink">
                  Demo — Wicker Park Storefront
                </p>
              </div>
              <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-ok/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ok">
                <span className="h-1.5 w-1.5 rounded-full bg-ok" />
                Live
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-steel/10 pt-3">
          {[
            {
              label: "Issue Keys",
              path: "M15 7h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2m6 0V5a3 3 0 0 0-6 0v2m6 0H9",
            },
            {
              label: "Manage Access",
              path: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
            },
            {
              label: "View Activity",
              path: "M4 19V9m6 10V5m6 14v-7m6 7V11",
            },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-paper text-lake">
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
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
