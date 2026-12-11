import { notFound } from "next/navigation";
import { isUuid } from "@/lib/account-shared";
import { getLookups, getPurchaseById, listMaterials } from "@/lib/inventory/inventory";
import { materialTitle } from "@/lib/inventory/inventory-shared";
import PurchaseEditForm from "../../purchase-edit-form";
import { Card, PageHeader, formatDate, btnGhost } from "../../ui";
import Link from "next/link";

const money = (cents: number | null) => cents == null ? "—" : new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(cents / 100);
export default async function EditPurchasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [purchase, lookups, materials] = await Promise.all([getPurchaseById(id), getLookups(), listMaterials({ includeInactive: true })]);
  if (!purchase) notFound();
  const lines = purchase.lots.map((lot: NonNullable<Awaited<ReturnType<typeof getPurchaseById>>>["lots"][number]) => ({
    lotId: lot.id, materialId: lot.material_id,
    materialLabel: [lot.material?.brand?.name, lot.material?.range_name, lot.material?.colour, lot.material?.code].filter(Boolean).join(" · ") || "Material",
    unit: lot.material?.unit ?? "unit", quantity: lot.is_voided ? 0 : lot.received_qty, remaining: lot.remaining_qty, consumed: lot.is_voided ? 0 : Math.max(0, lot.received_qty-lot.remaining_qty), isVoided: Boolean(lot.is_voided),
    unitCostCents: lot.unit_cost_cents, lotLabel: lot.lot_label,
  }));
  const header = {
    supplier_id: purchase.supplier_id, invoice_number: purchase.invoice_number, purchase_date: purchase.purchase_date,
    source_name: purchase.source_name, source_channel: purchase.source_channel, order_reference: purchase.order_reference,
    purchase_url: purchase.purchase_url, receipt_url: purchase.receipt_url, payment_method: purchase.payment_method,
    subtotal_cents: purchase.subtotal_cents, shipping_cost_cents: purchase.shipping_cost_cents,
    tracking_number: purchase.tracking_number, notes: purchase.notes,
  };
  return <>
    <PageHeader title="Edit purchase" subtitle={`Correct the invoice and received stock for ${purchase.source_name || purchase.supplier?.name || "this purchase"}. Changes are audited.`} actions={<Link href="/admin/inventory/purchases" className={btnGhost}>← Purchase history</Link>}/>
    <Card><div className="mb-5 flex flex-wrap gap-4 text-sm"><span>Original date: <strong>{formatDate(purchase.purchase_date)}</strong></span><span>Current total: <strong>{money(purchase.total_cost_cents)}</strong></span><span>Stock lines: <strong>{lines.length}</strong></span></div>
      <PurchaseEditForm purchaseId={id} header={header} initialLines={lines} materials={materials.map(m=>({id:m.id,label:materialTitle(m),unit:m.unit}))} suppliers={lookups.suppliers}/>
    </Card>
    <Card className="mt-5"><h2 className="mb-3 text-lg font-black">Purchase edit history</h2>{purchase.edits.length ? <ul className="divide-y divide-black/10">{purchase.edits.map((edit: NonNullable<Awaited<ReturnType<typeof getPurchaseById>>>["edits"][number])=><li key={edit.id} className="py-3 text-sm"><p className="font-bold">{edit.change_reason}</p><p className="text-xs text-neutral-600">{new Date(edit.created_at).toLocaleString("en-ZA",{timeZone:"Africa/Johannesburg"})} · {edit.actor || "Admin"}</p></li>)}</ul> : <p className="text-sm text-neutral-600">No changes have been made to this purchase yet.</p>}</Card>
  </>;
}
