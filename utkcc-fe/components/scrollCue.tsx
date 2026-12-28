'use client';

import { useEffect, useState } from 'react';

// Pinned to the bottom of the first screen so visitors know there is more
// below the intro; it fades away once they start scrolling.
export default function ScrollCue({
  label,
  targetId,
}: {
  label: string;
  targetId: string;
}) {
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const update = () => {
      // On tall screens (a tablet held upright) the next section already
      // shows, and the cue would sit on top of it.
      const target = document.getElementById(targetId);
      const targetTop = target
        ? target.getBoundingClientRect().top + window.scrollY
        : Infinity;
      setAtTop(window.scrollY < 40 && targetTop > window.innerHeight - 72);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [targetId]);

  return (
    <a
      href={`#${targetId}`}
      aria-hidden={!atTop || undefined}
      tabIndex={atTop ? undefined : -1}
      onClick={event => {
        event.preventDefault();
        document
          .getElementById(targetId)
          ?.scrollIntoView({ behavior: 'smooth' });
      }}
      className={`fixed bottom-4 left-1/2 z-40 inline-flex -translate-x-1/2 flex-col items-center gap-0.5 text-xs md:max-lg:hidden font-bold text-slate-400 transition-[opacity,color] duration-500 hover:text-kcc-theme ${
        atTop ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <span>{label}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="h-[18px] w-[18px] animate-[scroll-cue-bob_1.8s_ease-in-out_infinite] fill-none motion-reduce:animate-none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
