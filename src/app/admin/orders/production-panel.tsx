"use client";
import { useActionState } from "react";
import { completeOrderProductionAction, releaseOrderMaterialsAction, reserveOrderMaterialsAction, type ActionState } from "../inventory/actions";

const field = "min-h-11 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-base";
function Message({state}:{state:ActionState}) { return state?.error ? <p role="alert" className="text-sm text-red-700">{state.error}</p> : state?.ok ? <p role="status" className="text-sm text-green-800">{state.ok}</p> : null; }
type Production = { status?: string | null } | null;
type Reservation = {
  id: string;
  status: string;
  order_item_id: string;
  material_id: string;
  reserved_quantity: number | string;
  order_item?: { product_name?: string | null } | null;
  material?: {
    unit?: string | null;
    range_name?: string | null;
    code?: string | null;
    colour?: string | null;
    brand?: { name?: string | null } | null;
  } | null;
};
type Usage = {
  id: string;
  quantity_used: number | string;
  quantity_wasted: number | string;
  unit: string;
  used_cost_cents?: number | string | null;
  waste_cost_cents?: number | string | null;
  order_item?: { product_name?: string | null } | null;
  material?: { range_name?: string | null; code?: string | null } | null;
};
export default function ProductionPanel({orderId,orderNumber,orderStatus,paymentStatus,production,reservations,usage}:{
  orderId:string;orderNumber:string;orderStatus:string;paymentStatus:string;production:Production;reservations:Reservation[];usage:Usage[];
}) {
  const [reserveState,reserveAction]=useActionState<ActionState,FormData>(reserveOrderMaterialsAction,null);
  const [completeState,completeAction]=useActionState<ActionState,FormData>(completeOrderProductionAction,null);
  const [releaseState,releaseAction]=useActionState<ActionState,FormData>(releaseOrderMaterialsAction,null);
  const active=reservations.filter(r=>r.status==="active");
  const completed=production?.status==="completed";
  const unavailable=paymentStatus!=="paid" || !["paid","processing"].includes(orderStatus);
  const zar=(cents:number)=>new Intl.NumberFormat("en-ZA",{style:"currency",currency:"ZAR"}).format((cents||0)/100);
  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-black">Production materials</h3><p className="text-xs text-neutral-600">Reserve recipe materials, then record actual use and wastage.</p></div><span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold">{production?.status?.replaceAll("_"," ")??"Not reserved"}</span></div>
    {unavailable && !completed ? <p className="text-sm text-neutral-600">Production reservations are available only while a paid order is in preparation. Shipped, delivered and cancelled orders cannot reserve materials.</p> : completed ? <><p className="text-sm text-green-800">Production completed. Material usage is recorded below.</p><ul className="space-y-2 text-sm">{usage.map(u=><li key={u.id} className="flex flex-wrap justify-between gap-2 border-b border-black/10 pb-2"><span>{u.order_item?.product_name} · {u.material?.range_name||u.material?.code}</span><strong>Used {u.quantity_used} {u.unit} · Waste {u.quantity_wasted} {u.unit} · Cost {zar(Number(u.used_cost_cents||0)+Number(u.waste_cost_cents||0))}</strong></li>)}</ul></> : production?.status==="reserved" && active.length ? <>
      <div className="space-y-2">{active.map(r=><div key={r.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-[#FAF8F4] p-3 text-sm"><span>{r.order_item?.product_name} · {[r.material?.brand?.name,r.material?.range_name,r.material?.colour,r.material?.code].filter(Boolean).join(" ")}</span><strong>{r.reserved_quantity} {r.material?.unit} reserved</strong></div>)}</div>
      <form action={completeAction} className="space-y-3"><input type="hidden" name="order_id" value={orderId}/><h4 className="font-bold">Record actual production consumption</h4><p className="text-xs text-neutral-600">Enter what was actually used and what was wasted. The combined quantity cannot exceed the reserved amount on each line.</p>
        {active.map(r=><div key={r.id} className="grid gap-2 rounded-xl border border-black/10 p-3 sm:grid-cols-[1.4fr_1fr_1fr]"><input type="hidden" name="order_item_id" value={r.order_item_id}/><input type="hidden" name="material_id" value={r.material_id}/><div className="text-sm"><strong>{r.material?.range_name||r.material?.code}</strong><p className="text-xs text-neutral-500">{r.order_item?.product_name} · Reserved {r.reserved_quantity} {r.material?.unit}</p></div><label className="text-xs font-bold">Used ({r.material?.unit})<input name="quantity_used" type="number" min="0" step="0.001" defaultValue="0" className={field}/></label><label className="text-xs font-bold">Wasted ({r.material?.unit})<input name="quantity_wasted" type="number" min="0" step="0.001" defaultValue="0" className={field}/></label><label className="text-xs font-bold sm:col-span-3">Note (optional)<input name="usage_note" className={field}/></label></div>)}
        <label className="block text-sm font-bold">Production notes<input name="notes" className={field}/></label><Message state={completeState}/><button className="min-h-11 rounded-xl bg-black px-5 text-sm font-black text-white">Complete production and deduct stock</button>
      </form>
      <form action={releaseAction}><input type="hidden" name="order_id" value={orderId}/><button className="text-sm font-bold text-red-700 underline">Release reservations</button><Message state={releaseState}/></form>
    </> : <form action={reserveAction} className="space-y-2"><input type="hidden" name="order_id" value={orderId}/><p className="text-sm text-neutral-600">Reserve materials using the current product recipes for order {orderNumber}. This is available for paid orders only.</p><Message state={reserveState}/><button className="min-h-11 rounded-xl bg-black px-5 text-sm font-black text-white">Reserve materials for production</button></form>}
    {usage.length>0&&!completed?<p className="text-xs text-neutral-600">Previously recorded usage is available in the production history.</p>:null}
  </section>;
}
