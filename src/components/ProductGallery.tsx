import { useState, useMemo } from "react";
import type { Product } from "@/data/products";
import { useTranslation } from "react-i18next";

export const ProductGallery = ({ product, badgeText }: { product: Product; badgeText: string | null }) => {
  const { i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const images = useMemo(() => {
    const all = [product.image, ...(product.gallery || [])].filter(Boolean) as string[];
    return all.length ? all : ["/placeholder.svg"];
  }, [product.image, product.gallery]);
  const [active, setActive] = useState(0);
  const current = images[Math.min(active, images.length - 1)];

  return (
    <div>
      <div className="relative rounded-3xl overflow-hidden bg-[hsl(220_25%_97%)] border border-border aspect-square">
        <img
          src={current}
          alt={product.name[lang]}
          width={1024}
          height={1024}
          className="w-full h-full object-cover transition-opacity duration-300"
          fetchPriority="high"
        />
        {badgeText && (
          <span
            className={`absolute top-4 start-4 px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider text-white shadow-card ${
              product.badge === "promo"
                ? "bg-gradient-warm"
                : product.badge === "new"
                ? "bg-accent"
                : "bg-primary"
            }`}
          >
            {badgeText}
          </span>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-4 grid grid-cols-5 gap-2">
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                i === active ? "border-foreground" : "border-border hover:border-foreground/40"
              }`}
            >
              <img src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
