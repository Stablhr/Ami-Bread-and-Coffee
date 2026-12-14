'use client';

import {useRef} from 'react';
import {CircleAlert, CircleCheck} from 'lucide-react';
import {LogoGirl} from '@/components/brand/logo';
import {Sparkle} from '@/components/brand/doodles';
import {hasOrderingProfile, type MeUser} from '@/lib/api/authApi';
import type {Order} from '@/lib/api/ordersApi';
import {useMyOrders} from '@/lib/hooks/orders/useOrders';

const TILT_DEG = 6;

/** Orders placed, picked up, and the item ordered most ("your usual"). */
function orderStats(orders: Order[]) {
  const placed = orders.filter(order => order.status !== 'cancelled');
  const counts = new Map<string, number>();
  for (const order of placed) {
    for (const item of order.items) counts.set(item.name, (counts.get(item.name) ?? 0) + item.quantity);
  }
  const usual = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  return {placed: placed.length, pickedUp: placed.filter(order => order.status === 'completed').length, usual};
}

/**
 * The top of /account: a café member card with the customer's name and order
 * stats. It tilts toward the pointer (the global reduced-motion rule keeps it still).
 */
export function MemberCard({user}: {user: MeUser}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const {data} = useMyOrders();
  const stats = data ? orderStats(data.orders) : null;
  const ready = hasOrderingProfile(user);

  const tilt = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !cardRef.current) return;
    const box = cardRef.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    cardRef.current.style.transform = `rotateY(${x * TILT_DEG * 2}deg) rotateX(${-y * TILT_DEG * 2}deg)`;
  };
  const reset = () => {
    if (cardRef.current) cardRef.current.style.transform = '';
  };

  return (
    <div className="[perspective:1000px]" onPointerMove={tilt} onPointerLeave={reset}>
      <div
        ref={cardRef}
        className="wood-panel relative overflow-hidden rounded-[2rem] border-[3px] border-ink p-6 shadow-[8px_8px_0_0_var(--ink)] transition-transform duration-300 ease-out md:p-8"
      >
        <Sparkle className="absolute right-6 top-6 size-8 text-honey/70" />
        <p className="font-hand text-lg tracking-[0.2em] text-cream/80 uppercase">Ami member</p>

        <div className="mt-3 flex flex-wrap items-center gap-5">
          <div className="flex size-24 shrink-0 items-center justify-center rounded-full border-[3px] border-cream bg-paper shadow-[4px_4px_0_0_rgb(0_0_0/0.35)]">
            <LogoGirl className="w-12" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-3xl leading-tight text-cream md:text-4xl">
              {user.firstName} {user.lastName}
            </p>
            <p className="mt-1 break-all text-cream/80">{user.email}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 font-bold text-honey">
              {ready ? <CircleCheck aria-hidden="true" className="size-5" /> : <CircleAlert aria-hidden="true" className="size-5" />}
              {ready ? 'Ready to order' : 'Add your mobile and address to order'}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t-2 border-dashed border-cream/30 pt-5 text-cream">
          <div>
            <dt className="font-hand text-base text-cream/75">Orders</dt>
            <dd className="font-display text-3xl">{stats?.placed ?? '–'}</dd>
          </div>
          <div>
            <dt className="font-hand text-base text-cream/75">Picked up</dt>
            <dd className="font-display text-3xl">{stats?.pickedUp ?? '–'}</dd>
          </div>
          <div className="min-w-0">
            <dt className="font-hand text-base text-cream/75">Your usual</dt>
            <dd className="font-hand text-xl leading-tight text-honey">{stats ? stats.usual ?? 'Not yet' : '–'}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
