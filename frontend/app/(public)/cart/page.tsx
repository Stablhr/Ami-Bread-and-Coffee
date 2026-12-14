'use client';

import Link from 'next/link';
import {ArrowRight, ShoppingBasket} from 'lucide-react';
import {RequireRole} from '@/components/auth/require-role';
import {CartLines} from '@/components/cart/cart-lines';
import {OrderSummary} from '@/components/cart/order-summary';
import {SectionHeading} from '@/components/brand/section-heading';
import {buttonVariants} from '@/components/ui/button';
import {useCheckedCart} from '@/lib/cart/use-checked-cart';
import {cn} from '@/lib/utils';

export default function CartPage() {
  return <RequireRole role="user">{() => <Cart />}</RequireRole>;
}

function Cart() {
  const {lines, totals, hasUnavailable, count} = useCheckedCart();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:px-8 md:py-16">
      <SectionHeading as="h1" kicker="almost yours" title="Your cart" />

      {lines.length === 0 ? (
        <div className="mt-10 rounded-[1.75rem] border-2 border-dashed border-ink/50 bg-linen p-8 text-center">
          <ShoppingBasket aria-hidden="true" className="mx-auto size-12 text-cocoa" />
          <p className="mt-4 font-hand text-2xl">Your cart is empty.</p>
          <p className="mt-1 text-ink-soft">Browse the menu and tap the + next to anything you like.</p>
          <Link href="/menu" className={`${buttonVariants({size: 'lg'})} mt-6`}>
            Browse the menu
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
          <CartLines className="rounded-[1.75rem] border-2 border-ink bg-linen px-5" />

          <aside className="rounded-[1.75rem] border-[3px] border-ink bg-linen p-6 shadow-[6px_6px_0_0_var(--ink)] lg:sticky lg:top-40">
            <h2 className="text-2xl">Order summary</h2>
            <div className="mt-5">
              <OrderSummary {...totals} itemCount={count} />
            </div>
            {hasUnavailable && (
              <p className="mt-4 font-bold text-tomato">Remove sold-out items to continue.</p>
            )}
            <Link
              href="/checkout"
              aria-disabled={hasUnavailable}
              className={cn(
                buttonVariants({size: 'lg'}),
                'mt-6 w-full',
                hasUnavailable && 'pointer-events-none opacity-50'
              )}
            >
              Checkout
              <ArrowRight aria-hidden="true" />
            </Link>
            <p className="mt-4 text-sm text-ink-soft">
              Pick-up only for now. You&apos;ll choose a pickup time and pay when you collect your order.
            </p>
            <Link href="/menu" className="mt-3 inline-block font-bold text-cocoa underline underline-offset-4">
              Keep browsing
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
