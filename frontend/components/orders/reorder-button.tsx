'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {RotateCcw} from 'lucide-react';
import {Button} from '@/components/ui/button';
import type {Order} from '@/lib/api/ordersApi';
import {useCart} from '@/lib/cart/cart-store';
import {useLiveMenu} from '@/lib/hooks/orders/useOrders';

/**
 * Puts a past order's items back in the cart at today's menu prices.
 * Items that are sold out or no longer on the menu are skipped and named.
 */
export function ReorderButton({order, className}: {order: Order; className?: string}) {
  const router = useRouter();
  const {add} = useCart();
  const {data: categories, isPending} = useLiveMenu();
  const [skipped, setSkipped] = useState<string[] | null>(null);

  const reorder = () => {
    if (!categories) return;
    const live = new Map(categories.flatMap(category => category.items.map(item => [item.id, {item, categoryKey: category.slug}] as const)));
    const missing: string[] = [];
    for (const line of order.items) {
      const found = live.get(line.menuItemId);
      if (!found || !found.item.isAvailable) {
        missing.push(line.name);
        continue;
      }
      const {item, categoryKey} = found;
      add(
        {menuItemId: item.id, slug: item.slug, name: item.name, unitPrice: item.price, imageUrl: item.imageUrl, deal: item.deal, categoryKey},
        line.quantity
      );
    }
    if (missing.length === 0) router.push('/cart');
    else setSkipped(missing);
  };

  return (
    <div className={className}>
      <Button type="button" onClick={reorder} disabled={isPending || !categories}>
        <RotateCcw aria-hidden="true" />
        Order again
      </Button>
      <p aria-live="polite" className="mt-2 text-ink-soft empty:hidden">
        {skipped &&
          (skipped.length === order.items.length
            ? `None of these items can be ordered right now (${skipped.join(', ')}).`
            : `Added to your cart. Not available right now: ${skipped.join(', ')}.`)}
      </p>
    </div>
  );
}
