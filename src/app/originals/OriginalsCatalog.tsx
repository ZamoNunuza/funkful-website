"use client";

import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { brands, palette } from "@/lib/brands";
import WishlistButton from "@/components/wishlist/WishlistButton";
import { getProductThumbnailUrl } from "@/lib/product-images/paths";

type Option = {
  label: string;
  priceDeltaCents: number;
};

type Group = {
  name: string;
  options: Option[];
};

type Product = {
  id: string;
  category: string;
  product_type: "made-to-order" | "personalize";
  name: string;
  description: string | null;
  base_price_cents: number;
  swatch: string | null;
  badge: string | null;
  personalization_prompt: string | null;
  allow_personalization: boolean;
  slug: string | null;
  personalization_price_delta_cents: number;
  personalization_max_length: number;
  design_group: string | null;
  sort_order: number;
  featured?: boolean;
  variantGroups: Group[];
  images: {
    url: string;
    alt: string;
    primary: boolean;
  }[];
};

function money(cents: number) {
  return `R${(cents / 100).toFixed(0)}`;
}

function categoryLabel(category: string) {
  switch (category) {
    case "mugs":
      return "Mugs";
    case "tumblers":
      return "Tumblers";
    case "glassware":
      return "Glassware";
    case "apparel":
      return "Apparel";
    default:
      return "Seasonal";
  }
}

