import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { brands, palette } from "@/lib/brands";
import { HOLIDAY_DETAIL_TEXT, isHolidayNoticeActive } from "@/lib/holiday-notice";
import AddToCart from "./add-to-cart";
import WishlistButton from "@/components/wishlist/WishlistButton";
import ProductWhatsAppButton from "./ProductWhatsAppButton";
import ProductGallery from "./ProductGallery";
import { listColdVinylColours } from "@/lib/inventory/cold-vinyl";

export const dynamic = "force-dynamic";

function formatRands(cents: number) {
  return `R${(cents / 100).toFixed(0)}`;
}

function categoryName(category: string) {
  return category
    .split(/[-_ ]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: product } = await supabase
    .from("products")
    .select(
      "id,brand,category,product_type,name,slug,description,base_price_cents,swatch,badge,personalization_prompt,allow_personalization,personalization_price_delta_cents,personalization_max_length"
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!product) notFound();

  const [{ data: variants }, { data: images }] = await Promise.all([
    supabase
      .from("product_variants")
      .select("group_name,option_name,price_delta_cents,sort_order")
      .eq("product_id", product.id)
      .eq("is_active", true)
      .order("sort_order"),
    admin
      .from("product_images")
      .select("id,image_url,alt_text,is_primary,sort_order")
      .eq("product_id", product.id)
      .order("is_primary", { ascending: false })
      .order("sort_order"),
  ]);

  const groups = new Map<
    string,
    { label: string; priceDeltaCents: number }[]
  >();

  for (const variant of variants ?? []) {
    if (!groups.has(variant.group_name)) groups.set(variant.group_name, []);
    groups.get(variant.group_name)!.push({
      label: variant.option_name,
      priceDeltaCents: variant.price_delta_cents,
    });
  }

  const coldVinylColours =
    product.id === "original-glass-personalize-bamboo"
      ? await listColdVinylColours()
      : [];

  const productForCart = {
    ...product,
    imageUrl: images?.[0]?.image_url ?? null,
    variantGroups: [...groups.entries()].map(([name, options]) => ({
      name,
      options,
    })),
  };

  const brand =
    brands[product.brand as keyof typeof brands] ?? brands.funkful;
  const hasVariants = (variants ?? []).length > 0;
  const isPersonalised =
    product.product_type === "personalize" ||
    product.allow_personalization;

  return (
    <main
      style={{ background: palette.cream, color: palette.black }}
      className="min-h-screen"
    >
      <nav
        aria-label="Breadcrumb"
        className="mx-auto flex max-w-330 flex-wrap items-center gap-2 px-5 pt-5 text-xs text-neutral-500 md:px-8"
      >
        <Link href="/" className="transition-colors hover:text-black">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href={brand.href} className="transition-colors hover:text-black">
          {brand.name}
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/originals" className="transition-colors hover:text-black">
          Originals
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="max-w-[45vw] truncate font-semibold text-black">
          {product.name}
        </span>
      </nav>

      <div className="mx-auto max-w-330 px-5 pb-16 pt-6 md:px-8 md:pt-10">
        <Link
          href="/originals"
          className="group mb-6 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-neutral-600 transition-colors hover:text-black"
        >
          <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">←</span>
          Back to Originals
        </Link>

        <section className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(390px,0.92fr)] lg:gap-14">
          <div className="min-w-0">
            <ProductGallery
              images={images ?? []}
              productName={product.name}
              fallbackImage={brand.logo}
              fallbackBackground={product.swatch || brand.accent}
            />
            <div className="mt-8 hidden border-t border-black/10 pt-6 lg:block">
              <p className="max-w-2xl text-sm leading-7 text-neutral-600">
                {product.description}
              </p>
            </div>
          </div>

          <div className="min-w-0 lg:sticky lg:top-24">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-neutral-700">
                {categoryName(product.category)}
              </span>
              {product.badge && (
                <span
                  style={{ background: palette.black, color: palette.cream }}
                  className="rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em]"
                >
                  {product.badge}
                </span>
              )}
              {isPersonalised && (
                <span className="rounded-full border border-black/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-neutral-700">
                  Personalise it
                </span>
              )}
            </div>

            <p
              style={{ color: "#8a4a45" }}
              className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em]"
            >
              {brand.name} Originals
            </p>
            <h1 className="max-w-2xl text-3xl font-black uppercase leading-[1.02] tracking-[-0.035em] md:text-4xl xl:text-[2.8rem]">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-b border-black/10 pb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500">
                  {hasVariants ? "Starting from" : "Price"}
                </p>
                <p className="mt-1 text-2xl font-black tabular-nums">
                  {formatRands(product.base_price_cents)}
                </p>
              </div>
              <p className="max-w-52.5 text-right text-[11px] leading-relaxed text-neutral-500">
                {isPersonalised
                  ? "Your choices and custom details are added below."
                  : "Choose your options below, then add it to your bag."}
              </p>
            </div>

            <p className="mt-5 text-sm leading-7 text-neutral-600 lg:hidden">
              {product.description}
            </p>

            {product.product_type === "personalize" && (
              <div className="mt-6 rounded-2xl bg-[#eee6d9] px-4 py-4">
                <p className="text-xs font-extrabold uppercase tracking-[0.12em]">
                  Made especially for you
                </p>
                <p className="mt-1.5 text-xs leading-6 text-neutral-600">
                  Choose your customisation options below. Your selected options update the price, and the live preview helps you picture your design before it joins your bag.
                </p>
              </div>
            )}

            {product.product_type === "made-to-order" && (
              <div className="mt-6 rounded-2xl bg-white/75 px-4 py-4">
                <p className="text-xs font-extrabold uppercase tracking-[0.12em]">
                  Made to order
                </p>
                <p className="mt-1.5 text-xs leading-6 text-neutral-600">
                  This Funkful Original is made after you place your order. Please allow{" "}
                  <strong>5–7 working days</strong> for completion. Personalisation is available where shown.
                </p>
                {isHolidayNoticeActive() && (
                  <p className="mt-2 text-xs font-bold leading-6">{HOLIDAY_DETAIL_TEXT}</p>
                )}
              </div>
            )}

            <div className="mt-7">
              <AddToCart
                product={productForCart}
                coldVinylColours={coldVinylColours}
              />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ProductWhatsAppButton
                productName={product.name}
                brandName={brand.name}
                productSlug={product.slug}
              />
              <WishlistButton
                productId={product.id}
                productName={product.name}
                variant="labelled"
              />
            </div>

            <div className="mt-7 grid grid-cols-1 gap-3 border-t border-black/10 pt-6 text-[11px] leading-relaxed text-neutral-600 sm:grid-cols-2">
              <p className="flex items-start gap-2">
                <span aria-hidden="true" className="font-black text-black">✓</span>
                Secure checkout through Yoco
              </p>
              <p className="flex items-start gap-2">
                <span aria-hidden="true" className="font-black text-black">✓</span>
                Free delivery on orders over R500
              </p>
              <p className="flex items-start gap-2 sm:col-span-2">
                <span aria-hidden="true" className="font-black text-black">✓</span>
                Your order is confirmed by our payment webhook before fulfilment
              </p>
            </div>

            <Link
              href="/originals"
              className="mt-7 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-neutral-600 underline decoration-black/20 underline-offset-4 transition hover:text-black"
            >
              Explore more Originals <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
