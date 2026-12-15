'use client';

import {useState} from 'react';
import Link from 'next/link';
import {ArrowRight, ShoppingBasket} from 'lucide-react';
import {CartLines} from './cart-lines';
import {OrderSummary} from './order-summary';
import {EmptyState} from '@/components/layout/empty-state';
import {buttonVariants} from '@/components/ui/button';
import {Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger} from '@/components/ui/sheet';
import {useCart} from '@/lib/cart/cart-store';
import {useCheckedCart} from '@/lib/cart/use-checked-cart';
import {useIsCustomer} from '@/lib/hooks/auth/useIsCustomer';
import {cn} from '@/lib/utils';

/** Header basket with a count badge. Opens the cart in a drawer from the right. */
export function CartButton({className}: {className?: string}) {
  const {count} = useCart();
  const {isCustomer} = useIsCustomer();
  const [open, setOpen] = useState(false);
  if (!isCustomer) return null;
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className={cn(
          'relative inline-flex size-12 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-linen text-ink hover:bg-paper-deep',
          className
        )}
        aria-label={count > 0 ? `Cart, ${count} item${count === 1 ? '' : 's'}` : 'Cart, empty'}
      >
        <ShoppingBasket aria-hidden="true" className="size-6" />
        {count > 0 && (
          <span
            key={count}
            aria-hidden="true"
            className="cart-bump absolute -right-1.5 -top-1.5 flex min-w-6 items-center justify-center rounded-full border-2 border-paper bg-cocoa px-1 text-xs font-extrabold text-cream"
          >
            {count > 99 ? '99+' : count}
          </span>
        )}
      </SheetTrigger>
      <SheetContent side="right">
        <CartDrawerBody close={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

function CartDrawerBody({close}: {close: () => void}) {
  const {lines, totals, hasUnavailable, count} = useCheckedCart();

  return (
    <>
      <SheetHeader className="border-b-2 border-dashed border-ink/30">
        <p className="font-script text-lg text-cocoa">almost yours</p>
        <SheetTitle>Your cart</SheetTitle>
        <SheetDescription>Pick-up only. You pay when you collect your order.</SheetDescription>
      </SheetHeader>

      {lines.length === 0 ? (
        <EmptyState
          className="flex-1 justify-center p-8"
          title="Your cart is empty."
          body="Tap the + next to anything on the menu."
          action={{href: '/menu', label: 'Browse the menu'}}
          onAction={close}
        />
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-5">
            <CartLines onNavigate={close} />
          </div>
          <SheetFooter className="border-t-[3px] border-ink bg-linen">
            <OrderSummary {...totals} itemCount={count} />
            {hasUnavailable && <p className="font-bold text-tomato">Remove sold-out items to continue.</p>}
            <Link
              href="/checkout"
              onClick={close}
              aria-disabled={hasUnavailable}
              className={cn(buttonVariants({size: 'lg'}), 'mt-2 w-full', hasUnavailable && 'pointer-events-none opacity-50')}
            >
              Checkout
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/cart" onClick={close} className="text-center font-bold text-cocoa underline underline-offset-4">
              View full cart
            </Link>
          </SheetFooter>
        </>
      )}
    </>
  );
}
