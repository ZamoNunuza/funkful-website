import type { Metadata } from "next";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import OriginalsCatalog from "./OriginalsCatalog";
import { brands, palette } from "@/lib/brands";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Funkful Originals | Made-to-order hoodies, tees and mugs",
  description:
    "Made-to-order hoodies, tees and mugs: anime, Disney, geometrical and personalised caricature gifts. Free delivery on R500+.",
};

const FREE_DELIVERY_THRESHOLD = 500;
// TODO owner: replace with the real turnaround, e.g. "Ready in 5 to 7 working days"
const LEAD_TIME_TEXT = "Made to order, just for you";

type ProductRow = {
  id: string;
  brand: "funkful";
  category: string;
  product_type: "made-to-order" | "personalize";
  name: string;
  slug: string;
  description: string | null;
  base_price_cents: number;
  swatch: string | null;
  badge: string | null;
  personalization_prompt: string | null;
  allow_personalization: boolean;
  personalization_price_delta_cents: number;
  personalization_max_length: number;
  design_group: string | null;
  sort_order: number;
  featured: boolean;
};

type VariantRow = {
  product_id: string;
  group_name: string;
  option_name: string;
  price_delta_cents: number;
  sort_order: number;
};

type ImageRow = {
  product_id: string;
  image_url: string;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
};

function OriginalsDataError({ message }: { message: string }) {
  return (
    <main style={{ background: palette.cream, color: palette.black }} className="min-h-[60vh] flex items-center justify-center px-6 py-20">
      <div className="max-w-xl w-full rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-neutral-500 mb-3">Funkful Originals</p>
        <h1 className="text-2xl font-black mb-3">We couldn’t load the Originals catalog.</h1>
        <p className="text-sm text-neutral-600 leading-relaxed">Please refresh the page. If the problem continues, the catalog data connection needs attention.</p>
        <p className="mt-4 text-[11px] text-neutral-400 wrap-break-word">{message}</p>
      </div>
    </main>
  );
}

