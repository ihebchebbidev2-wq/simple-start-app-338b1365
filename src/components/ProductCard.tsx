import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check, ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { Product } from "@/data/products";
import { formatTND } from "@/lib/format";

export const ProductCard = ({ product }: { product: Product }) => {
  const { t, i18n } = useTranslation();
  const { add } = useCart();
  const lang = i18n.language as "fr" | "ar" | "en";
  const badgeText = product.badge ? t(`product.${product.badge}`) : null;
  const [added, setAdded] = useState(false);

  const onAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    add(product.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  return (
    <article className="group flex flex-col bg-card text-card-foreground rounded-lg overflow-hidden border-2 border-brand-red transition-all duration-300 shadow-glow hover:-translate-y-0.5">
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative aspect-square bg-white overflow-hidden">
          <img
            src={product.image || "/placeholder.svg"}
            alt={product.name[lang]}
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-3 group-hover:scale-105 transition-transform duration-500 ease-out"
          />

          {/* Badges */}
          <div className="absolute top-2 inset-x-2 flex items-start justify-between pointer-events-none">
            {badgeText ? (
              <span className="px-2.5 py-1 rounded-sm bg-brand-blue text-white text-[10px] font-bold tracking-wider uppercase shadow-sm">
                {badgeText}
              </span>
            ) : <span />}
            {discount > 0 && (
              <span className="px-2.5 py-1 rounded-sm bg-brand-red text-white text-[10px] font-bold tracking-wider shadow-sm">
                −{discount}%
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Meta */}
      <div className="flex flex-col gap-2 p-3 sm:p-4 border-t border-black/5">
        <Link to={`/product/${product.slug}`} className="block">
          <h3 className="text-xs sm:text-sm font-semibold tracking-tight leading-snug line-clamp-2 text-brand-navy hover:text-brand-red transition-colors min-h-[2.5rem]">
            {product.name[lang]}
          </h3>
        </Link>

        <div className="flex items-baseline gap-2">
          <span className="text-base sm:text-lg font-extrabold tabular-nums text-brand-red">
            {formatTND(product.price, lang)}
          </span>
          {product.oldPrice && (
            <span className="text-xs text-muted-foreground line-through tabular-nums opacity-70">
              {formatTND(product.oldPrice, lang)}
            </span>
          )}
        </div>

        <button
          onClick={onAdd}
          aria-label={t("product.addToCart")}
          className={`mt-1 inline-flex items-center justify-center gap-2 h-9 sm:h-10 rounded-md text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-all duration-300 ${
            added
              ? "bg-success text-white"
              : "bg-brand-red text-white hover:bg-brand-red/90 hover:shadow-glow active:scale-[0.98]"
          }`}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" strokeWidth={2.5} />
              {t("cart.added")}
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" strokeWidth={2.25} />
              {t("product.addShort")}
            </>
          )}
        </button>
      </div>
    </article>
  );
};
