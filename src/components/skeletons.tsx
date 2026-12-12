export function ToolSkeleton() {
  return (
    <div className="panel p-5">
      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div className="grid gap-3">
          <div className="skeleton h-10 w-56" />
          <div className="skeleton h-40 w-full" />
          <div className="flex gap-2">
            <div className="skeleton h-8 w-24" />
            <div className="skeleton h-8 w-24" />
          </div>
        </div>
        <div className="grid gap-3">
          <div className="skeleton h-6 w-32" />
          <div className="skeleton h-11 w-full" />
          <div className="skeleton h-11 w-full" />
          <div className="skeleton h-24 w-full" />
          <div className="skeleton h-9 w-36" />
        </div>
      </div>
      <p className="mt-4 flex items-center gap-2 text-[12.5px] text-ink-muted">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
        Loading the tool — it runs in your browser, so there is nothing to download from a server.
      </p>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="panel p-4">
          <div className="flex items-center gap-2.5">
            <div className="skeleton h-9 w-9 rounded-lg" />
            <div className="skeleton h-4 w-32" />
          </div>
          <div className="skeleton mt-3 h-3 w-full" />
          <div className="skeleton mt-2 h-3 w-4/5" />
        </div>
      ))}
    </div>
  );
}

export function DirectorySkeleton() {
  return (
    <div className="grid gap-5">
      <div className="panel p-5">
        <div className="skeleton h-3 w-28" />
        <div className="skeleton mt-2 h-10 w-full" />
        <div className="mt-4 flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton h-7 w-24 rounded-full" />
          ))}
        </div>
      </div>
      <CardGridSkeleton count={9} />
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div className="grid gap-8">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="border-b border-line pb-8">
          <div className="skeleton h-3 w-40" />
          <div className="skeleton mt-3 h-6 w-3/4" />
          <div className="skeleton mt-3 h-3 w-full" />
          <div className="skeleton mt-2 h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}