function slugPart(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const COLOUR_GROUP_PATTERN = /colou?r|shade|finish/i;

const OPTION_COLOURS: Record<string, string> = {
  black: "#202020",
  white: "#FAFAF7",
  ivory: "#F4EEDC",
  cream: "#F2E7D5",
  beige: "#D9C7A8",
  natural: "#CBB995",
  brown: "#795548",
  chocolate: "#51352A",
  tan: "#C49A6C",
  grey: "#929292",
  gray: "#929292",
  charcoal: "#414141",
  silver: "#BFC3C7",
  gold: "#C6A04A",
  yellow: "#F4D35E",
  orange: "#E58B3A",
  red: "#C94C4C",
  burgundy: "#722F43",
  maroon: "#702632",
  pink: "#E7A8B7",
  blush: "#E9B9B9",
  rose: "#C77B87",
  purple: "#8C6AA8",
  lavender: "#C6B4DF",
  blue: "#5D8FB8",
  navy: "#263B5A",
  teal: "#4D9690",
  green: "#668B68",
  olive: "#85834B",
  sage: "#A5B39A",
};

function optionColour(label: string) {
  const normalized = label.trim().toLowerCase();
  if (OPTION_COLOURS[normalized]) return OPTION_COLOURS[normalized];
  const match = Object.entries(OPTION_COLOURS).find(([name]) =>
    new RegExp(`\\b${name}\\b`, "i").test(normalized)
  );
  return match?.[1] ?? null;
}

// Chips: product-type order. Groups: best gift sections first, brand-logo pieces last.
const CATEGORY_ORDER = ["apparel", "mugs", "glassware", "tumblers"];
const DESIGN_GROUP_ORDER = [
  "personalization",
  "anime",
  "combination (uv + sublimation)",
  "uv dtf",
  "geometrical",
  "apparel",
  "funkful logo",
  "funkful emblem",
];
const CROSS_SELL_AFTER_GROUP = 2; // slim Scoopful banner after the 3rd group

const rankOf = (list: string[], value: string) => {
  const i = list.indexOf(value.trim().toLowerCase());
  return i === -1 ? list.length : i;
};
const sameLabel = (a?: string | null, b?: string | null) =>
  !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
const isGenericBadge = (b: string) => /^funkful originals?$/i.test(b.trim());

const collectionDetails: Record<
  string,
  {
    tagline: string;
    blurb: string;
    description: string;
    seo: { title: string; description: string };
  }
> = {
  "funkful emblem": {
    tagline: "Wear the mark.",
    blurb: "One emblem. A signature statement.",
    description:
      "The Funkful Emblem is our signature monogram, a distinctive arrangement of interlocking lines within a circular crest. This collection brings the emblem to life across our apparel range, celebrating the mark through wearable pieces designed for everyday expression.",
    seo: {
      title: "Funkful Emblem Collection | Apparel & Accessories | Funkful",
      description:
        "Discover the Funkful Emblem collection, featuring apparel and accessories with our signature circular monogram crest. Designed in South Africa.",
    },
  },
  "personalization": {
    tagline: "Make it yours.",
    blurb: "Personal pieces, made to mean more.",
    description:
      "Discover personalised Funkful Originals made especially for you. Choose a finish, select a design direction, add your wording and share a reference when your idea needs something custom. Each piece is made to order with your details in mind.",
    seo: {
      title: "Personalised Gifts & Custom Originals | Funkful",
      description:
        "Make it yours with personalised Funkful Originals. Choose your finish, design and details on custom-made gifts and everyday pieces.",
    },
  },
  "funkful logo": {
    tagline: "Wear the name.",
    blurb: "The Funkful identity, made wearable.",
    description:
      "The Funkful Logo collection celebrates our brand identity through apparel featuring the distinctive Funkful wordmark. From casual everyday pieces to comfortable wardrobe staples, each item brings the Funkful name into your everyday style.",
    seo: {
      title: "Funkful Logo Collection | Branded Apparel | Funkful",
      description:
        "Shop the Funkful Logo collection, featuring apparel with the distinctive Funkful wordmark. Bring the Funkful name into your everyday style.",
    },
  },
};

function ScoopfulCta({ slim = false }: { slim?: boolean }) {
  return (
    <div
      style={{ background: brands.scoopful.accent }}
      className={`rounded-3xl flex items-center justify-between gap-6 flex-wrap ${slim ? "px-6 py-4" : "p-11 gap-8"}`}
    >
      <div>
        {!slim && (
          <span style={{ background: palette.sage, color: "#1c2617" }} className="inline-block text-[11.5px] font-bold uppercase tracking-wide px-4 py-2.5 rounded-full mb-3.5">
            🛍️ One cart, every brand
          </span>
        )}
        <h3 style={{ color: brands.scoopful.accentInk }} className={slim ? "text-sm font-extrabold uppercase" : "text-xl font-extrabold uppercase mb-2 max-w-sm"}>
          Add a mystery scoop to the same order
        </h3>
        {!slim && (
          <p style={{ color: "#5b3d38" }} className="text-sm max-w-md leading-relaxed">
            Pair a Funkful Original with a Scoopful surprise. It all ships and checks out together.
          </p>
        )}
      </div>
      <Link href={brands.scoopful.href} style={{ background: palette.black, color: palette.cream }} className="font-bold text-xs uppercase tracking-wide px-6 py-4 rounded-full">
        Shop Scoopful
      </Link>
    </div>
  );
}

export default function OriginalsCatalog({
  products,
  salesByProductId = {},
}: {
  products: Product[];
  salesByProductId?: Record<string, number>;
}) {
  const { addItem } = useCart();

  const categories = useMemo(() => {
    const set = new Set(
      products
        .filter((p) => p.design_group?.trim().toLowerCase() !== "personalization")
        .map((p) => p.category)
    );
    return [...set].sort((a, b) => rankOf(CATEGORY_ORDER, a) - rankOf(CATEGORY_ORDER, b));
  }, [products]);

  const paidSales = Object.values(salesByProductId).some((quantity) => quantity > 0);
  const discoveryProducts = useMemo(() => {
    const ordered = [...products].sort((a, b) => {
      if (paidSales) {
        const salesDifference =
          (salesByProductId[b.id] ?? 0) - (salesByProductId[a.id] ?? 0);
        if (salesDifference !== 0) return salesDifference;
      } else if (Boolean(a.featured) !== Boolean(b.featured)) {
        return a.featured ? -1 : 1;
      }
      return a.sort_order - b.sort_order;
    });
    return ordered.filter((product) => paidSales ? (salesByProductId[product.id] ?? 0) > 0 : true).slice(0, 4);
  }, [products, paidSales, salesByProductId]);

  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search.trim().toLowerCase());
  const [addedProduct, setAddedProduct] = useState<string | null>(null);

  const [selections, setSelections] = useState<
    Record<string, Record<string, string>>
  >({});

  const [personalization, setPersonalization] = useState<
    Record<string, string>
  >({});

  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  function selected(product: Product) {
    return (
      selections[product.id] ??
      Object.fromEntries(
        product.variantGroups.map((group) => [
          group.name,
          group.options[0]?.label ?? "",
        ])
      )
    );
  }

  function price(product: Product) {
    const selection = selected(product);

    const variantTotal = product.variantGroups.reduce(
      (sum, group) =>
        sum +
        (group.options.find(
          (option) => option.label === selection[group.name]
        )?.priceDeltaCents ?? 0),
      0
    );

    const personalizationTotal =
      product.allow_personalization &&
      personalization[product.id]?.trim()
        ? product.personalization_price_delta_cents
        : 0;

    return (
      product.base_price_cents +
      variantTotal +
      personalizationTotal
    );
  }

  function add(product: Product) {
    const selection = selected(product);

    const text = personalization[product.id]?.trim() ?? "";

    const parts = Object.entries(selection)
      .filter(([, value]) => value)
      .map(([, value]) => value);

    if (product.allow_personalization && text) {
      parts.push(`"${text}"`);
    }

    const suffix = [...parts]
      .map(slugPart)
      .filter(Boolean)
      .join("-");

    const primaryImage = product.images.find((image) => image.primary) ?? product.images[0];

    addItem({
      id: suffix ? `${product.id}-${suffix}` : product.id,
      brand: "funkful",
      name: product.name,
      variant: parts.join(" · ") || undefined,
      priceCents: price(product),
      productType: product.product_type,
      imageUrl: primaryImage?.url,
    });
    setAddedProduct(product.id);
  }

  const personalizationFilter = "__personalization__";
  const drinkwareFilter = "__drinkware__";

  const visible = useMemo(() => {
    const categoryProducts =
      activeCategory === "all"
        ? products
        : activeCategory === personalizationFilter
          ? products.filter(
              (product) =>
                product.design_group?.trim().toLowerCase() === "personalization" ||
                product.allow_personalization
            )
          : activeCategory === drinkwareFilter
            ? products.filter((product) => ["mugs", "glassware", "tumblers"].includes(product.category))
            : products.filter(
              (product) =>
                product.category === activeCategory &&
                product.design_group?.trim().toLowerCase() !==
                  "personalization"
            );

    if (!deferredSearch) return categoryProducts;
    return categoryProducts.filter((product) =>
      [product.name, product.description, product.design_group, product.category]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(deferredSearch)
    );
  }, [activeCategory, deferredSearch, products]);

  /**
   * Design groups are collections, not category-specific buckets.
   * This lets apparel, accessories and other products carrying the same
   * design appear together on the All Originals storefront.
   */


  const groupedProducts = useMemo(() => {
    const groups = new Map<
      string,
      { category: string | null; designGroup: string; products: Product[] }
    >();

    [...visible]
      .sort((a, b) => a.sort_order - b.sort_order)
      .forEach((product) => {
        const rawDesignGroup = product.design_group?.trim();
        const normalizedGroup = rawDesignGroup?.toLowerCase() ?? "";
        const isPersonalization = normalizedGroup === "personalization";

        // Keep Funkful Emblem and Funkful Logo as distinct collections.
        // Matching is case-insensitive, while the storefront uses canonical names.
        const canonicalDesignGroup =
          normalizedGroup === "funkful emblem"
            ? "Funkful Emblem"
            : normalizedGroup === "funkful logo"
              ? "Funkful Logo"
              : rawDesignGroup;

        const designGroup =
          canonicalDesignGroup || categoryLabel(product.category);
        const groupKey = isPersonalization
          ? "design::personalization"
          : `design::${designGroup.toLowerCase()}`;

        if (!groups.has(groupKey)) {
          groups.set(groupKey, {
            category: null,
            designGroup: isPersonalization ? "Personalization" : designGroup,
            products: [],
          });
        }

        groups.get(groupKey)!.products.push(product);
      });

    return [...groups.values()]
      .sort((a, b) => {
        const r = rankOf(DESIGN_GROUP_ORDER, a.designGroup) - rankOf(DESIGN_GROUP_ORDER, b.designGroup);
        if (r !== 0) return r;
        const min = (g: typeof a) => Math.min(...g.products.map((p) => p.sort_order));
        return min(a) - min(b);
      })
      .map((group) => ({
        ...group,
        details: collectionDetails[group.designGroup.toLowerCase()] ?? null,
      }));
  }, [visible]);

  const giftPaths = [
    {
      label: "Personalised gifts",
      detail: "Add a name or a personal touch",
      value: personalizationFilter,
      available: products.some((product) => product.design_group?.trim().toLowerCase() === "personalization" || product.allow_personalization),
    },
    {
      label: "Drinkware",
      detail: "Mugs, glassware and tumblers",
      value: drinkwareFilter,
      available: categories.some((category) => ["mugs", "glassware", "tumblers"].includes(category)),
    },
    {
      label: "Wearable gifts",
      detail: "Everyday pieces with personality",
      value: "apparel",
      available: categories.includes("apparel"),
    },
  ].filter((path) => path.available);

  function chooseGiftPath(value: string) {
    setActiveCategory(value);
    setSearch("");
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      {/* BEST SELLERS / CURATED DISCOVERY */}
      {discoveryProducts.length > 0 && (
        <section aria-labelledby="originals-discovery-title" className="mx-auto max-w-295 px-5 pt-12 md:px-8 md:pt-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="originals-discovery-title" className="text-2xl font-black uppercase tracking-tight md:text-3xl">
                {paidSales ? "Best sellers" : products.some((product) => product.featured) ? "Funkful picks" : "Explore Originals"}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600">
                {paidSales
                  ? "The Originals customers have ordered most, based on completed paid orders."
                  : products.some((product) => product.featured)
                    ? "A hand-picked starting point while our customer sales history builds."
                    : "Start with the current Originals collection, arranged in the shop’s display order."}
              </p>
            </div>
            <a href="#catalog" className="text-[10px] font-extrabold uppercase tracking-wide underline underline-offset-4">Explore all Originals</a>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {discoveryProducts.map((product, index) => {
              const image = product.images.find((item) => item.primary) ?? product.images[0];
              return (
                <Link key={product.id} href={product.slug ? `/products/${product.slug}` : "#catalog"} className="group block min-w-0">
                  <div style={{ backgroundColor: product.swatch || "#F2E7D5" }} className="relative aspect-4/5 overflow-hidden rounded-2xl">
                    {image ? (
                      <Image
                        src={getProductThumbnailUrl(image.url) ?? image.url}
                        alt={image.alt || product.name}
                        fill
                        unoptimized
                        priority={index < 2}
                        sizes="(max-width: 767px) 46vw, 23vw"
                        className="object-contain p-4 transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <Image src={brands.funkful.logo} alt="Funkful" width={90} height={90} className="absolute inset-0 m-auto object-contain opacity-50" />
                    )}
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wide text-black">
                      {paidSales ? "Best seller" : product.featured ? "Featured" : "Explore"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2 pt-3">
                    <span className="text-xs font-bold leading-snug group-hover:underline">{product.name}</span>
                    <span className="shrink-0 text-xs font-black">{product.variantGroups.length ? `From ${money(product.base_price_cents)}` : money(product.base_price_cents)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* GIFT DISCOVERY */}
      {giftPaths.length > 0 && (
        <section aria-labelledby="originals-gift-title" className="mx-auto max-w-295 px-5 pt-14 md:px-8 md:pt-20">
          <div className="mb-5 max-w-2xl">
            <h2 id="originals-gift-title" className="text-2xl font-black uppercase tracking-tight md:text-3xl">Gifts for every kind of moment</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Shopping for a birthday, anniversary or celebration? Start with a personal touch, a favourite drinkware piece or something to wear.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {giftPaths.map((path) => (
              <button
                key={path.value}
                type="button"
                aria-pressed={activeCategory === path.value}
                onClick={() => chooseGiftPath(path.value)}
                className="originals-gift-path group flex min-h-24 items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white px-5 py-4 text-left transition hover:border-black/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
              >
                <span>
                  <span className="block text-sm font-extrabold">{path.label}</span>
                  <span className="mt-1 block text-xs text-neutral-500">{path.detail}</span>
                </span>
                <span aria-hidden="true" className="text-xl transition-transform group-hover:translate-x-1">→</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* CATEGORY FILTERS */}
      <div
        style={{
          borderBottom: "1px solid rgba(17,17,17,0.08)",
        }}
        className="sticky top-14.25 z-40 bg-[#f8f1e6] py-4"
      >
        <div className="max-w-295 mx-auto px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
            <label className="relative block md:w-70 shrink-0">
              <span className="sr-only">Search Originals</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="hidden absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"><circle cx="10.8" cy="10.8" r="6.3" stroke="currentColor" strokeWidth="1.7"/><path d="m15.5 15.5 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find a design, gift or fandom"
                className="w-full rounded-full border border-black/15 bg-white py-3 pl-10 pr-4 text-xs outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
              />
            </label>
            <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0" aria-label="Filter Originals by category">
              {["all", ...categories, ...(categories.some((category) => ["mugs", "glassware", "tumblers"].includes(category)) ? [drinkwareFilter] : []), personalizationFilter].map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                  style={
                    activeCategory === category
                      ? {
                          background: palette.black,
                          color: palette.cream,
                          borderColor: palette.black,
                        }
                      : { borderColor: "rgba(17,17,17,0.18)" }
                  }
                  className="shrink-0 text-[10px] md:text-xs font-bold uppercase tracking-wide px-4 py-2.5 rounded-full border transition-colors"
                >
                  {category === "all"
                    ? "All Originals"
                    : category === personalizationFilter
                      ? "Personalised"
                      : category === drinkwareFilter
                        ? "Drinkware"
                        : categoryLabel(category)}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-[10px] text-neutral-500" aria-live="polite">
            Showing {visible.length} {visible.length === 1 ? "design" : "designs"}{search ? ` for “${search}”` : ""}
          </p>
        </div>
      </div>

      {/* CATALOG */}
      <section id="catalog" className="py-14">
        <div className="max-w-295 mx-auto px-8">
          {/* INFORMATION BANNER */}
          <div className="mb-9 flex flex-col gap-2 rounded-2xl border border-black/10 bg-white/75 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wide">Made to order. Made to feel like you.</p>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-neutral-600">
                Choose your design, check the available colours and sizes, then make it yours. Selected pieces can include your name or a personal touch.
              </p>
            </div>
            <Link href="/shipping" className="shrink-0 text-[10px] font-bold uppercase tracking-wide underline underline-offset-4">Delivery info</Link>
          </div>

          {/* EMPTY STATE */}
          {visible.length === 0 ? (
            <div className="rounded-3xl border border-black/10 bg-white p-10 text-center">
              <h2 className="text-xl font-black mb-2">
                No Originals found
              </h2>

              <p className="text-sm text-neutral-600">
                {search
                  ? "Try another name or clear your search to explore every design."
                  : "The Originals catalog is currently empty for this selection."}
              </p>
              {(search || activeCategory !== "all") && (
                <button
                  type="button"
                  onClick={() => { setSearch(""); setActiveCategory("all"); }}
                  className="mt-5 rounded-full bg-black px-5 py-3 text-xs font-bold uppercase tracking-wide text-white"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-16">
              {groupedProducts.map((group, groupIndex) => (
                <div key={`${group.category ?? "all"}::${group.designGroup}`}>
                <section>
                  {/* GROUP HEADING */}
                  <div className="mb-7">
                    {group.category && (
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-neutral-400 mb-1.5">
                        {categoryLabel(group.category)}
                      </p>
                    )}

                    <div className="flex items-end justify-between gap-4">
                      <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">
                        {group.designGroup}
                      </h2>

                      <span className="hidden sm:block text-[10px] font-bold uppercase tracking-wide text-neutral-400 whitespace-nowrap">
                        {group.products.length}{" "}
                        {group.products.length === 1
                          ? "Original"
                          : "Originals"}
                      </span>
                    </div>

                    <div className="mt-4 h-px bg-black/10" />
                    {group.details && (
                      <div className="mt-5 max-w-3xl">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-neutral-500">
                          {group.details.tagline}
                        </p>
                        <p className="mt-1 text-lg font-black">{group.details.blurb}</p>
                        <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                          {group.details.description}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* PRODUCTS IN GROUP */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {group.products.map((product, productIndex) => {
                      const selectedProduct = selected(product);

                      const primaryImage =
                        product.images.find(
                          (image) => image.primary
                        ) ?? product.images[0];
                      const secondaryImage =
                        product.images.find((image) => image !== primaryImage) ?? null;
                      const showSecondary =
                        Boolean(secondaryImage) && !imageErrors[`${product.id}:secondary`];

                      const showFallback =
                        !primaryImage || imageErrors[product.id];

                      return (
                        <article
                          key={product.id}
                          className="group bg-white border border-black/10 rounded-[20px] overflow-hidden flex flex-col transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(17,17,17,0.09)]"
                        >
                          {/* PRODUCT IMAGE */}
                          <div
                            style={{ backgroundColor: product.swatch || "#F2E7D5" }}
                            className="relative isolate aspect-square overflow-hidden flex items-center justify-center p-5"
                          >
                            <div
                              aria-hidden="true"
                              className="absolute inset-4 rounded-[28px] border border-white/45 bg-white/20 shadow-inner"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/25 blur-2xl"
                            />
                            {primaryImage && !showFallback ? (
                              <Image
                                src={getProductThumbnailUrl(primaryImage.url) ?? primaryImage.url}
                                alt={primaryImage.alt ?? product.name}
                                fill
                                unoptimized
                                priority={groupIndex === 0 && productIndex < 3}
                                className="z-1 object-contain p-7 drop-shadow-[0_12px_16px_rgba(0,0,0,0.12)] transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                                sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 360px"
                                onError={() =>
                                  setImageErrors((prev) => ({
                                    ...prev,
                                    [product.id]: true,
                                  }))
                                }
                              />
                            ) : (
                              <Image unoptimized
                                src={brands.funkful.logo}
                                alt="Funkful"
                                width={90}
                                height={90}
                                className="object-contain opacity-50"
                              />
                            )}
                            {showSecondary && secondaryImage && !showFallback && (
                              <Image
                                src={getProductThumbnailUrl(secondaryImage.url) ?? secondaryImage.url}
                                alt={secondaryImage.alt ?? `${product.name} alternate view`}
                                fill
                                unoptimized
                                sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 360px"
                                className="z-2 object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
                                onError={() =>
                                  setImageErrors((prev) => ({
                                    ...prev,
                                    [`${product.id}:secondary`]: true,
                                  }))
                                }
                              />
                            )}

                            {/* PRODUCT BADGE */}
                            {product.badge &&
                              !sameLabel(product.badge, group.designGroup) &&
                              !isGenericBadge(product.badge) && (
                              <span
                                style={{
                                  background: palette.cream,
                                }}
                                className="absolute top-3.5 left-3.5 border-2 border-dashed rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wide"
                              >
                                {product.badge}
                              </span>
                            )}

                            {/* WISHLIST */}
                            <WishlistButton
                              productId={product.id}
                              productName={product.name}
                              className="absolute top-3.5 right-3.5 z-10"
                            />
                          </div>

                          {/* PRODUCT CONTENT */}
                          <div className="p-5 flex flex-col flex-1">
                            {/* NAME + PRICE */}
                            <div className="flex items-start justify-between gap-3 mb-1.5">
                              <div>
                                <h3 className="text-sm font-bold">
                                  {product.slug ? (
                                    <Link href={`/products/${product.slug}`} className="hover:underline underline-offset-4">
                                      {product.name}
                                    </Link>
                                  ) : product.name}
                                </h3>
                              </div>

                              <span className="text-sm font-black whitespace-nowrap">
                                {money(price(product))}
                              </span>
                            </div>

                            {/* DESCRIPTION */}
                            {product.description && (
                              <p className="text-xs text-neutral-600 leading-relaxed mb-4">
                                {product.description}
                              </p>
                            )}

                            {/* Product customisation happens on the dedicated product page. */}
                            {product.product_type !== "personalize" && product.variantGroups.map((group) => {
                              const isColourGroup = COLOUR_GROUP_PATTERN.test(group.name);
                              const currentValue = selectedProduct[group.name] ?? "";

                              return (
                                <fieldset key={group.name} className="mb-4 min-w-0">
                                  <legend className="mb-2 text-[10.5px] font-semibold uppercase tracking-wide text-neutral-600">
                                    {group.name}
                                  </legend>

                                  {isColourGroup ? (
                                    <div className="flex flex-wrap gap-2.5">
                                      {group.options.map((option) => {
                                        const colour = optionColour(option.label);
                                        const isSelected = currentValue === option.label;

                                        return (
                                          <button
                                            key={option.label}
                                            type="button"
                                            aria-pressed={isSelected}
                                            aria-label={`${option.label}${option.priceDeltaCents ? `, ${option.priceDeltaCents > 0 ? "plus" : "minus"} ${money(Math.abs(option.priceDeltaCents))}` : ""}`}
                                            title={option.label}
                                            onClick={() => setSelections((prev) => ({
                                              ...prev,
                                              [product.id]: {
                                                ...selectedProduct,
                                                [group.name]: option.label,
                                              },
                                            }))}
                                            className={`swatch-option group/swatch flex min-w-12 flex-col items-center gap-1 rounded-xl px-1.5 py-1.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8741F]/50 focus-visible:ring-offset-2 ${
                                                isSelected
                                                  ? "bg-[#F8F1E6]"
                                                  : "hover:bg-[#FFF4E8]"
                                              }`}
                                          >
                                            <span
                                              className={`relative block h-7 w-7 rounded-full border transition-all duration-200 ${isSelected
                                                ? "border-[#D8741F] ring-2 ring-[#D8741F]/60 ring-offset-2" : "border-black/15 group-hover/swatch:border-[#D8741F]/60 group-hover/swatch:scale-110" }`}
                                              style={{ background: colour ?? "linear-gradient(135deg, #e7e5e4 0%, #cfcac2 100%)" }}
                                            >
                                              {!colour && <span className="absolute inset-0 grid place-items-center text-[8px] font-bold text-neutral-600">?</span>}
                                            </span>
                                            <span className={`max-w-20 text-center text-[9px] leading-tight ${isSelected ? "font-bold text-black" : "text-neutral-600"}`}>
                                              {option.label}
                                            </span>
                                            {option.priceDeltaCents !== 0 && (
                                              <span className="text-[8px] font-semibold text-neutral-500">
                                                {option.priceDeltaCents > 0 ? "+" : "−"}{money(Math.abs(option.priceDeltaCents))}
                                              </span>
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <div className="flex flex-wrap gap-2">
                                      {group.options.map((option) => {
                                        const isSelected = currentValue === option.label;

                                        return (
                                          <button
                                            key={option.label}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => setSelections((prev) => ({
                                              ...prev,
                                              [product.id]: {
                                                ...selectedProduct,
                                                [group.name]: option.label,
                                              },
                                            }))}
                                            className={`min-h-9 rounded-full border px-3 py-2 text-[10px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8741F]/50 focus-visible:ring-offset-2 ${
                                              isSelected
                                                ? "border-[#D8741F] bg-[#D8741F] text-white"
                                                : "border-black/15 bg-white text-neutral-700 hover:border-[#D8741F]/60 hover:bg-[#FFF4E8] hover:text-neutral-900"
                                            }`}
                                          >
                                            {option.label}
                                            {option.priceDeltaCents !== 0 && (
                                              <span className={isSelected ? "ml-1 text-white/75" : "ml-1 text-neutral-500"}>
                                                {option.priceDeltaCents > 0 ? "+" : "−"}{money(Math.abs(option.priceDeltaCents))}
                                              </span>
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  )}
                                  <p className="mt-1.5 text-[9px] text-neutral-400" aria-live="polite">
                                    Selected: {currentValue || `Choose ${group.name.toLowerCase()}`}
                                  </p>
                                </fieldset>
                              );
                            })}

                            {/* PERSONALIZATION */}
                            {product.product_type !== "personalize" && product.allow_personalization && (
                              <label className="flex flex-col gap-1 mb-4 text-xs">
                                <span className="font-semibold uppercase tracking-wide text-[10.5px] text-neutral-700">
                                  {product.personalization_prompt ||
                                    "Personalization"}{" "}
                                  · +
                                  {money(
                                    product.personalization_price_delta_cents
                                  )}
                                </span>

                                <input
                                  value={
                                    personalization[product.id] ?? ""
                                  }
                                  maxLength={
                                    product.personalization_max_length
                                  }
                                  onChange={(event) =>
                                    setPersonalization((prev) => ({
                                      ...prev,
                                      [product.id]:
                                        event.target.value,
                                    }))
                                  }
                                  placeholder="Optional — e.g. Thabo"
                                  className="border border-black/20 rounded-lg px-2.5 py-2 text-xs bg-white"
                                />

                                {product.personalization_max_length >
                                  0 && (
                                  <span className="text-[9px] text-neutral-400 text-right">
                                    {
                                      (
                                        personalization[
                                          product.id
                                        ] ?? ""
                                      ).length
                                    }
                                    /
                                    {
                                      product.personalization_max_length
                                    }
                                  </span>
                                )}
                              </label>
                            )}

                            {/* ACTIONS */}
                            <div className="mt-auto pt-2 flex items-center justify-between gap-3">
                              {product.slug ? (
                                <Link
                                  href={`/products/${product.slug}`}
                                  className="text-[11px] font-bold uppercase underline underline-offset-2"
                                >
                                  View details
                                </Link>
                              ) : (
                                <span className="text-[11px] font-bold uppercase text-neutral-300">
                                  Details unavailable
                                </span>
                              )}

                              {product.product_type === "personalize" ? (
                                product.slug ? (
                                  <Link
                                    href={`/products/${product.slug}`}
                                    style={{ background: palette.black, color: palette.cream }}
                                    className="text-[11.5px] font-bold uppercase tracking-wide px-4 py-2.5 rounded-full"
                                  >
                                    Customise
                                  </Link>
                                ) : null
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => add(product)}
                                  style={{ background: palette.black, color: palette.cream }}
                                  className="text-[11.5px] font-bold uppercase tracking-wide px-4 py-2.5 rounded-full"
                                >
                                  {addedProduct === product.id ? "Added ✓" : "Add to bag"}
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
                {groupIndex === CROSS_SELL_AFTER_GROUP && groupedProducts.length > CROSS_SELL_AFTER_GROUP + 1 && (
                  <div className="mt-16"><ScoopfulCta slim /></div>
                )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SCOOPFUL CTA */}
      <section className="py-16">
        <div className="max-w-295 mx-auto px-8">
          <ScoopfulCta />
        </div>
      </section>
    </>
  );
}

