import {Ban, Check, ChefHat, ClipboardCheck, ShoppingBag} from 'lucide-react';
import type {OrderStatus} from '@/lib/api/ordersApi';
import {STATUS_BADGE, STATUS_LABEL} from '@/lib/orders';
import {SHOP} from '@/lib/shop';
import {cn} from '@/lib/utils';

const ICON: Record<OrderStatus, typeof Check> = {
  received: ClipboardCheck,
  preparing: ChefHat,
  ready: ShoppingBag,
  completed: Check,
  cancelled: Ban
};

/** Colored pill with an icon AND a word, so status never relies on color alone. */
export function StatusBadge({status, className}: {status: OrderStatus; className?: string}) {
  const Icon = ICON[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-sans text-sm font-extrabold text-white',
        STATUS_BADGE[status],
        className
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
      {STATUS_LABEL[status]}
    </span>
  );
}

const STEPS: OrderStatus[] = ['received', 'preparing', 'ready', 'completed'];

const timeOf = (iso: string) =>
  new Intl.DateTimeFormat('en-PH', {timeZone: SHOP.timeZone, hour: 'numeric', minute: '2-digit'}).format(new Date(iso));

/** Received → Being prepared → Ready for pickup → Picked up, with the time each step happened. */
export function StatusTimeline({status, history = []}: {status: OrderStatus; history?: {status: OrderStatus; at: string}[]}) {
  if (status === 'cancelled') return null;
  const current = STEPS.indexOf(status);
  const at = new Map(history.map(entry => [entry.status, entry.at]));
  return (
    <div className="relative">
      {/* The line behind the steps fills up as the order moves along. */}
      <div aria-hidden="true" className="absolute inset-x-[12.5%] top-5 h-1 rounded-full bg-ink/15">
        <div
          className="h-full rounded-full bg-cocoa transition-[width] duration-700"
          style={{width: `${(current / (STEPS.length - 1)) * 100}%`}}
        />
      </div>
      <ol className="relative grid grid-cols-4 gap-1 sm:gap-2" aria-label="Order progress">
        {STEPS.map((step, index) => {
          const done = index <= current;
          const Icon = ICON[step];
          const when = done ? at.get(step) : undefined;
          return (
            <li key={step} className="flex flex-col items-center gap-2 text-center" aria-current={index === current ? 'step' : undefined}>
              <span
                className={cn(
                  'flex size-10 items-center justify-center rounded-full border-2',
                  done ? 'border-ink bg-cocoa text-cream' : 'border-ink/30 bg-linen text-ink-soft',
                  index === current && status !== 'completed' && 'step-pulse'
                )}
              >
                {done ? <Icon aria-hidden="true" className="size-5" /> : <span className="font-bold">{index + 1}</span>}
              </span>
              <span className={cn('text-xs leading-tight sm:text-sm', done ? 'font-bold text-ink' : 'text-ink-soft')}>
                {STATUS_LABEL[step]}
              </span>
              {when && <span className="font-hand text-sm leading-none whitespace-nowrap text-ink-soft sm:text-base">{timeOf(when)}</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Rubber stamp with the order status, pressed onto the receipt. */
export function StatusStamp({status, className}: {status: OrderStatus; className?: string}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'status-stamp inline-block rounded-lg border-[3px] px-3 py-1 font-display text-xl font-bold tracking-[0.12em] uppercase',
        STAMP_COLOR[status],
        className
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

const STAMP_COLOR: Record<OrderStatus, string> = {
  received: 'border-[#1d4ed8] text-[#1d4ed8]',
  preparing: 'border-[#b45309] text-[#b45309]',
  ready: 'border-[#15803d] text-[#15803d]',
  completed: 'border-ink/70 text-ink/70',
  cancelled: 'border-[#b91c1c] text-[#b91c1c]'
};
