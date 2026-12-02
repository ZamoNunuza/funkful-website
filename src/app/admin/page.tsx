import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { palette } from "@/lib/brands";
import { formatDate, formatRands, orderStatusMeta } from "@/lib/account-shared";
import AdminSignOut from "./adminSignOut";

export const metadata = { title: "Admin | Funkful", robots: { index: false, follow: false } };

type Order = {
  id: string; order_number: string; created_at: string; email: string;
  first_name: string | null; last_name: string | null; total_cents: number;
  status: string; payment_status: string;
};

const money = (value: number) => formatRands(value);

export default async function AdminDashboardPage() {
  const user = await requireAdmin("/admin");
  const admin = createAdminClient();
  const since = new Date();
  since.setDate(since.getDate() - 30);
  const [ordersResult, recentResult, unreadResult, threadsResult, paidResult, pendingResult] = await Promise.all([
    admin.from("orders").select("id", { count: "exact", head: true }),
    admin.from("orders").select("id,order_number,created_at,email,first_name,last_name,total_cents,status,payment_status").order("created_at", { ascending: false }).limit(6),
    admin.from("inbound_emails").select("id", { count: "exact", head: true }).eq("status", "new").is("deleted_at", null),
    admin.from("email_threads").select("id", { count: "exact", head: true }).neq("status", "closed"),
    admin.from("orders").select("total_cents").eq("payment_status", "paid").gte("created_at", since.toISOString()).limit(2000),
    admin.from("orders").select("status,payment_status").limit(2000),
  ]);

  const recent = (recentResult.data ?? []) as Order[];
  const revenue30 = (paidResult.data ?? []).reduce((sum: number, row: { total_cents: number }) => sum + Number(row.total_cents ?? 0), 0);
  const orderCount = ordersResult.count ?? 0;
  const unreadCount = unreadResult.count ?? 0;
  const openThreads = threadsResult.count ?? 0;
  const pendingCount = (pendingResult.data ?? []).filter((row: { status: string; payment_status: string }) => orderStatusMeta(row.status, row.payment_status).label === "Awaiting payment").length;

  const sections = [
    { href: "/admin/orders", group: "Store", title: "Orders", description: "Payments, fulfilment, tracking and customer order history.", tone: "#E9DED2", detail: `${orderCount} total orders`, mark: "01" },
    { href: "/admin/reports", group: "Insights", title: "Reports", description: "Revenue, order trends, fulfilment performance and sales summaries.", tone: "#E2E8D9", detail: "View business performance", mark: "02" },
    { href: "/admin/inbox", group: "Communication", title: "Inbox", description: "Customer enquiries, order support and sales conversations.", tone: "#F0DAD7", detail: `${unreadCount} unread · ${openThreads} open threads`, mark: "03" },
    { href: "/admin/quotes", group: "Sales", title: "Custom quotations", description: "Prepare personalised quotes and secure payment links.", tone: "#E7E0EF", detail: "Manage quotations", mark: "04" },
    { href: "/admin/inventory", group: "Workshop", title: "Inventory", description: "Materials, stock movements, stocktaking, labels and reports.", tone: "#E5E7D9", detail: "Manage workshop stock", mark: "05" },
    { href: "/admin/products", group: "Catalogue", title: "Products", description: "Products, categories, personalisation options and imagery.", tone: "#E8E2D7", detail: "Manage catalogue", mark: "06" },
    { href: "/admin/shipping", group: "Fulfilment", title: "Shipping & packaging", description: "Courier settings, delivery fees and parcel measurements.", tone: "#DDE7E8", detail: "Configure delivery", mark: "07" },
  ];

  return (
    <main className="min-h-screen" style={{ background: palette.cream, color: palette.black }}>
      <div className="mx-auto max-w-360 px-5 py-7 sm:px-8 lg:px-12 lg:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-6">
          <Link href="/admin" className="flex items-center gap-3" aria-label="Funkful admin home">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#171717] text-sm font-black tracking-tight text-[#FAF8F4]">F.</span>
            <span><span className="block text-sm font-black uppercase tracking-[0.13em]">Funkful</span><span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-black/45">Admin workspace</span></span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-black/55 sm:block">{user.email}</span>
            <AdminSignOut />
          </div>
        </header>

        <section className="flex flex-wrap items-end justify-between gap-5 py-9 sm:py-12">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#8a4a45]">Your business at a glance</p>
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Good to see you.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-black/60">A clear view of what’s happening across your store, customers and workshop.</p>
          </div>
          <Link href="/admin/orders" className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-5 py-3 text-xs font-extrabold uppercase tracking-wide text-white transition hover:bg-[#8a4a45] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black">View orders <span aria-hidden="true">↗</span></Link>
        </section>

        <section aria-label="Business overview" className="grid gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Orders to date" value={orderCount.toLocaleString("en-ZA")} note="All orders received" />
          <Metric label="Revenue · 30 days" value={money(revenue30)} note="Paid orders only" />
          <Metric label="Awaiting payment" value={pendingCount.toLocaleString("en-ZA")} note="Requires payment follow-up" />
          <Metric label="Unread messages" value={unreadCount.toLocaleString("en-ZA")} note={`${openThreads} open conversations`} />
        </section>

        <div className="mt-12 grid gap-12 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,.65fr)]">
          <section>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div><h2 className="text-2xl font-black tracking-tight">Your workspace</h2><p className="mt-1 text-sm text-black/55">Jump into the tools you use every day.</p></div>
              <span className="text-xs font-semibold text-black/40">07 AREAS</span>
            </div>
            <div className="divide-y divide-black/10 border-y border-black/10">
              {sections.map((item) => (
                <Link key={item.href} href={item.href} className="group flex items-center gap-4 py-5 transition-colors hover:bg-white/50 sm:gap-6 sm:px-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-xs font-black" style={{ background: item.tone }}>{item.mark}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-black/45">{item.group}</span>
                    <span className="mt-1 block text-lg font-extrabold tracking-tight">{item.title}</span>
                    <span className="mt-1 block max-w-xl text-xs leading-5 text-black/55">{item.description}</span>
                  </span>
                  <span className="hidden text-right text-xs font-semibold text-black/45 md:block">{item.detail}</span>
                  <span aria-hidden="true" className="ml-1 text-xl text-black/35 transition-transform group-hover:translate-x-1 group-hover:text-[#8a4a45]">→</span>
                </Link>
              ))}
            </div>
          </section>

          <aside>
            <div className="mb-5 flex items-end justify-between gap-3">
              <div><h2 className="text-2xl font-black tracking-tight">Latest orders</h2><p className="mt-1 text-sm text-black/55">Most recent activity in your store.</p></div>
              <Link href="/admin/orders" className="text-xs font-extrabold uppercase tracking-wide underline underline-offset-4">All orders</Link>
            </div>
            {recent.length ? <ul className="divide-y divide-black/10 border-y border-black/10">
              {recent.map((order) => {
                const meta = orderStatusMeta(order.status, order.payment_status);
                return <li key={order.id}><Link href={`/admin/orders/${order.id}`} className="block py-4 transition-colors hover:bg-white/50 sm:px-2">
                  <div className="flex items-start justify-between gap-3"><span className="text-sm font-black">{order.order_number}</span><span className="text-sm font-extrabold tabular-nums">{money(order.total_cents)}</span></div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><span className="truncate text-xs text-black/55">{[order.first_name, order.last_name].filter(Boolean).join(" ") || order.email}</span><StatusPill label={meta.label} tone={meta.tone} /></div>
                  <p className="mt-2 text-[10px] text-black/40">{formatDate(order.created_at)}</p>
                </Link></li>;
              })}
            </ul> : <p className="border-y border-black/10 py-8 text-sm text-black/55">No orders have come through yet.</p>}
            <Link href="/admin/reports" className="mt-7 flex items-center justify-between rounded-2xl bg-[#E7E0D8] p-5 transition hover:bg-[#DED2C7]">
              <span><span className="block text-sm font-black">Understand your numbers</span><span className="mt-1 block text-xs text-black/60">Explore sales and fulfilment reports</span></span><span aria-hidden="true" className="text-xl">↗</span>
            </Link>
          </aside>
        </div>
        <footer className="mt-14 border-t border-black/10 pt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-black/35">Funkful · Admin workspace</footer>
      </div>
    </main>
  );
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="bg-[#F3F0EA] p-5 sm:p-6"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/50">{label}</p><p className="mt-3 text-3xl font-black tracking-tight tabular-nums sm:text-4xl">{value}</p><p className="mt-2 text-xs text-black/50">{note}</p></div>;
}

function StatusPill({ label, tone }: { label: string; tone: string }) {
  const colors: Record<string, string> = { success: "bg-[#E2EBDD] text-[#294326]", info: "bg-[#E0E7F0] text-[#263D5A]", warning: "bg-[#F4EBD2] text-[#5B4514]", danger: "bg-[#F4DEDA] text-[#782E27]", neutral: "bg-[#EAE6DF] text-[#514B42]" };
  return <span className={`rounded-full px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide ${colors[tone] ?? colors.neutral}`}>{label}</span>;
}
