export function KpiSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="neu-card animate-pulse p-6">
          <div className="flex items-start justify-between">
            <div className="h-3.5 w-24 rounded-md bg-slate-300/60" />
            <div className="h-10 w-10 rounded-xl bg-slate-300/50" />
          </div>
          <div className="mt-5 h-8 w-32 rounded-lg bg-slate-300/70" />
          <div className="mt-2.5 h-3 w-28 rounded-md bg-slate-300/45" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="w-full overflow-hidden">
      <div className="divide-y divide-slate-200/70">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="flex animate-pulse items-center justify-between gap-4 px-5 py-4"
          >
            {Array.from({ length: columns }).map((__, cIdx) => (
              <div
                key={cIdx}
                className={`h-4 rounded-md bg-slate-300/55 ${
                  cIdx === 0 ? 'w-36' : cIdx === columns - 1 ? 'w-20' : 'w-24'
                } ${cIdx > 2 ? 'hidden sm:block' : ''}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="flex h-[300px] w-full animate-pulse flex-col justify-end gap-3 p-4">
      <div className="flex h-full items-end gap-3">
        {[35, 55, 42, 68, 50, 78, 62, 85, 48, 70, 58, 90].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t-lg bg-slate-300/45"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}
