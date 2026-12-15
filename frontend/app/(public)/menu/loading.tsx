import {Skeleton} from '@/components/layout/skeleton';

/** Menu-shaped placeholder while the menu loads from the server. */
export default function MenuLoading() {
  return (
    <div role="status" className="mx-auto max-w-6xl px-4 pt-12 pb-20 md:px-8 md:pt-16">
      <span className="sr-only">Loading the menu…</span>
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="size-16 rounded-full" />
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>
      <div className="mt-10 flex gap-2 overflow-hidden">
        {Array.from({length: 7}, (_, i) => (
          <Skeleton key={i} className="h-11 w-32 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="mt-10 rounded-[2rem] border-2 border-ink/20 bg-linen px-5 py-10 md:px-12">
        <div className="gap-x-14 md:columns-2">
          {Array.from({length: 2}, (_, block) => (
            <div key={block} className="mb-10 break-inside-avoid space-y-5">
              <Skeleton className="h-9 w-56" />
              {Array.from({length: 5}, (_, row) => (
                <div key={row} className="flex items-center gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-full" />
                  <Skeleton className="h-5 flex-1" />
                  <Skeleton className="h-5 w-14" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
