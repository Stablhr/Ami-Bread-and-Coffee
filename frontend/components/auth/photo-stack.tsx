'use client';

import {useEffect, useState} from 'react';
import Image from 'next/image';
import {Heart} from '@/components/brand/doodles';

const PHOTOS = [
  {src: '/images/shop-interior.webp', caption: 'fresh from home'},
  {src: '/products/plain-sourdough.webp', caption: 'baked every morning'},
  {src: '/products/campfire-moka.webp', caption: 'and a good cup'}
];

const TURN_MS = 4500;

/**
 * Polaroids of the shop piled on the counter. Every few seconds the top one
 * slides to the back of the pile. Stays still for reduced-motion visitors.
 */
export function PhotoStack() {
  const [top, setTop] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setTop(current => (current + 1) % PHOTOS.length), TURN_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative mx-auto my-10 aspect-[5/6] w-full max-w-sm" aria-hidden="true">
      {PHOTOS.map((photo, i) => {
        // 0 = on top, 1 = just under, 2 = at the back
        const depth = (i - top + PHOTOS.length) % PHOTOS.length;
        return (
          <figure
            key={photo.src}
            className="absolute inset-0 bg-linen p-3 pb-12 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.7)] transition-all duration-700 ease-out"
            style={{
              zIndex: PHOTOS.length - depth,
              transform: `translate(${depth * 18}px, ${depth * -10}px) rotate(${[-3, 5, -8][depth]}deg) scale(${1 - depth * 0.05})`,
              filter: depth === 0 ? undefined : 'brightness(0.85)'
            }}
          >
            <div className="relative h-full overflow-hidden">
              <Image src={photo.src} alt="" fill sizes="(min-width: 1024px) 384px, 0px" className="object-cover sepia-[0.15]" />
            </div>
            <figcaption className="absolute inset-x-0 bottom-2.5 text-center font-hand text-2xl text-ink">
              {photo.caption} <Heart className="inline size-4 text-cocoa" />
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
