import {cn} from '@/lib/utils';

/** Grey placeholder block that gently pulses while content loads. */
export function Skeleton({className}: {className?: string}) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-lg bg-ink/10', className)} />;
}
