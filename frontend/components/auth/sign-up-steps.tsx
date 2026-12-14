import {Check} from 'lucide-react';
import {cn} from '@/lib/utils';

const STEPS = ['Your details', 'Verify email', 'Sign in & order'];

/** "1 Your details — 2 Verify email — 3 Sign in & order", so new customers know how far along they are. */
export function SignUpSteps({current}: {current: 1 | 2}) {
  return (
    <ol aria-label="Sign-up steps" className="mb-6 flex items-start">
      {STEPS.map((label, index) => {
        const step = index + 1;
        const done = step < current;
        const active = step === current;
        return (
          <li key={label} className="flex flex-1 flex-col items-center text-center" aria-current={active ? 'step' : undefined}>
            <div className="flex w-full items-center">
              <span aria-hidden="true" className={cn('h-0.5 flex-1', index === 0 ? 'invisible' : step <= current ? 'bg-cocoa' : 'bg-ink/20')} />
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-full border-2 font-bold',
                  done || active ? 'border-ink bg-cocoa text-cream' : 'border-ink/30 bg-paper text-ink-soft'
                )}
              >
                {done ? <Check aria-hidden="true" className="size-4" /> : step}
              </span>
              <span aria-hidden="true" className={cn('h-0.5 flex-1', index === STEPS.length - 1 ? 'invisible' : step < current ? 'bg-cocoa' : 'bg-ink/20')} />
            </div>
            <span className={cn('mt-1.5 font-hand text-base leading-tight', active ? 'text-ink' : 'text-ink-soft')}>
              {label}
              {done && <span className="sr-only"> (done)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
