export default function OriginalsLoading() {
  return (
    <main className="min-h-screen bg-[#FAF8F4] text-[#111]" aria-busy="true" aria-label="Loading Funkful Originals">
      <div className="mx-auto max-w-295 px-5 pt-4">
        <div className="h-3 w-32 animate-pulse rounded bg-black/10" />
      </div>
      <section className="mt-4 bg-[#E8DDD0] py-14">
        <div className="mx-auto flex max-w-295 flex-col-reverse items-center gap-8 px-5 md:flex-row md:justify-between">
          <div className="w-full space-y-4">
            <div className="h-7 w-36 animate-pulse rounded-full bg-black/10" />
            <div className="h-12 max-w-lg animate-pulse rounded bg-black/10" />
            <div className="h-4 max-w-md animate-pulse rounded bg-black/10" />
            <div className="h-4 max-w-sm animate-pulse rounded bg-black/10" />
            <div className="h-12 w-44 animate-pulse rounded-full bg-black/15" />
          </div>
          <div className="h-40 w-40 shrink-0 animate-pulse rounded-full bg-black/10" />
        </div>
      </section>
      <section className="mx-auto max-w-295 px-5 py-10">
        <div className="mb-8 flex gap-3 overflow-hidden">
          {[1, 2, 3, 4].map((item) => <div key={item} className="h-10 w-28 shrink-0 animate-pulse rounded-full bg-black/10" />)}
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="overflow-hidden rounded-2xl border border-black/5 bg-white">
              <div className="aspect-square animate-pulse bg-[#EDE7DE]" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded bg-black/10" />
                <div className="h-3 w-full animate-pulse rounded bg-black/10" />
                <div className="h-10 w-full animate-pulse rounded-full bg-black/10" />
              </div>
            </div>
          ))}
        </div>
      </section>
      <p className="sr-only" role="status">Loading products…</p>
    </main>
  );
}
