"use client";

import { useActionState, useState } from "react";
import { todayISO } from "@/lib/inventory/inventory-shared";
import { stockInAction, type ActionState } from "./actions";
import { FormMessage, QtyInput, SubmitButton } from "./form-bits";
import { MaterialPicker, type PickerMaterial } from "./material-picker";
import { btnGhost, inputCls, labelCls } from "./ui";

interface Line {
  key: number;
  materialId: string;
  quantity: string;
  cost: string;
}

let nextKey = 1;
const blankLine = (): Line => ({ key: nextKey++, materialId: "", quantity: "", cost: "" });

export default function StockInForm({
  materials,
  suppliers,
}: {
  materials: PickerMaterial[];
  suppliers: { id: string; name: string }[];
}) {
  const [lines, setLines] = useState<Line[]>(() => [blankLine()]);
  const [state, action] = useActionState<ActionState, FormData>(async (prev, fd) => {
    const result = await stockInAction(prev, fd);
    if (result?.ok) setLines([blankLine()]);
    return result;
  }, null);

  const update = (key: number, patch: Partial<Line>) =>
    setLines((old) => old.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className={labelCls}>
          Supplier
          <select name="supplier_id" className={inputCls} defaultValue="">
            <option value="">— Not recorded —</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className={labelCls}>
          Invoice / delivery note
          <input name="invoice_number" className={inputCls} placeholder="e.g. INV-10442" />
        </label>
        <label className={labelCls}>
          Date received
          <input name="purchase_date" type="date" defaultValue={todayISO()} className={inputCls} />
        </label>
      </div>

      <div className="rounded-2xl border border-black/10 p-4 space-y-3">
        <h2 className="font-black">Purchase details</h2>
        <p className="text-xs text-neutral-600">Capture where you bought it and keep the order and receipt references for later.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelCls}>Store / seller<input name="source_name" className={inputCls} placeholder="e.g. Cricut South Africa, Takealot, local supplier" /></label>
          <label className={labelCls}>Purchase channel<select name="source_channel" className={inputCls} defaultValue=""><option value="">Choose…</option>{["Online store","Marketplace","Physical shop","Social media / WhatsApp","Direct supplier","Other"].map(v => <option key={v}>{v}</option>)}</select></label>
          <label className={labelCls}>Order number / reference<input name="order_reference" className={inputCls} placeholder="Seller order reference" /></label>
          <label className={labelCls}>Purchase / product link<input name="purchase_url" type="url" className={inputCls} placeholder="https://…" /></label>
          <label className={labelCls}>Receipt / invoice link<input name="receipt_url" type="url" className={inputCls} placeholder="Link to Drive or stored receipt" /></label>
          <label className={labelCls}>Payment method<input name="payment_method" className={inputCls} placeholder="Card, EFT, cash, etc." /></label>
          <label className={labelCls}>Subtotal (R)<input name="subtotal" type="number" min="0" step="0.01" className={inputCls} placeholder="Before delivery" /></label>
          <label className={labelCls}>Delivery / shipping (R)<input name="shipping_cost" type="number" min="0" step="0.01" defaultValue="0" className={inputCls} /></label>
          <label className={labelCls}>Courier tracking number<input name="tracking_number" className={inputCls} /></label>
        </div>
      </div>

      <div className="space-y-4">
        {lines.map((line, index) => {
          const material = materials.find((m) => m.id === line.materialId) ?? null;
          const usesPurchaseUnit = Boolean(material && (material.purchaseUnitLabel || material.purchaseUnitFactor !== 1));
          return (
            <div key={line.key} className="space-y-3 rounded-2xl bg-[#FAF8F4] p-4">
              <MaterialPicker
                materials={materials}
                selectedId={line.materialId}
                label={`Line ${index + 1}`}
                onSelect={(m) =>
                  update(line.key, {
                    materialId: m?.id ?? "",
                    quantity: "",
                    cost: m ? String((m.lastCostCents * (m.purchaseUnitFactor || 1)) / 100) : "",
                  })
                }
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <label className={labelCls}>
                  Quantity received {material ? `(${material.purchaseUnitLabel || (material.unit === "unit" ? "items" : material.unit)})` : "(purchase units)"}
                  {material && !usesPurchaseUnit ? (
                    <QtyInput unit={material.unit} />
                  ) : (
                    <>
                      <input name="quantity" type="number" inputMode="decimal" step="any" min="0.001" required value={line.quantity} onChange={(e) => update(line.key, { quantity: e.target.value })} className={inputCls} placeholder="e.g. 2" />
                      {material ? <input type="hidden" name="quantity_unit" value={material.unit} /> : null}
                    </>
                  )}
                  {material && usesPurchaseUnit && material.purchaseUnitFactor !== 1 ? <span className="mt-1 block text-xs font-normal text-neutral-600">1 {material.purchaseUnitLabel || "purchase unit"} = {material.purchaseUnitFactor} {material.unit === "unit" ? "items" : material.unit}</span> : null}
                </label>
                <label className={labelCls}>
                  Price per {material?.purchaseUnitLabel || (material ? material.unit === "unit" ? "item" : material.unit : "purchase unit")} (R)
                  <input
                    name="unit_cost"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min="0"
                    value={line.cost}
                    onChange={(e) => update(line.key, { cost: e.target.value })}
                    className={inputCls}
                    placeholder="e.g. 65.00"
                  />
                </label>
                <label className={labelCls}>
                  Roll / batch label (optional)
                  <input name="lot_label" className={inputCls} placeholder="Batch no. or note" />
                </label>
              </div>
              <div className="flex justify-end">
                {lines.length > 1 ? (
                  <button type="button" onClick={() => setLines((old) => old.filter((l) => l.key !== line.key))} className="min-h-11 px-2 text-sm font-bold text-red-700">
                    Remove line
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
        <button type="button" onClick={() => setLines((old) => [...old, blankLine()])} className={btnGhost}>
          + Add another material
        </button>
      </div>

      <label className={labelCls}>
        Notes (optional)
        <input name="notes" className={inputCls} />
      </label>

      <FormMessage state={state} />
      <SubmitButton>Receive into stock</SubmitButton>
    </form>
  );
}