export default async function OriginalsPage() {
  const supabase = await createClient();
  const admin = createAdminClient();

  // Originals are identified by their stable `original-*` product IDs.
  // Do not use the broad `brand = funkful` filter here: that also includes
  // other Funkful catalog records that do not belong on this page.
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select(
      "id,brand,category,product_type,name,slug,description,base_price_cents,swatch,badge,personalization_prompt,allow_personalization,personalization_price_delta_cents,personalization_max_length,design_group,sort_order,featured"
    )
    .like("id", "original-%")
    .eq("is_active", true)
    .order("sort_order");

  if (productsError) {
    console.error("Originals products query failed:", productsError);
    return <OriginalsDataError message={productsError.message} />;
  }

  const originalProducts = (products ?? []) as ProductRow[];
  const productIds = originalProducts.map((product) => product.id);

  // Best-seller ranking is based only on paid order items. If the sales query
  // is unavailable or there is no paid history yet, the client uses curated
  // featured/catalogue ordering without labelling it as a sales ranking.
  const salesQuery = productIds.length
    ? admin
        .from("order_items")
        .select("product_id,quantity,orders!inner(payment_status)")
        .in("product_id", productIds)
        .eq("orders.payment_status", "paid")
    : Promise.resolve({ data: [], error: null });

  const supportingDataQuery = productIds.length
    ? Promise.all([
        supabase
          .from("product_variants")
          .select("product_id,group_name,option_name,price_delta_cents,sort_order")
          .in("product_id", productIds)
          .eq("is_active", true)
          .order("sort_order"),
        admin
          .from("product_images")
          .select("product_id,image_url,alt_text,is_primary,sort_order")
          .in("product_id", productIds)
          .order("is_primary", { ascending: false })
          .order("sort_order"),
      ])
    : Promise.resolve([
        { data: [], error: null },
        { data: [], error: null },
      ] as const);

  const [
    { data: salesRows, error: salesError },
    [{ data: variants, error: variantsError }, { data: images, error: imagesError }],
  ] = await Promise.all([salesQuery, supportingDataQuery]);

  if (salesError) {
    console.warn("Originals sales ranking unavailable; using curated catalogue order:", salesError.message);
  }

  const salesByProductId: Record<string, number> = {};
  if (!salesError) {
    for (const row of salesRows ?? []) {
      const productId = String(row.product_id ?? "");
      if (!productId) continue;
      salesByProductId[productId] =
        (salesByProductId[productId] ?? 0) + Number(row.quantity ?? 0);
    }
  }

  if (variantsError || imagesError) {
    const error = variantsError ?? imagesError;
    console.error("Originals supporting data query failed:", error);
    return <OriginalsDataError message={error?.message ?? "Unable to load product options."} />;
  }

  const variantGroups = new Map<string, Map<string, VariantRow[]>>();
  for (const variant of (variants ?? []) as VariantRow[]) {
    if (!variantGroups.has(variant.product_id)) variantGroups.set(variant.product_id, new Map());
    const groups = variantGroups.get(variant.product_id)!;
    if (!groups.has(variant.group_name)) groups.set(variant.group_name, []);
    groups.get(variant.group_name)!.push(variant);
  }

  const imageMap = new Map<string, ImageRow[]>();
  for (const image of (images ?? []) as ImageRow[]) {
    if (!imageMap.has(image.product_id)) imageMap.set(image.product_id, []);
    imageMap.get(image.product_id)!.push(image);
  }

  const catalog = ((products ?? []) as ProductRow[]).map((product) => ({
    ...product,
    variantGroups: [...(variantGroups.get(product.id)?.entries() ?? [])].map(([name, options]) => ({
      name,
      options: options.sort((a, b) => a.sort_order - b.sort_order).map((option) => ({
        label: option.option_name,
        priceDeltaCents: option.price_delta_cents,
      })),
    })),
    images: (imageMap.get(product.id) ?? []).map((image) => ({
      url: image.image_url,
      alt: image.alt_text ?? product.name,
      primary: image.is_primary,
    })),
  }));

  return (
    <main style={{ background: palette.cream, color: palette.black }}>
      <div className="max-w-295 mx-auto px-8 pt-4 text-xs text-neutral-500">
        <Link href="/">Home</Link> / <span className="text-black font-medium">Funkful Originals</span>
      </div>
      <section style={{ background: brands.funkful.accent }} className="relative mt-4 overflow-hidden py-12 md:py-18">
        <div className="mx-auto grid max-w-295 items-center gap-7 px-5 md:grid-cols-[minmax(0,1fr)_220px] md:gap-12 md:px-8">
          <div className="order-2 md:order-1">
            <span style={{ background: palette.black, color: palette.cream }} className="mb-4 inline-flex items-center rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em]">
              {brands.funkful.eyebrow}
            </span>
            <h1 style={{ color: brands.funkful.accentInk }} className="mb-4 max-w-3xl text-[2.55rem] font-black uppercase leading-[0.98] tracking-[-0.035em] md:text-6xl">
              Funkful Originals
            </h1>
            <p style={{ color: "#4a4438" }} className="mb-2 max-w-xl text-base font-semibold leading-relaxed md:text-lg">
              Original designs. Fan favourites. A little more you.
            </p>
            <p style={{ color: "#4a4438" }} className="mb-7 max-w-xl text-sm leading-relaxed">
              Explore made-to-order apparel, mugs and personalised gifts. Pick a design, choose your options and make your next everyday favourite.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a href="#catalog" style={{ background: palette.black, color: palette.cream }} className="inline-flex items-center rounded-full px-6 py-4 text-xs font-bold uppercase tracking-wide transition-transform hover:-translate-y-0.5">
                Find your favourite <span aria-hidden="true" className="ml-3">↓</span>
              </a>
              <span className="text-xs font-semibold" style={{ color: "#4a4438" }}>Optional personalisation on selected designs</span>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-bold" style={{ color: "#4a4438" }}>
              <li className="flex items-center gap-2"><span aria-hidden="true">✓</span>{LEAD_TIME_TEXT}</li>
              <li className="flex items-center gap-2"><span aria-hidden="true">✓</span>Free delivery over R{FREE_DELIVERY_THRESHOLD}</li>
              <li className="flex items-center gap-2"><span aria-hidden="true">✓</span>One cart with Scoopful</li>
            </ul>
          </div>
          <div className="order-1 mx-auto flex w-full max-w-47.5 items-center justify-center md:order-2 md:max-w-none">
            <Image src={brands.funkful.logo} alt={brands.funkful.name} width={220} height={220} priority className="h-auto w-full max-w-47.5 object-contain opacity-95 md:max-w-55" draggable={false} />
          </div>
        </div>
      </section>
      <OriginalsCatalog products={catalog} salesByProductId={salesByProductId} />
    </main>
  );
}
