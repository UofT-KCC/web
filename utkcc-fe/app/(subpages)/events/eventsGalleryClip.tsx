'use client';

import { useEffect, useRef } from 'react';

type EventsGalleryClipProps = {
  src: string;
  poster: string;
  aspectRatio: string;
  label?: string;
};

// A muted, looping clip that only plays while it is actually visible
// (IntersectionObserver also accounts for the gallery's overflow clipping).
export default function EventsGalleryClip({
  src,
  poster,
  aspectRatio,
  label,
}: EventsGalleryClipProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let inView = false;
    const sync = () => {
      if (inView && document.visibilityState === 'visible') {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { threshold: 0.15 },
    );
    observer.observe(video);
    // Browsers refuse to start video in background tabs, so retry on return.
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-xl bg-gray-100">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className="block h-auto w-full object-cover"
        style={{ aspectRatio }}
      />
      <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-black/5" />
    </div>
  );
}
