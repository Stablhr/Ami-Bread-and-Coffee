'use client';

import {useState} from 'react';
import Link from 'next/link';
import {ArrowRight, ChevronLeft, ChevronRight} from 'lucide-react';
import {Heart} from '@/components/brand/doodles';
import {ProductPhoto} from './product-photo';
import {buttonVariants} from '@/components/ui/button';
import type {MenuItem} from '@/lib/api/menuApi';
import {formatPeso} from '@/lib/shop';
import {cn} from '@/lib/utils';

type Item = MenuItem & {categoryName: string};

/**
 * One best seller at a time in the middle of the page. Next / Previous swing
 * the next product in with a 3D turn (.showcase-* in globals.css; the global
 * reduced-motion rule turns the motion off).
 */
export function BestSellerShowcase({items}: {items: Item[]}) {
  const [{index, dir}, setView] = useState<{index: number; dir: 'next' | 'prev'}>({index: 0, dir: 'next'});
  const count = items.length;
  const item = items[index];

  const go = (step: 1 | -1) => setView({index: (index + step + count) % count, dir: step === 1 ? 'next' : 'prev'});
  const jump = (to: number) => to !== index && setView({index: to, dir: to > index ? 'next' : 'prev'});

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

      <div className="showcase-stage w-[min(100%,22rem,36svh)] min-w-56">
        <Link key={`photo-${item.id}`} href={`/menu/${item.slug}`} className={cn('block rounded-[2rem]', `showcase-in-${dir}`)}>
          <div className="showcase-float">
            <ProductPhoto
              url={item.imageUrl}
              alt={item.name}
              sizes="(min-width: 640px) 448px, 90vw"
              className="w-full rounded-[2rem] border-[3px] border-ink shadow-[8px_8px_0_0_var(--ink)]"
            />
          </div>
        </Link>
      </div>

      <div key={`text-${item.id}`} className="showcase-text-in mt-6 max-w-md">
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

      <div className="mt-6 flex items-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          className="stamp-shadow flex size-14 items-center justify-center rounded-full border-2 border-ink bg-linen text-ink transition-colors hover:bg-paper-deep"
          aria-label="Previous favorite"
        >
          <ChevronLeft aria-hidden="true" className="size-6" />
        </button>

        <div className="flex items-center gap-2">
          {items.map((entry, i) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => jump(i)}
              aria-label={`Show ${entry.name}`}
              aria-current={i === index ? 'true' : undefined}
              className="flex size-8 items-center justify-center"
            >
              <span
                className={cn(
                  'block h-2.5 rounded-full transition-all duration-300',
                  i === index ? 'w-7 bg-cocoa' : 'w-2.5 bg-ink/30 hover:bg-ink/50'
                )}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          className="stamp-shadow flex size-14 items-center justify-center rounded-full border-2 border-ink bg-cocoa text-cream transition-colors hover:bg-cocoa-dark"
          aria-label="Next favorite"
        >
          <ChevronRight aria-hidden="true" className="size-6" />
        </button>
      </div>
      <p className="mt-2 font-hand text-lg text-ink-soft">
        {index + 1} / {count}
      </p>
    </div>
  );
}
