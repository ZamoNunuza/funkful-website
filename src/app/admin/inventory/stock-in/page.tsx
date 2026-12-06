import { getLookups, getRecentPurchases, listMaterials } from "@/lib/inventory/inventory";
import StockInForm from "../stock-in-form";
import { toPicker } from "../picker-data";
import { Card, EmptyState, formatDate, PageHeader } from "../ui";

export default async function StockInPage() {
  const [materials, lookups, purchases] = await Promise.all([listMaterials(), getLookups(), getRecentPurchases()]);
  return (
    <>
      <PageHeader title="Stock in" subtitle="Record what you bought, where you bought it, the order reference, invoice, delivery cost and receipt link. The purchase history stays attached to the stock lots." />
      {materials.length ? (
        <Card>
          <StockInForm materials={materials.map(toPicker)} suppliers={lookups.suppliers.filter((s) => s.is_active)} />
        </Card>
      ) : (
        <EmptyState href="/admin/inventory/materials/new" cta="Add a material first">Create the materials you buy, then come back to receive stock into them.</EmptyState>
      )}
      <Card className="mt-5">
        <h2 className="mb-3 text-lg font-black">Recent deliveries</h2>
        {purchases.length ? (
          <ul className="divide-y divide-black/10 text-sm">
            {purchases.map((p) => (
              <li key={p.id} className="py-3 space-y-1">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-bold">{p.source_name || p.supplier?.name || "Seller not recorded"}{p.invoice_number ? ` · Invoice ${p.invoice_number}` : ""}</span>
                  <span className="text-neutral-600">{formatDate(p.purchase_date)}</span>
                </div>
                <p className="text-xs text-neutral-600">{[p.order_reference ? `Order ${p.order_reference}` : null, p.source_channel, p.tracking_number ? `Tracking ${p.tracking_number}` : null].filter(Boolean).join(" · ") || "No extra purchase reference"}</p>
                <div className="flex flex-wrap gap-3 text-xs font-bold">
                  {p.purchase_url ? <a href={p.purchase_url} target="_blank" rel="noreferrer" className="underline">Open purchase link</a> : null}
                  {p.receipt_url ? <a href={p.receipt_url} target="_blank" rel="noreferrer" className="underline">Open receipt</a> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-neutral-600">No deliveries recorded yet.</p>
        )}
      </Card>
    </>
  );
}
