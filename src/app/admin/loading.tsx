export default function Loading() {
  return (
    <main className="min-h-screen animate-pulse bg-[#FAF8F4] px-5 py-8 text-[#171717] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-340">
        <div className="flex items-center justify-between border-b border-black/10 pb-6">
          <div className="flex items-center gap-3"><div className="h-11 w-11 rounded-2xl bg-black/10" /><div><div className="h-3 w-24 rounded bg-black/10" /><div className="mt-2 h-2 w-28 rounded bg-black/10" /></div></div>
          <div className="h-8 w-24 rounded-full bg-black/10" />
        </div>
        <div className="py-10"><div className="h-3 w-36 rounded bg-black/10" /><div className="mt-4 h-10 max-w-sm rounded-lg bg-black/10" /><div className="mt-3 h-3 max-w-md rounded bg-black/10" /></div>
        <div className="grid gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => <div key={i} className="bg-[#F3F0EA] p-6"><div className="h-3 w-28 rounded bg-black/10" /><div className="mt-5 h-9 w-32 rounded bg-black/10" /><div className="mt-3 h-3 w-36 rounded bg-black/10" /></div>)}
        </div>
        <div className="mt-12 grid gap-8 xl:grid-cols-2">
          <div><div className="h-7 w-48 rounded bg-black/10" /><div className="mt-5 space-y-5 border-y border-black/10 py-5">{Array.from({ length: 5 }, (_, i) => <div key={i} className="flex gap-4"><div className="h-12 w-12 rounded-xl bg-black/10" /><div className="flex-1"><div className="h-4 w-40 rounded bg-black/10" /><div className="mt-3 h-3 w-full max-w-sm rounded bg-black/10" /></div></div>)}</div></div>
          <div><div className="h-7 w-40 rounded bg-black/10" /><div className="mt-5 space-y-4 border-y border-black/10 py-5">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-16 rounded-xl bg-black/4" />)}</div></div>
        </div>
      </div>
      <span className="sr-only">Loading Dashboard…</span>
    </main>
  );
}
