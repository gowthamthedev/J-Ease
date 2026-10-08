export function PageSkeleton() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6" aria-busy="true" aria-label="Loading">
      <div className="h-9 w-64 skeleton rounded-lg" />
      <div className="h-4 w-96 max-w-full skeleton rounded" />
      <div className="mt-4 grid gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 skeleton rounded-[var(--radius-panel)]" />
        ))}
      </div>
    </main>
  );
}
