function Skeleton({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block animate-pulse rounded-lg bg-muted/70 motion-reduce:animate-none ${className}`}
    />
  )
}

export function RouteLoadingSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading page"
      className="relative z-10 min-h-svh"
    >
      <p role="status" className="sr-only">
        Loading page...
      </p>

      <div aria-hidden="true" className="mx-auto flex min-h-svh max-w-[100rem]">
        <aside className="hidden w-64 shrink-0 border-e border-border/60 px-5 py-6 lg:block">
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-xl" />
            <Skeleton className="h-5 w-24" />
          </div>
          <div className="mt-10 space-y-3">
            {Array.from({ length: 7 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="mt-12 h-24 w-full rounded-2xl" />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[66px] items-center justify-between border-b border-border/50 px-4 sm:px-6">
            <Skeleton className="h-5 w-28" />
            <div className="flex items-center gap-2">
              <Skeleton className="hidden h-9 w-44 rounded-full sm:block" />
              <Skeleton className="size-9 rounded-full" />
              <Skeleton className="size-9 rounded-full" />
            </div>
          </header>

          <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-6xl space-y-6">
              <section className="rounded-2xl border border-border/60 bg-surface/45 p-5 backdrop-blur-sm sm:p-7">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="mt-4 h-8 w-2/3 max-w-md" />
                <Skeleton className="mt-3 h-4 w-full max-w-xl" />
                <Skeleton className="mt-2 h-4 w-4/5 max-w-lg" />
                <div className="mt-6 flex flex-wrap gap-3">
                  <Skeleton className="h-10 w-32 rounded-full" />
                  <Skeleton className="h-10 w-28 rounded-full" />
                </div>
              </section>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <section
                    key={index}
                    className="min-h-48 rounded-2xl border border-border/60 bg-surface/45 p-5 backdrop-blur-sm"
                  >
                    <Skeleton className="size-11 rounded-xl" />
                    <Skeleton className="mt-5 h-5 w-3/5" />
                    <Skeleton className="mt-3 h-3.5 w-full" />
                    <Skeleton className="mt-2 h-3.5 w-4/5" />
                    <Skeleton className="mt-6 h-4 w-24" />
                  </section>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
