import Link from "next/link";
import { getPurchaseHistory } from "@/lib/inventory/inventory";
import { Card, PageHeader, formatDate } from "../ui";

const money = (cents: number | null) => cents == null ? "—" : new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(cents / 100);
type Search = { q?: string; from?: string; to?: string };
export default async function PurchaseHistoryPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const purchases = await getPurchaseHistory();
  const q = (sp.q ?? "").trim().toLowerCase();
  const rows = purchases.filter(p => {
    const haystack = [p.source_name, p.source_channel, p.order_reference, p.invoice_number, p.tracking_number, p.supplier?.name, p.payment_method, ...(p.lots ?? []).flatMap((l: { material?: { range_name?: string | null; code?: string | null; colour?: string | null; brand?: { name?: string | null } | null } | null }) => [l.material?.range_name, l.material?.code, l.material?.colour, l.material?.brand?.name])].filter(Boolean).join(" ").toLowerCase();
    return (!q || haystack.includes(q)) && (!sp.from || p.purchase_date >= sp.from) && (!sp.to || p.purchase_date <= sp.to);
  });
  return <>
    <PageHeader title="Purchase history" subtitle="Search past purchases by shop, seller, invoice, order reference, tracking number, material or brand. Open the original product page and receipt where saved." actions={<Link href="/admin/inventory/stock-in" className="rounded-xl border border-black/15 bg-white px-4 py-2 text-sm font-bold">+ Record purchase</Link>} />
    <Card><form method="get" className="grid gap-3 sm:grid-cols-3">
      <label className="text-sm font-bold sm:col-span-3">Search purchases<input name="q" defaultValue={sp.q ?? ""} className="mt-1 min-h-11 w-full rounded-xl border border-black/15 bg-white px-3 text-base font-normal" placeholder="e.g. Takealot, Cricut, INV-123, vinyl…" /></label>
      <label className="text-sm font-bold">From<input name="from" type="date" defaultValue={sp.from ?? ""} className="mt-1 min-h-11 w-full rounded-xl border border-black/15 bg-white px-3 text-base font-normal" /></label>
      <label className="text-sm font-bold">To<input name="to" type="date" defaultValue={sp.to ?? ""} className="mt-1 min-h-11 w-full rounded-xl border border-black/15 bg-white px-3 text-base font-normal" /></label>
      <button className="min-h-11 self-end rounded-xl bg-black px-4 text-sm font-black text-white">Search</button>
    </form></Card>
    <div className="mt-5 space-y-3">
      {rows.map(p => <Card key={p.id}>
        <div className="flex flex-wrap justify-between gap-2"><div><h2 className="font-black">{p.source_name || p.supplier?.name || "Seller not recorded"}</h2><p className="text-xs text-neutral-600">{formatDate(p.purchase_date)} · {p.source_channel || "Channel not recorded"}</p></div><p className="text-lg font-black">{money(p.total_cost_cents)}</p></div>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3"><p>Supplier record: <strong>{p.supplier?.name ?? "Not linked"}</strong></p>{p.equipment?.length ? <p>Equipment: <strong>{p.equipment.map((e: { name: string; asset_code: string })=>`${e.name} (${e.asset_code})`).join(", ")}</strong></p> : null}<p>Order: <strong>{p.order_reference || "—"}</strong></p><p>Invoice: <strong>{p.invoice_number || "—"}</strong></p><p>Payment: <strong>{p.payment_method || "—"}</strong></p><p>Subtotal: <strong>{money(p.subtotal_cents)}</strong></p><p>Delivery: <strong>{money(p.shipping_cost_cents)}</strong></p><p>Tracking: <strong>{p.tracking_number || "—"}</strong></p></div>
        <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold"><Link className="underline" href={`/admin/inventory/purchases/${p.id}`}>Edit purchase / invoice</Link>{p.purchase_url ? <a className="underline" href={p.purchase_url} target="_blank" rel="noreferrer">Open purchase / product page</a> : null}{p.receipt_url ? <a className="underline" href={p.receipt_url} target="_blank" rel="noreferrer">Open receipt / invoice</a> : null}</div>
        {p.lots?.length ? <div className="mt-4 border-t border-black/10 pt-3"><h3 className="mb-2 text-xs font-black uppercase tracking-wider text-neutral-500">Items received</h3><ul className="space-y-1 text-sm">{p.lots.map((l: { id: string; material?: { brand?: { name?: string | null } | null; range_name?: string | null; colour?: string | null; code?: string | null; unit?: string | null } | null; lot_label?: string | null; is_voided?: boolean; received_qty: number; unit_cost_cents: number | null }) => <li key={l.id} className="flex flex-wrap justify-between gap-2"><span>{[l.material?.brand?.name,l.material?.range_name,l.material?.colour].filter(Boolean).join(" ") || l.material?.code || "Material"} · {l.lot_label || "No batch label"}{l.is_voided ? " · Removed" : ""}</span><strong>{l.received_qty} {l.material?.unit ?? "units"} · {money(l.unit_cost_cents)} / unit</strong></li>)}</ul></div> : null}
        {p.notes ? <p className="mt-3 text-xs text-neutral-600">Notes: {p.notes}</p> : null}
      </Card>)}
      {!rows.length ? <Card><p className="text-sm text-neutral-600">No purchases match your search. New purchases recorded through Stock in will appear here.</p></Card> : null}
    </div>
  </>;
}
