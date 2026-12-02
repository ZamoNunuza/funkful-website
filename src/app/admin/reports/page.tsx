import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatRands, orderStatusMeta } from "@/lib/account-shared";
import { palette } from "@/lib/brands";

export const metadata = { title: "Reports | Funkful admin", robots: { index: false, follow: false } };

type Order = { id: string; order_number: string; created_at: string; total_cents: number; status: string; payment_status: string; };

const periods = [{ key: "7", label: "7 days" }, { key: "30", label: "30 days" }, { key: "90", label: "90 days" }, { key: "365", label: "12 months" }, { key: "all", label: "All time" }];

export default async function AdminReportsPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  await requireAdmin();
  const params = await searchParams;
  const period = periods.some((p) => p.key === params.period) ? params.period! : "30";
  const from = period === "all" ? null : new Date(new Date().getTime() - Number(period) * 86400000);
  const admin = createAdminClient();
  let query = admin.from("orders").select("id,order_number,created_at,total_cents,status,payment_status").order("created_at", { ascending: false }).limit(5000);
  if (from) query = query.gte("created_at", from.toISOString());
  const { data, error } = await query;
  const orders = (data ?? []) as Order[];
  const paid = orders.filter((o) => o.payment_status === "paid");
  const revenue = paid.reduce((sum, o) => sum + Number(o.total_cents || 0), 0);
  const average = paid.length ? Math.round(revenue / paid.length) : 0;
  const statusLabel = (o: Order) => orderStatusMeta(o.status, o.payment_status).label;
  const awaiting = orders.filter((o) => statusLabel(o) === "Awaiting payment").length;
  const preparing = orders.filter((o) => statusLabel(o) === "Paid · preparing").length;
  const shipped = orders.filter((o) => statusLabel(o) === "Shipped").length;
  const delivered = orders.filter((o) => statusLabel(o) === "Delivered").length;

  const buckets = new Map<string, { count: number; revenue: number }>();
  const bucketCount = period === "7" ? 7 : period === "30" ? 30 : period === "90" ? 13 : 12;
  const bucketDate = (date: Date) => {
    if (period === "7" || period === "30") return date.toLocaleDateString("en-CA", { timeZone: "Africa/Johannesburg" });
    if (period === "90") {
      const monday = new Date(date);
      monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
      return monday.toLocaleDateString("en-CA", { timeZone: "Africa/Johannesburg" });
    }
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}`;
  };
  for (let i = bucketCount - 1; i >= 0; i--) {
    const date = new Date();
    if (period === "7" || period === "30") date.setDate(date.getDate() - i);
    else if (period === "90") date.setDate(date.getDate() - i * 7);
    else date.setMonth(date.getMonth() - i);
    const key = bucketDate(date);
    buckets.set(key, { count: 0, revenue: 0 });
  }
  for (const order of paid) {
    const key = bucketDate(new Date(order.created_at));
    const bucket = buckets.get(key);
    if (bucket) { bucket.count += 1; bucket.revenue += Number(order.total_cents || 0); }
  }
  const chart = [...buckets.entries()];
  const maxRevenue = Math.max(1, ...chart.map(([, value]) => value.revenue));
  const recent = orders.slice(0, 12);
  const statusCounts = [
    { label: "Preparing", count: preparing, tone: "bg-[#E5EBDD]" },
    { label: "Shipped", count: shipped, tone: "bg-[#E0E7F0]" },
    { label: "Delivered", count: delivered, tone: "bg-[#E9E5DE]" },
    { label: "Awaiting payment", count: awaiting, tone: "bg-[#F4EBD2]" },
  ];

  return <main className="min-h-screen" style={{ background: palette.cream, color: palette.black }}>
    <div className="mx-auto max-w-340 px-5 py-8 sm:px-8 lg:px-12">
      <header className="mb-9 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5">
        <Link href="/admin" className="text-xs font-black uppercase tracking-[.15em]">← Funkful admin</Link>
        <span className="text-[10px] font-bold uppercase tracking-[.16em] text-black/40">Business insights</span>
      </header>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><p className="mb-2 text-xs font-bold uppercase tracking-[.17em] text-[#8a4a45]">Store performance</p><h1 className="text-4xl font-black tracking-tight sm:text-5xl">Reports</h1><p className="mt-3 text-sm text-black/55">A practical overview of sales, payments and fulfilment.</p></div>
        <Link href="/admin/orders" className="rounded-full border border-black/20 px-5 py-3 text-xs font-extrabold uppercase tracking-wide hover:bg-black hover:text-white">Manage orders ↗</Link>
      </div>
      <nav aria-label="Report date range" className="mt-8 flex flex-wrap gap-2">
        {periods.map((p) => <Link key={p.key} href={`/admin/reports?period=${p.key}`} aria-current={period === p.key ? "page" : undefined} className={`rounded-full border px-4 py-2.5 text-xs font-bold transition ${period === p.key ? "border-[#171717] bg-[#171717] text-white" : "border-black/15 hover:bg-white"}`}>{p.label}</Link>)}
      </nav>
      {error ? <p role="alert" className="mt-8 rounded-xl bg-[#F4DEDA] p-5 text-sm text-[#782E27]">Reports could not be loaded. Please refresh, and check the orders table if the problem continues.</p> : <>
        <section className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 sm:grid-cols-2 xl:grid-cols-4" aria-label="Sales summary">
          <Metric label="Paid revenue" value={formatRands(revenue)} note="Confirmed paid orders" />
          <Metric label="Paid orders" value={paid.length.toLocaleString("en-ZA")} note="Orders in selected period" />
          <Metric label="Average order value" value={formatRands(average)} note="Paid revenue ÷ paid orders" />
          <Metric label="Awaiting payment" value={awaiting.toLocaleString("en-ZA")} note="Not yet paid or cancelled" />
        </section>

        <div className="mt-12 grid gap-10 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,.6fr)]">
          <section>
            <div className="mb-5"><h2 className="text-2xl font-black tracking-tight">Revenue over time</h2><p className="mt-1 text-sm text-black/55">Paid order value · {periods.find(p => p.key === period)?.label.toLowerCase()}{period === "all" ? " (chart shows the last 12 months)" : period === "90" ? " (weekly totals)" : ""}</p></div>
            <div className="rounded-2xl border border-black/10 bg-[#F3F0EA] p-5 sm:p-7">
              {paid.length === 0 ? <p className="py-12 text-center text-sm text-black/50">No paid sales in this period yet.</p> : <>
                <div className="mb-6 flex items-baseline justify-between"><span className="text-xs font-bold uppercase tracking-wide text-black/50">Revenue</span><span className="text-xl font-black tabular-nums">{formatRands(revenue)}</span></div>
                <div className="flex h-52 items-end gap-2 sm:gap-3">
                  {chart.map(([key, value]) => <div key={key} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2" title={`${key}: ${formatRands(value.revenue)} · ${value.count} orders`}>
                    <div className="flex h-full items-end"><div className="w-full rounded-t-md bg-[#8A4A45] transition-[height] duration-500" style={{ height: `${Math.max(value.revenue > 0 ? 4 : 0, value.revenue / maxRevenue * 100)}%` }} /></div>
                    <span className="truncate text-center text-[9px] font-semibold text-black/45">{period === "7" || period === "30" || period === "90" ? key.slice(5) : key.slice(2)}</span>
                  </div>)}
                </div>
              </>}
            </div>
          </section>
          <section>
            <div className="mb-5"><h2 className="text-2xl font-black tracking-tight">Order fulfilment</h2><p className="mt-1 text-sm text-black/55">Status breakdown for this period.</p></div>
            <div className="divide-y divide-black/10 border-y border-black/10">
              {statusCounts.map((s) => <div key={s.label} className="flex items-center justify-between gap-3 py-5"><span className="flex items-center gap-3 text-sm font-semibold"><span className={`h-2.5 w-2.5 rounded-full ${s.tone}`} />{s.label}</span><span className="text-lg font-black tabular-nums">{s.count}</span></div>)}
            </div>
            <p className="mt-4 text-xs leading-5 text-black/45">Status totals are based on orders in the selected period. Preparing is the remaining paid, not-yet-shipped or delivered group.</p>
          </section>
        </div>

        <section className="mt-12">
          <div className="mb-5 flex items-end justify-between gap-4"><div><h2 className="text-2xl font-black tracking-tight">Recent order activity</h2><p className="mt-1 text-sm text-black/55">Latest 12 orders in the selected period.</p></div><Link href="/admin/orders" className="text-xs font-extrabold uppercase underline underline-offset-4">View all orders</Link></div>
          {recent.length ? <div className="overflow-x-auto rounded-2xl border border-black/10"><table className="w-full min-w-155 border-collapse text-left"><thead className="bg-[#F0ECE5] text-[10px] uppercase tracking-[.12em] text-black/50"><tr><th className="px-5 py-4">Order</th><th className="px-5 py-4">Date</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Total</th></tr></thead><tbody className="divide-y divide-black/10 bg-[#FAF8F4]">{recent.map(o => { const status = orderStatusMeta(o.status, o.payment_status); return <tr key={o.id} className="hover:bg-white"><td className="px-5 py-4"><Link href={`/admin/orders/${o.id}`} className="font-extrabold underline-offset-4 hover:underline">{o.order_number}</Link></td><td className="px-5 py-4 text-xs text-black/55">{formatDate(o.created_at)}</td><td className="px-5 py-4"><span className="text-xs font-bold">{status.label}</span></td><td className="px-5 py-4 text-right text-sm font-black tabular-nums">{formatRands(o.total_cents)}</td></tr>; })}</tbody></table></div> : <p className="border-y border-black/10 py-10 text-center text-sm text-black/50">No orders in this period.</p>}
        </section>
      </>}
      <p className="mt-12 border-t border-black/10 pt-5 text-[10px] font-semibold uppercase tracking-[.14em] text-black/35">Funkful · Reports</p>
    </div>
  </main>;
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="bg-[#F3F0EA] p-5 sm:p-6"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-black/50">{label}</p><p className="mt-3 text-3xl font-black tracking-tight tabular-nums sm:text-4xl">{value}</p><p className="mt-2 text-xs text-black/50">{note}</p></div>;
}
