"use client";

import Image from "next/image";
import { useState } from "react";
import { getProductThumbnailUrl } from "@/lib/product-images/paths";

type ProductImage = {
  id: string;
  image_url: string;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
};

type ProductGalleryProps = {
  images: ProductImage[];
  productName: string;
  fallbackImage: string;
  fallbackBackground: string;
};

export default function ProductGallery({
  images,
  productName,
  fallbackImage,
  fallbackBackground,
}: ProductGalleryProps) {
  const sortedImages = [...images].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedImage = sortedImages[selectedIndex];

  function showPrevious() {
    setSelectedIndex((current) =>
      current === 0 ? sortedImages.length - 1 : current - 1
    );
  }

  function showNext() {
    setSelectedIndex((current) =>
      current === sortedImages.length - 1 ? 0 : current + 1
    );
  }

  return (
    <div className="product-gallery min-w-0">
      <div
        style={{ background: fallbackBackground }}
        className="relative aspect-4/4.25 overflow-hidden rounded-3xl bg-white sm:aspect-square md:rounded-[30px]"
      >
        {selectedImage ? (
          <Image
            key={selectedImage.id}
            src={selectedImage.image_url}
            alt={selectedImage.alt_text || productName}
            fill
            unoptimized
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-contain p-5 transition-opacity duration-300 sm:p-8"
          />
        ) : (
          <Image
            src={fallbackImage}
            alt={productName}
            fill
            unoptimized
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-contain p-8"
          />
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/10 to-transparent" />

        {sortedImages.length > 1 && (
          <>
            <div className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-extrabold tabular-nums text-black">
              {String(selectedIndex + 1).padStart(2, "0")} / {String(sortedImages.length).padStart(2, "0")}
            </div>
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Show previous product image"
                className="product-gallery-control grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/95 text-lg text-black shadow-sm transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
              >
                <span aria-hidden="true">←</span>
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Show next product image"
                className="product-gallery-control grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/95 text-lg text-black shadow-sm transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </>
        )}

        {sortedImages.length === 0 && (
          <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-black">
            Product preview
          </span>
        )}
      </div>

      {sortedImages.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-2" aria-label="Product images">
          {sortedImages.map((image, index) => {
            const isSelected = index === selectedIndex;
            const thumbnailUrl =
              getProductThumbnailUrl(image.image_url) ?? image.image_url;

            return (
              <button
                key={image.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View image ${index + 1} of ${sortedImages.length}`}
                aria-pressed={isSelected}
                className={`relative h-19 w-19 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 sm:h-22 sm:w-22 ${
                  isSelected
                    ? "border-black"
                    : "border-black/10 hover:border-black/45"
                }`}
              >
                <Image
                  src={thumbnailUrl}
                  alt={image.alt_text || `${productName}, view ${index + 1}`}
                  width={176}
                  height={176}
                  unoptimized
                  loading="lazy"
                  className="h-full w-full object-contain p-1.5"
                />
                {image.is_primary && (
                  <span className="absolute bottom-1 left-1 rounded-full bg-black px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-white">
                    Main
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
