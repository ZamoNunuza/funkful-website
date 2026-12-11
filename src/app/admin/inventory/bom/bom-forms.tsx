
"use client";

import { useActionState } from "react";
import {
  saveBomAction,
  toggleBomAction,
  type ActionState,
} from "../actions";
import { FormMessage, SubmitButton } from "../form-bits";
import { inputCls, labelCls } from "../ui";
import { SearchableSelect } from "./../../../../components/searchable-select";

type Product = {
  id: string;
  name: string;
};

type Material = {
  id: string;
  label: string;
  unit: string;
};

export function AddBomForm({
  products,
  materials,
}: {
  products: Product[];
  materials: Material[];
}) {
  const [state, action] = useActionState<ActionState, FormData>(
    saveBomAction,
    null
  );

  const productOptions = products.map((product) => ({
    value: product.id,
    label: product.name,
  }));

  const materialOptions = materials.map((material) => ({
    value: material.id,
    label: `${material.label} (${material.unit})`,
  }));

  return (
    <form
      action={action}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      <label className={labelCls}>
        Product
        <SearchableSelect
          name="product_id"
          options={productOptions}
          placeholder="Choose product..."
          searchPlaceholder="Search products..."
          className={inputCls}
          required
        />
      </label>

      <label className={labelCls}>
        Material
        <SearchableSelect
          name="material_id"
          options={materialOptions}
          placeholder="Choose material..."
          searchPlaceholder="Search materials..."
          className={inputCls}
          required
        />
      </label>

      <label className={labelCls}>
        Quantity per product
        <input
          name="quantity_per_unit"
          type="number"
          min="0.0001"
          step="0.0001"
          required
          className={inputCls}
          placeholder="e.g. 0.25"
        />
      </label>

      <label className={labelCls}>
        Extra wastage (%)
        <input
          name="waste_percent"
          type="number"
          min="0"
          max="100"
          step="0.1"
          defaultValue="0"
          className={inputCls}
        />
      </label>

      <label className={`${labelCls} sm:col-span-2 lg:col-span-4`}>
        Notes
        <input
          name="notes"
          className={inputCls}
          placeholder="e.g. average vinyl length for a name decal"
        />
      </label>

      <div className="sm:col-span-2 lg:col-span-4">
        <FormMessage state={state} />
        <SubmitButton>Save product material</SubmitButton>
      </div>
    </form>
  );
}

export function BomToggle({
  id,
  active,
}: {
  id: string;
  active: boolean;
}) {
  const [state, action] = useActionState<ActionState, FormData>(
    toggleBomAction,
    null
  );

  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input
        type="hidden"
        name="active"
        value={String(!active)}
      />
      <button className="text-xs font-bold underline">
        {active ? "Deactivate" : "Reactivate"}
      </button>
      {state?.error ? (
        <span className="text-xs text-red-700">{state.error}</span>
      ) : null}
    </form>
  );
}

export function EditBomLine({
  line,
  products,
  materials,
}: {
  line: {
    id: string;
    product_id: string;
    material_id: string;
    quantity_per_unit: number;
    waste_percent: number;
    notes: string | null;
  };
  products: Product[];
  materials: Material[];
}) {
  const [state, action] = useActionState<ActionState, FormData>(
    saveBomAction,
    null
  );

  const productOptions = products.map((product) => ({
    value: product.id,
    label: product.name,
  }));

  const materialOptions = materials.map((material) => ({
    value: material.id,
    label: `${material.label} (${material.unit})`,
  }));

  return (
    <details className="rounded-xl border border-black/10 p-3">
      <summary className="cursor-pointer text-xs font-bold underline">
        Edit recipe line
      </summary>

      <form
        action={action}
        className="mt-3 grid gap-2 sm:grid-cols-2"
      >
        <input type="hidden" name="id" value={line.id} />

        <label className={labelCls}>
          Product
          <SearchableSelect
            name="product_id"
            options={productOptions}
            defaultValue={line.product_id}
            placeholder="Choose product..."
            searchPlaceholder="Search products..."
            className={inputCls}
            required
          />
        </label>

        <label className={labelCls}>
          Material
          <SearchableSelect
            name="material_id"
            options={materialOptions}
            defaultValue={line.material_id}
            placeholder="Choose material..."
            searchPlaceholder="Search materials..."
            className={inputCls}
            required
          />
        </label>

        <label className={labelCls}>
          Quantity per product
          <input
            name="quantity_per_unit"
            type="number"
            min="0.0001"
            step="0.0001"
            defaultValue={line.quantity_per_unit}
            required
            className={inputCls}
          />
        </label>

        <label className={labelCls}>
          Extra wastage (%)
          <input
            name="waste_percent"
            type="number"
            min="0"
            max="100"
            step="0.1"
            defaultValue={line.waste_percent}
            className={inputCls}
          />
        </label>

        <label className={`${labelCls} sm:col-span-2`}>
          Notes
          <input
            name="notes"
            defaultValue={line.notes ?? ""}
            className={inputCls}
          />
        </label>

        <div className="sm:col-span-2">
          <FormMessage state={state} />
          <SubmitButton>Save recipe changes</SubmitButton>
        </div>
      </form>
    </details>
  );
}
