import Link from 'next/link';
import {LogoGirl} from '@/components/brand/logo';
import {buttonVariants} from '@/components/ui/button';
import {cn} from '@/lib/utils';

/** "Nothing here yet" with the logo girl, a line of help and one way forward. */
export function EmptyState({
  title,
  body,
  action,
  onAction,
  className
}: {
  title: string;
  body: string;
  action?: {href: string; label: string};
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center text-center', className)}>
      <div className="flex size-28 items-center justify-center rounded-full border-2 border-dashed border-ink/40 bg-paper">
        <LogoGirl className="w-14 -rotate-6 opacity-80" />
      </div>
      <p className="mt-4 font-hand text-2xl text-ink">{title}</p>
      <p className="mt-1 max-w-xs text-ink-soft">{body}</p>
      {action && (
        <Link href={action.href} onClick={onAction} className={cn(buttonVariants({size: 'lg'}), 'mt-6')}>
          {action.label}
        </Link>
      )}
    </div>
  );
}
