'use client';

import {useRef, useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowRight, ChevronLeft, ChevronRight} from 'lucide-react';
import {Heart} from '@/components/brand/doodles';
import {ProductPhoto} from './product-photo';
import {buttonVariants} from '@/components/ui/button';
import type {MenuItem} from '@/lib/api/menuApi';
import {offsetFrom} from '@/lib/carousel';
import {formatPeso} from '@/lib/shop';
import {FavoritesRing} from '@/components/three/lazy';
import {useWebGL} from '@/components/three/webgl';
import {cn} from '@/lib/utils';

type Item = MenuItem & {categoryName: string};

const SWIPE_PX = 50;

/**
 * Card carousel: the current best seller large in the middle, its neighbours
 * smaller and turned away on each side. Next / Previous, a swipe or the arrow
 * keys slide everything over (.coverflow-* in globals.css; the global
 * reduced-motion rule turns the motion off). Browsers with WebGL get the
 * same cards as polaroids on a turning 3D ring instead.
 */
export function BestSellerShowcase({items}: {items: Item[]}) {
  const [index, setIndex] = useState(0);
  const swipeStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const count = items.length;
  const item = items[index];
  const router = useRouter();
  const webgl = useWebGL();

  const go = (step: number) => setIndex(current => (current + step + count) % count);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Customer favorites"
      className="mt-6 flex flex-col items-center text-center"
      onKeyDown={event => {
        if (event.key === 'ArrowRight') go(1);
        if (event.key === 'ArrowLeft') go(-1);
      }}
    >
      <p className="sr-only" aria-live="polite">
        {item.name}, {index + 1} of {count}
      </p>

      {/* Side cards stick out past this strip; the section clips them (overflow-x-clip). */}
      <div
        className="w-full touch-pan-y py-4 select-none"
        onPointerDown={event => {
          swipeStart.current = event.clientX;
          swiped.current = false;
        }}
        onPointerUp={event => {
          if (swipeStart.current === null) return;
          const dx = event.clientX - swipeStart.current;
          swipeStart.current = null;
          if (Math.abs(dx) > SWIPE_PX) {
            swiped.current = true;
            go(dx < 0 ? 1 : -1);
          }
        }}
        onClickCapture={event => {
          // A swipe that ends on the card must not also open it.
          if (swiped.current) {
            event.preventDefault();
            event.stopPropagation();
            swiped.current = false;
          }
        }}
      >
        {webgl ? (
          <div className="relative mx-auto h-[min(26rem,48svh)] min-h-72 w-full">
            <FavoritesRing
              items={items}
              index={index}
              onCard={i => {
                const offset = offsetFrom(index, i, count);
                if (offset === 0) router.push(`/menu/${items[i].slug}`);
                else go(offset);
              }}
            />
          </div>
        ) : (
          <div className="coverflow-stage relative mx-auto aspect-[4/5] w-[min(72vw,20rem,34svh)] min-w-52">
            {items.map((entry, i) => {
              const offset = offsetFrom(index, i, count);
              const distance = Math.abs(offset);
              const isCurrent = offset === 0;
              const card = (
                <div className={cn('flex h-full flex-col rounded-[1.75rem] border-[3px] border-ink bg-linen p-2.5', isCurrent ? 'shadow-[8px_8px_0_0_var(--ink)]' : 'shadow-[4px_4px_0_0_var(--ink)]')}>
                  <ProductPhoto
                    url={entry.imageUrl}
                    alt={isCurrent ? entry.name : ''}
                    sizes="(min-width: 640px) 320px, 72vw"
                    className="w-full rounded-[1.25rem] border-2 border-ink/25"
                  />
                  <p className="mt-auto truncate px-1 pt-2 font-hand text-xl text-ink">{entry.name}</p>
                </div>
              );
              return (
                <div
                  key={entry.id}
                  className="coverflow-card absolute inset-0"
                  style={{
                    transform: `translateX(${offset * 68}%) scale(${1 - Math.min(distance, 2) * 0.18}) rotateY(${offset * -24}deg)`,
                    opacity: distance > 2 ? 0 : distance === 2 ? 0.35 : distance === 1 ? 0.8 : 1,
                    zIndex: 10 - distance,
                    pointerEvents: distance > 1 ? 'none' : undefined
                  }}
                  aria-hidden={isCurrent ? undefined : true}
                >
                  {isCurrent ? (
                    <Link href={`/menu/${entry.slug}`} className="block h-full rounded-[1.75rem]" draggable={false}>
                      <div className="coverflow-float h-full">{card}</div>
                    </Link>
                  ) : (
                    <button type="button" tabIndex={-1} onClick={() => go(offset)} className="block h-full w-full cursor-pointer text-left">
                      {card}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div key={`text-${item.id}`} className="showcase-text-in mt-4 max-w-md">
        <p className="font-hand text-lg tracking-[0.14em] text-ink-soft uppercase">{item.categoryName}</p>
        <h3 className="mt-1 font-hand text-3xl leading-tight text-ink md:text-4xl">
          {item.name}
          <Heart className="ml-2 inline size-5 -translate-y-1 text-cocoa" />
        </h3>
        <p className="mt-1 font-display text-3xl text-cocoa">
          {formatPeso(item.price)}
          {item.deal && (
            <span className="ml-3 font-hand text-xl text-ink-soft">
              {item.deal.quantity} for {formatPeso(item.deal.price)}
            </span>
          )}
        </p>
        {item.description && <p className="mt-2 line-clamp-2 text-ink-soft">{item.description}</p>}
        <Link href={`/menu/${item.slug}`} className={cn(buttonVariants({variant: 'outline', size: 'sm'}), 'mt-4')}>
          View item
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6 flex w-full max-w-md items-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          className="stamp-shadow flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-linen text-ink transition-colors hover:bg-paper-deep"
          aria-label="Previous favorite"
        >
          <ChevronLeft aria-hidden="true" className="size-6" />
        </button>

        <div className="flex-1">
          <div className="h-2 overflow-hidden rounded-full border border-ink/40 bg-paper-deep" aria-hidden="true">
            <div className="h-full rounded-full bg-cocoa transition-[width] duration-500" style={{width: `${((index + 1) / count) * 100}%`}} />
          </div>
          <p className="mt-1.5 font-hand text-lg text-ink-soft">
            {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          className="stamp-shadow flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-cocoa text-cream transition-colors hover:bg-cocoa-dark"
          aria-label="Next favorite"
        >
          <ChevronRight aria-hidden="true" className="size-6" />
        </button>
      </div>
    </div>
  );
}
