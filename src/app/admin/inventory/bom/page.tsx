import { getProductBom } from "@/lib/inventory/inventory";
import { materialTitle } from "@/lib/inventory/inventory-shared";
import { AddBomForm, BomToggle, EditBomLine } from "./bom-forms";
import { Card, PageHeader } from "../ui";

export default async function ProductBomPage() {
  const {bom,products,materials}=await getProductBom();
  const options=materials.map(m=>({id:m.id,label:materialTitle(m),unit:m.unit}));
  return <>
    <PageHeader title="Product material recipes" subtitle="Define the materials and quantities used to make one unit of each product. Recipes drive order reservations and production costing."/>
    <Card><h2 className="mb-2 text-lg font-black">Add a material to a product</h2><p className="mb-4 text-sm text-neutral-600">Enter the expected amount for one finished product, in the material&apos;s inventory unit. Add separate lines for each material.</p><AddBomForm products={products} materials={options}/></Card>
    <Card className="mt-5"><h2 className="mb-4 text-lg font-black">Current product recipes ({bom.length})</h2>
      {bom.length?<div className="space-y-3">{bom.map(line=><div key={line.id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-black/10 p-4"><div><p className="font-black">{line.product?.name??line.product_id}</p><p className="text-sm">{[line.material?.brand?.name,line.material?.range_name,line.material?.colour,line.material?.code].filter(Boolean).join(" · ")}</p><p className="mt-1 text-xs text-neutral-600">{line.quantity_per_unit} {line.material?.unit} per product · {line.waste_percent}% additional wastage · {line.is_active?"Active":"Inactive"}</p>{line.notes?<p className="mt-1 text-xs text-neutral-500">{line.notes}</p>:null}</div><div className="flex flex-col items-end gap-2"><BomToggle id={line.id} active={line.is_active}/><EditBomLine line={line} products={products} materials={options}/></div></div>)}</div>:<p className="text-sm text-neutral-600">No product recipes have been added yet. Start with products you make regularly.</p>}
    </Card>
    <Card className="mt-5"><h2 className="font-black">How reservations are calculated</h2><p className="mt-2 text-sm text-neutral-600">Order quantity × material quantity per product, plus the recipe&apos;s wastage percentage. Reservations reduce available-to-promise stock but do not deduct on-hand stock. Actual use and waste are deducted when production is completed.</p></Card>
  </>;
}
