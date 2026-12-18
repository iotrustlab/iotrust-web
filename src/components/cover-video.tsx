'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Play } from 'lucide-react';

type CoverVideoProps = {
  youtubeId: string;
  title: string;
  image: string;
  alt: string;
  label?: string;
  sizes?: string;
};

// A cover image that turns into a YouTube player when clicked. The player
// (and its requests to YouTube) loads only after a visitor chooses to watch.
export function CoverVideo({ youtubeId, title, image, alt, label, sizes }: CoverVideoProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <figure className="relative aspect-video w-full overflow-hidden rounded-lg bg-gray-950 ring-1 ring-gray-300 dark:ring-white/15">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${title}`}
          className="group/play absolute inset-0 block h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-400"
        >
          <Image
            src={image}
            alt={alt}
            fill
            className="object-cover transition-transform duration-500 group-hover/play:scale-[1.02]"
            sizes={sizes}
          />
          <span className="absolute inset-0 bg-black/10 transition-colors duration-300 group-hover/play:bg-black/25" />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-950 shadow-lg ring-1 ring-black/10 transition-transform duration-300 group-hover/play:scale-105 sm:h-20 sm:w-20">
            <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" aria-hidden="true" />
          </span>
          {label ? (
            <span className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white sm:bottom-4 sm:left-4">
              {label}
            </span>
          ) : null}
        </button>
      )}
    </figure>
  );
}
