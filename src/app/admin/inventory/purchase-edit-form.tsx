"use client";

import { useActionState, useState } from "react";
import { updatePurchaseAction, type ActionState } from "./actions";
import { FormMessage, SubmitButton } from "./form-bits";
import { inputCls, labelCls } from "./ui";

export interface PurchaseLineInput {
  lotId: string;
  materialId: string;
  materialLabel: string;
  unit: string;
  quantity: number;
  remaining: number;
  consumed: number;
  isVoided: boolean;
  unitCostCents: number;
  lotLabel: string | null;
}
interface MaterialOption { id: string; label: string; unit: string }
interface SupplierOption { id: string; name: string }
interface PurchaseHeader {
  supplier_id: string | null; invoice_number: string | null; purchase_date: string;
  source_name: string | null; source_channel: string | null; order_reference: string | null;
  purchase_url: string | null; receipt_url: string | null; payment_method: string | null;
  subtotal_cents: number | null; shipping_cost_cents: number; tracking_number: string | null; notes: string | null;
}
let keySeed = 1;
type Line = PurchaseLineInput & { key: number; remove: boolean; isNew: boolean };

export default function PurchaseEditForm({ purchaseId, header, initialLines, materials, suppliers }: {
  purchaseId: string; header: PurchaseHeader; initialLines: PurchaseLineInput[];
  materials: MaterialOption[]; suppliers: SupplierOption[];
}) {
  const [lines, setLines] = useState<Line[]>(() => initialLines.map(line => ({ ...line, key: keySeed++, remove: line.isVoided, isNew: false })));
  const [state, action] = useActionState<ActionState, FormData>(updatePurchaseAction, null);
  const update = (key: number, patch: Partial<Line>) => setLines(old => old.map(line => line.key === key ? { ...line, ...patch } : line));
  const addLine = () => setLines(old => [...old, { key: keySeed++, lotId: "", materialId: "", materialLabel: "", unit: "unit", quantity: 1, remaining: 0, consumed: 0, isVoided: false, unitCostCents: 0, lotLabel: "", remove: false, isNew: true }]);
  const activeLines = lines.filter(line => !line.remove);
  const subtotal = Number(header.subtotal_cents ?? 0) / 100;
  return <form action={action} className="space-y-6">
    <input type="hidden" name="purchase_id" value={purchaseId}/>
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label className={labelCls}>Supplier<select name="supplier_id" defaultValue={header.supplier_id ?? ""} className={inputCls}><option value="">Not linked</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label className={labelCls}>Invoice / delivery note<input name="invoice_number" defaultValue={header.invoice_number ?? ""} className={inputCls}/></label>
      <label className={labelCls}>Purchase date<input name="purchase_date" type="date" defaultValue={header.purchase_date} className={inputCls}/></label>
      <label className={labelCls}>Store / seller<input name="source_name" defaultValue={header.source_name ?? ""} className={inputCls}/></label>
      <label className={labelCls}>Purchase channel<input name="source_channel" defaultValue={header.source_channel ?? ""} className={inputCls}/></label>
      <label className={labelCls}>Order reference<input name="order_reference" defaultValue={header.order_reference ?? ""} className={inputCls}/></label>
      <label className={labelCls}>Purchase link<input name="purchase_url" type="url" defaultValue={header.purchase_url ?? ""} className={inputCls}/></label>
      <label className={labelCls}>Receipt / invoice link<input name="receipt_url" type="url" defaultValue={header.receipt_url ?? ""} className={inputCls}/></label>
      <label className={labelCls}>Payment method<input name="payment_method" defaultValue={header.payment_method ?? ""} className={inputCls}/></label>
      <label className={labelCls}>Subtotal (R)<input name="subtotal" type="number" min="0" step="0.01" defaultValue={subtotal || ""} className={inputCls}/></label>
      <label className={labelCls}>Delivery / shipping (R)<input name="shipping_cost" type="number" min="0" step="0.01" defaultValue={Number(header.shipping_cost_cents ?? 0)/100} className={inputCls}/></label>
      <label className={labelCls}>Tracking number<input name="tracking_number" defaultValue={header.tracking_number ?? ""} className={inputCls}/></label>
    </section>
    <section className="space-y-3">
      <div><h2 className="font-black">Received stock lines</h2><p className="text-xs text-neutral-600">Quantities are in each material&apos;s inventory tracking unit. Existing lines cannot be switched to another material.</p></div>
      {lines.map((line, index) => <div key={line.key} className={`rounded-2xl border p-4 ${line.remove ? "border-red-200 bg-red-50 opacity-70" : "border-black/10 bg-[#FAF8F4]"}`}>
        <input type="hidden" name="line_key" value={line.key}/>
        <input type="hidden" name="lot_id" value={line.lotId}/>
        <input type="hidden" name="material_id" value={line.materialId}/>
        <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-black uppercase text-neutral-500">Line {index+1}</p><p className="font-bold">{line.isNew ? "New stock line" : line.materialLabel}</p>{!line.isNew ? <p className="text-xs text-neutral-600">{line.remaining} {line.unit} remaining · {line.consumed} already used{line.isVoided ? " · previously removed" : ""}</p> : null}</div>
          <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" name="remove_line" value={String(line.key)} checked={line.remove} onChange={e=>update(line.key,{remove:e.target.checked})}/> {line.isVoided ? "Keep removed" : "Remove line"}</label></div>
        {line.isNew ? <label className={labelCls}>Material<select value={line.materialId} onChange={e=>{const m=materials.find(x=>x.id===e.target.value);update(line.key,{materialId:e.target.value,materialLabel:m?.label??"",unit:m?.unit??"unit"});}} className={inputCls}><option value="">Choose material…</option>{materials.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</select></label> : null}
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className={labelCls}>Received quantity<input name="quantity" type="number" min="0" step="0.001" value={line.quantity} onChange={e=>update(line.key,{quantity:Number(e.target.value)})} className={inputCls}/></label>
          <label className={labelCls}>Cost per {line.unit} (R)<input name="unit_cost" type="number" min="0" step="0.0001" value={line.unitCostCents/100} onChange={e=>update(line.key,{unitCostCents:Number(e.target.value)*100})} className={inputCls}/></label>
          <label className={labelCls}>Batch / roll label<input name="lot_label" value={line.lotLabel ?? ""} onChange={e=>update(line.key,{lotLabel:e.target.value})} className={inputCls}/></label>
        </div>
        {!line.isNew && line.quantity < line.consumed ? <p className="mt-2 text-xs font-bold text-red-700">Quantity cannot be lower than already-consumed stock.</p> : null}
      </div>)}
      <button type="button" onClick={addLine} className="min-h-11 rounded-xl border border-black/15 bg-white px-4 text-sm font-bold">+ Add stock line</button>
      <p className="text-xs text-neutral-600">{activeLines.length} active line(s). Removing or reducing a line adjusts on-hand stock with a correction movement. Used stock cannot be removed.</p>
    </section>
    <label className={labelCls}>Reason for editing (required)<textarea name="change_reason" required minLength={3} className={inputCls} rows={2} placeholder="e.g. Correcting invoice quantity after checking supplier invoice"/></label>
    <label className={labelCls}>Notes<input name="notes" defaultValue={header.notes ?? ""} className={inputCls}/></label>
    <FormMessage state={state}/><SubmitButton>Save purchase corrections</SubmitButton>
  </form>;
}
