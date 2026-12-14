'use client';

import Link from 'next/link';
import {Trash2} from 'lucide-react';
import {QuantityStepper} from './quantity-stepper';
import {ProductPhoto} from '@/components/menu/product-photo';
import {MAX_PER_ITEM} from '@/lib/cart/cart-store';
import {useCheckedCart} from '@/lib/cart/use-checked-cart';
import {formatPeso} from '@/lib/shop';
import {cn} from '@/lib/utils';

/** The cart's items with quantity and remove controls (cart page and cart drawer). */
export function CartLines({className, onNavigate}: {className?: string; onNavigate?: () => void}) {
  const {lines, setQuantity, remove} = useCheckedCart();
  return (
    <ul className={cn('divide-y-2 divide-dashed divide-ink/20', className)}>
      {lines.map(line => (
        <li key={line.menuItemId} className={cn('flex flex-wrap items-center gap-4 py-5', !line.available && 'opacity-70')}>
          <ProductPhoto url={line.imageUrl} alt="" sizes="80px" className="w-20 shrink-0" />
          <div className="min-w-[9rem] flex-1">
            <Link href={`/menu/${line.slug}`} onClick={onNavigate} className="font-hand text-2xl leading-tight text-ink hover:text-cocoa hover:underline">
              {line.name}
            </Link>
            <p className="text-ink-soft">
              {formatPeso(line.unitPrice)} each
              {line.deal && ` · any ${line.deal.quantity} for ${formatPeso(line.deal.price)}`}
            </p>
            {!line.available && (
              <p className="mt-1 font-bold text-tomato">Sold out right now. Please remove it to check out.</p>
            )}
          </div>
          <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
            {line.available ? (
              <QuantityStepper
                size="sm"
                value={line.quantity}
                max={MAX_PER_ITEM}
                onChange={next => setQuantity(line.menuItemId, next)}
                label={`Quantity of ${line.name}`}
              />
            ) : (
              <span />
            )}
            <p className="min-w-20 text-right text-lg font-bold tabular-nums">
              {formatPeso(line.unitPrice * line.quantity)}
            </p>
            <button
              type="button"
              onClick={() => remove(line.menuItemId)}
              className="flex size-11 items-center justify-center rounded-full text-ink-soft hover:bg-tomato/10 hover:text-tomato"
              aria-label={`Remove ${line.name} from cart`}
            >
              <Trash2 aria-hidden="true" className="size-5" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
