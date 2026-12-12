export function HeroLockPreview() {
  return (
    <div className="relative mx-auto h-full min-h-[22rem] w-full max-w-md md:max-w-none md:min-h-[32rem]">
      <div
        className="absolute right-0 top-8 bottom-8 w-[42%] translate-x-4 rounded-[1.5rem] bg-mist/60 blur-[1px] md:top-10 md:bottom-10 md:translate-x-6 md:rounded-[2rem]"
        aria-hidden
      />
      <div
        className="absolute right-2 top-4 bottom-4 w-[48%] translate-x-2 rounded-[1.5rem] bg-gradient-to-br from-paper to-mist/80 shadow-[0_16px_40px_rgba(10,17,40,0.08)] md:top-6 md:bottom-6 md:rounded-[2rem]"
        aria-hidden
      />

      <div className="absolute inset-y-0 left-0 right-[12%] overflow-hidden rounded-[1.5rem] bg-[#d7e6f0] shadow-[0_24px_60px_rgba(10,17,40,0.16)] md:rounded-[2rem]">
        {/* Native img keeps the animated GIF looping (next/image can freeze GIFs). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/hero-lockbox.gif"
          alt="Loksy lockbox with Chicago skyline"
          className="h-full w-full object-cover object-center"
          width={507}
          height={495}
          decoding="async"
          fetchPriority="high"
        />
      </div>
    </div>
  );
}
