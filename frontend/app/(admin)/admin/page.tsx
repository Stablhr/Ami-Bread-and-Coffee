'use client';

import Link from 'next/link';
import {ArrowRight, Ban, ChefHat, ClipboardList, CookingPot, Croissant, Wallet} from 'lucide-react';
import {StatusBadge} from '@/components/orders/status-badge';
import type {Order, OrderStatus} from '@/lib/api/ordersApi';
import {useAdminMenuQuery} from '@/lib/hooks/admin/useAdminMenu';
import {useAdminOrders} from '@/lib/hooks/orders/useOrders';
import {STATUS_LABEL} from '@/lib/orders';
import {formatPlacedAt, manilaDate} from '@/lib/pickup';
import {formatPeso} from '@/lib/shop';

// shortcut: today's numbers come from the newest 100 orders the admin list returns;
// fine below ~100 orders a day, add a backend summary endpoint past that.
function todayStats(orders: Order[], now = new Date()) {
  const today = manilaDate(now);
  const placedToday = orders.filter(order => order.status !== 'cancelled' && manilaDate(new Date(order.createdAt)) === today);
  const counts = new Map<string, number>();
  for (const order of placedToday) {
    for (const item of order.items) counts.set(item.name, (counts.get(item.name) ?? 0) + item.quantity);
  }
  const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return {
    orders: placedToday.length,
    sales: placedToday.reduce((sum, order) => sum + order.total, 0),
    bestSeller: best ? `${best[0]} (${best[1]})` : null
  };
}

/** Latest status changes across all orders, newest first. */
function recentActivity(orders: Order[], limit = 8) {
  return orders
    .flatMap(order => order.statusHistory.map(entry => ({order, status: entry.status as OrderStatus, at: entry.at})))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, limit);
}

export default function AdminHomePage() {
  const {data, isPending} = useAdminOrders('all');
  const menu = useAdminMenuQuery();
  const orders = data?.orders ?? [];
  const stats = data ? todayStats(orders) : null;
  const toDo = data ? data.counts.received + data.counts.preparing + data.counts.ready : null;
  const soldOut = menu.data?.flatMap(category => category.items).filter(item => !item.isAvailable) ?? null;
  const activity = recentActivity(orders);

  const tiles = [
    {icon: ClipboardList, label: 'Orders today', value: stats?.orders, href: '/admin/orders'},
    {icon: Wallet, label: 'Sales today', value: stats && formatPeso(stats.sales), note: 'Not counting cancelled orders'},
    {icon: ChefHat, label: 'To prepare now', value: toDo, href: '/admin/orders', highlight: Boolean(toDo)},
    {icon: Croissant, label: 'Best seller today', value: stats ? stats.bestSeller ?? 'No orders yet' : undefined, small: true},
    {icon: Ban, label: 'Sold out', value: soldOut?.length, href: '/admin/products', note: soldOut && soldOut.length > 0 ? soldOut.map(item => item.name).join(', ') : undefined}
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <h1 className="font-sans text-3xl font-extrabold">Dashboard</h1>
      <p className="mt-1 text-lg text-ink-soft">Today at the shop, updated every 15 seconds.</p>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {tiles.map(({icon: Icon, label, value, href, note, highlight, small}) => {
          const body = (
            <>
              <span className="flex items-center gap-2 font-bold text-ink-soft">
                <Icon aria-hidden="true" className="size-5 text-cocoa" />
                {label}
              </span>
              <span className={small ? 'mt-2 block text-lg font-extrabold leading-snug' : 'mt-1 block font-sans text-4xl font-extrabold tabular-nums'}>
                {value ?? (isPending ? '…' : '–')}
              </span>
              {note && <span className="mt-1 block text-sm text-ink-soft">{note}</span>}
            </>
          );
          const box = `block h-full rounded-2xl border-2 bg-linen p-5 ${highlight ? 'border-[#1d4ed8] shadow-[0_0_0_3px_rgb(29_78_216/0.15)]' : 'border-ink/80'}`;
          return (
            <li key={label}>
              {href ? (
                <Link href={href} className={`${box} hover:bg-paper-deep`}>
                  {body}
                </Link>
              ) : (
                <div className={box}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="activity-heading" className="rounded-2xl border-2 border-ink/80 bg-linen p-6">
          <h2 id="activity-heading" className="font-sans text-xl font-extrabold">Recent activity</h2>
          {activity.length === 0 ? (
            <p className="mt-3 text-ink-soft">{isPending ? 'Loading…' : 'Nothing yet.'}</p>
          ) : (
            <ol className="mt-3 divide-y-2 divide-dashed divide-ink/15">
              {activity.map(({order, status, at}) => (
                <li key={`${order.id}-${status}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                  <span className="w-28 shrink-0 text-sm text-ink-soft">{formatPlacedAt(at)}</span>
                  <span className="font-bold">{order.orderNumber}</span>
                  <span className="text-ink-soft">{status === 'received' ? `placed by ${order.customer.name}` : `→ ${STATUS_LABEL[status]}`}</span>
                  <StatusBadge status={status} className="ml-auto" />
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-label="Shortcuts" className="space-y-4">
          {[
            {icon: ClipboardList, title: 'Orders', body: 'Move orders from new to preparing to ready to picked up.', href: '/admin/orders'},
            {icon: CookingPot, title: 'Products', body: 'Photos, ingredients, allergens and prices. Mark items sold out.', href: '/admin/products'}
          ].map(({icon: Icon, title, body, href}) => (
            <Link key={title} href={href} className="group flex items-start gap-4 rounded-2xl border-2 border-ink/80 bg-linen p-5 hover:bg-paper-deep">
              <Icon aria-hidden="true" className="mt-1 size-7 shrink-0 text-cocoa" />
              <span>
                <span className="flex items-center gap-2 font-sans text-xl font-extrabold">
                  {title}
                  <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
                <span className="mt-1 block text-ink-soft">{body}</span>
              </span>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
