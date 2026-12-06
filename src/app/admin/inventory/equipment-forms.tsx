"use client";

import { useActionState } from "react";
import { saveEquipmentAction, saveMaintenanceAction, type ActionState } from "./actions";
import { FormMessage, SubmitButton } from "./form-bits";
import { inputCls, labelCls } from "./ui";

type Supplier = { id: string; name: string };

export function EquipmentForm({ suppliers }: { suppliers: Supplier[] }) {
  const [state, action] = useActionState<ActionState, FormData>(saveEquipmentAction, null);
  return <form action={action} className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label className={labelCls}>Equipment name<input name="name" required className={inputCls} placeholder="e.g. Cricut Maker 3" /></label>
      <label className={labelCls}>Asset type<select name="asset_type" className={inputCls} defaultValue="machine"><option value="machine">Craft machine</option><option value="heat_press">Heat press</option><option value="tool">Durable tool</option><option value="computer">Computer / device</option><option value="other">Other</option></select></label>
      <label className={labelCls}>Brand<input name="brand" className={inputCls} placeholder="Cricut" /></label>
      <label className={labelCls}>Model<input name="model" className={inputCls} placeholder="Maker 3" /></label>
      <label className={labelCls}>Serial number<input name="serial_number" className={inputCls} /></label>
      <label className={labelCls}>Purchased from<select name="supplier_id" className={inputCls} defaultValue=""><option value="">Not listed / enter seller below</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label className={labelCls}>Store / seller<input name="purchase_source" className={inputCls} placeholder="Store name" /></label>
      <label className={labelCls}>Purchase channel<select name="purchase_channel" className={inputCls} defaultValue=""><option value="">Choose…</option>{["Online store","Marketplace","Physical shop","Social media / WhatsApp","Direct supplier","Other"].map(v => <option key={v}>{v}</option>)}</select></label>
      <label className={labelCls}>Purchase date<input name="purchase_date" type="date" className={inputCls} /></label>
      <label className={labelCls}>Purchase price (R)<input name="purchase_price" type="number" min="0" step="0.01" className={inputCls} defaultValue="0" /></label>
      <label className={labelCls}>Delivery / shipping (R)<input name="shipping_cost" type="number" min="0" step="0.01" className={inputCls} defaultValue="0" /></label>
      <label className={labelCls}>Order reference<input name="order_reference" className={inputCls} /></label>
      <label className={labelCls}>Invoice number<input name="invoice_number" className={inputCls} /></label>
      <label className={labelCls}>Purchase link<input name="purchase_url" type="url" className={inputCls} placeholder="https://…" /></label>
      <label className={labelCls}>Receipt / proof of purchase<input name="receipt_url" type="url" className={inputCls} placeholder="https://…" /></label>
      <label className={labelCls}>Payment method<input name="payment_method" className={inputCls} placeholder="Card, EFT, cash…" /></label>
      <label className={labelCls}>Courier tracking number<input name="tracking_number" className={inputCls} /></label>
      <label className={labelCls}>Warranty starts<input name="warranty_start" type="date" className={inputCls} /></label>
      <label className={labelCls}>Warranty ends<input name="warranty_end" type="date" className={inputCls} /></label>
      <label className={labelCls}>Condition<select name="condition" className={inputCls} defaultValue="good"><option value="new">New</option><option value="excellent">Excellent</option><option value="good">Good</option><option value="fair">Fair</option><option value="needs_repair">Needs repair</option><option value="retired">Retired</option></select></label>
      <label className={labelCls}>Status<select name="status" className={inputCls} defaultValue="active"><option value="active">Active</option><option value="in_repair">In repair</option><option value="inactive">Inactive</option><option value="retired">Retired</option><option value="lost">Lost</option></select></label>
      <label className={labelCls}>Location<input name="location" className={inputCls} placeholder="e.g. Craft desk" /></label>
      <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}>Notes<textarea name="notes" rows={2} className={inputCls} placeholder="Accessories included, condition details, where warranty is registered…" /></label>
    </div>
    <FormMessage state={state} /><SubmitButton>Register equipment</SubmitButton>
  </form>;
}

export function MaintenanceForm({ equipment, suppliers }: { equipment: { id: string; asset_code: string; name: string }[]; suppliers: Supplier[] }) {
  const [state, action] = useActionState<ActionState, FormData>(saveMaintenanceAction, null);
  return <form action={action} className="space-y-3">
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label className={labelCls}>Equipment<select name="equipment_id" required className={inputCls} defaultValue=""><option value="">Choose equipment…</option>{equipment.map(e => <option key={e.id} value={e.id}>{e.asset_code} · {e.name}</option>)}</select></label>
      <label className={labelCls}>Maintenance type<select name="maintenance_type" className={inputCls} defaultValue="inspection">{["inspection","service","repair","cleaning","blade_replacement","calibration","other"].map(v => <option key={v} value={v}>{v.replaceAll("_"," ")}</option>)}</select></label>
      <label className={labelCls}>Date<input name="performed_at" type="date" className={inputCls} /></label>
      <label className={labelCls}>Description<input name="description" required className={inputCls} placeholder="What was done?" /></label>
      <label className={labelCls}>Cost (R)<input name="cost" type="number" min="0" step="0.01" defaultValue="0" className={inputCls} /></label>
      <label className={labelCls}>Service provider<select name="supplier_id" className={inputCls} defaultValue=""><option value="">Not recorded</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label className={labelCls}>Reference / invoice<input name="reference" className={inputCls} /></label>
      <label className={labelCls}>Next due date<input name="next_due_date" type="date" className={inputCls} /></label>
      <label className={labelCls}>Notes<input name="notes" className={inputCls} /></label>
    </div>
    <FormMessage state={state} /><SubmitButton>Save maintenance record</SubmitButton>
  </form>;
}
