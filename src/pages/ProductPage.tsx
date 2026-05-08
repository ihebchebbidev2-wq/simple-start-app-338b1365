import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { SEO } from "@/components/SEO";
import { useCart } from "@/contexts/CartContext";
import { getProductBySlug } from "@/lib/catalog";
import { useCatalog } from "@/hooks/use-catalog";
import { formatTND } from "@/lib/format";
import iconStar from "@/assets/icon-star.png";
import iconCheck from "@/assets/icon-check.png";
import iconTruck from "@/assets/icon-truck.png";
import iconCod from "@/assets/icon-cod.png";
import iconWarranty from "@/assets/icon-warranty.png";

const ProductPage = () => {
  const { slug } = useParams();
  const products = useCatalog();
  const product = getProductBySlug(slug || "");
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const { add } = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);

  if (!product)
    return (
      <Layout>
        <div className="container mx-auto px-4 py-32 text-center">
          <h1 className="text-3xl font-extrabold mb-3">404</h1>
          <Link to="/shop" className="text-accent font-semibold hover:underline">
            {t("cart.continueShopping")} →
          </Link>
        </div>
      </Layout>
    );

  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const badgeText = product.badge ? t(`product.${product.badge}`) : null;
  const trust = [
    { icon: iconTruck, key: "delivery" },
    { icon: iconCod, key: "cod" },
    { icon: iconWarranty, key: "warranty" },
  ];

  return (
    <Layout>
      <SEO
        title={`${product.name[lang]} — HamaElectroSat`}
        description={product.shortDesc[lang]}
        image={product.image}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name[lang],
          description: product.description[lang],
          image: product.image,
          offers: {
            "@type": "Offer",
            priceCurrency: "TND",
            price: product.price,
            availability: product.inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
          aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: 24 },
        }}
      />

      {/* Breadcrumb */}
      <div className="border-b border-border bg-muted/40">
        <div className="container mx-auto px-4 py-3 text-xs text-muted-foreground flex items-center gap-1.5">
          <Link to="/" className="hover:text-accent">{t("nav.home")}</Link>
          <span>/</span>
          <Link to={`/category/${product.category}`} className="hover:text-accent">
            {t(`categories.${product.category}`)}
          </Link>
          <span>/</span>
          <span className="text-foreground line-clamp-1">{product.name[lang]}</span>
        </div>
      </div>

      <section className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-14">
          {/* Gallery */}
          <ProductGallery product={product} badgeText={badgeText} />

          {/* Info */}
          <div className="lg:py-2">
            <Link
              to={`/category/${product.category}`}
              className="text-xs font-bold uppercase tracking-widest text-accent hover:underline"
            >
              {t(`categories.${product.category}`)}
            </Link>
            <h1 className="mt-3 text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              {product.name[lang]}
            </h1>

            <div className="mt-4 text-sm">
              <span
                className={`inline-flex items-center gap-1.5 font-semibold ${
                  product.inStock ? "text-success" : "text-destructive"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    product.inStock ? "bg-success" : "bg-destructive"
                  }`}
                />
                {product.inStock ? t("product.inStock") : t("product.outOfStock")}
              </span>
            </div>

            <p className="mt-5 text-muted-foreground leading-relaxed">{product.description[lang]}</p>

            {/* Price block */}
            <div className="mt-7 p-5 rounded-2xl bg-muted/40 border border-border">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-4xl md:text-5xl font-extrabold text-primary tracking-tight">
                  {formatTND(product.price, lang)}
                </span>
                {product.oldPrice && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">
                      {formatTND(product.oldPrice, lang)}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-destructive/10 text-destructive text-xs font-bold">
                      −{Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}%
                    </span>
                  </>
                )}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{t("checkout.cod")}</p>
            </div>

            {/* Quantity + CTAs */}
            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center border border-border rounded-full overflow-hidden self-start">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="−"
                  className="h-12 w-12 hover:bg-muted text-lg font-bold transition-smooth"
                >
                  −
                </button>
                <span className="w-12 text-center font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="+"
                  className="h-12 w-12 hover:bg-muted text-lg font-bold transition-smooth"
                >
                  +
                </button>
              </div>
              <button
                onClick={() => add(product.id, qty)}
                disabled={!product.inStock}
                className="flex-1 h-12 rounded-full bg-primary text-primary-foreground font-bold hover:bg-accent disabled:opacity-50 transition-smooth"
              >
                {t("product.addToCart")}
              </button>
              <button
                onClick={() => {
                  add(product.id, qty);
                  navigate("/checkout");
                }}
                disabled={!product.inStock}
                className="h-12 px-6 rounded-full bg-foreground text-background font-bold hover:bg-foreground/85 disabled:opacity-50 transition-smooth"
              >
                {t("product.buyNow")}
              </button>
            </div>

            {/* Trust strip */}
            <div className="mt-8 grid grid-cols-3 gap-3">
              {trust.map((tr) => (
                <div key={tr.key} className="flex flex-col items-center text-center p-3 rounded-xl border border-border bg-card">
                  <img src={tr.icon} alt="" width={48} height={48} className="h-10 w-10 object-contain mb-1.5" />
                  <span className="text-[11px] font-semibold leading-tight">{t(`trust.${tr.key}.title`)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Specs */}
        {product.specs.length > 0 && (
          <div className="mt-14 max-w-3xl">
            <h2 className="text-xl md:text-2xl font-extrabold mb-4">{t("product.specs")}</h2>
            <div className="rounded-2xl border border-border overflow-hidden bg-card">
              <dl>
                {product.specs.map((s, i) => (
                  <div
                    key={i}
                    className={`flex justify-between gap-3 px-5 py-3.5 text-sm ${
                      i % 2 === 0 ? "bg-muted/30" : ""
                    }`}
                  >
                    <dt className="text-muted-foreground">{s.key[lang]}</dt>
                    <dd className="font-semibold text-end">{s.value[lang]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}

        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-6">{t("product.related")}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Sticky mobile add-to-cart */}
      <div className="lg:hidden sticky bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <div>
            <div className="text-lg font-extrabold text-primary leading-none">
              {formatTND(product.price, lang)}
            </div>
            {product.oldPrice && (
              <div className="text-xs text-muted-foreground line-through">
                {formatTND(product.oldPrice, lang)}
              </div>
            )}
          </div>
          <button
            onClick={() => add(product.id, qty)}
            disabled={!product.inStock}
            className="ms-auto h-11 px-6 rounded-full bg-primary text-primary-foreground font-bold disabled:opacity-50 transition-smooth"
          >
            {t("product.addToCart")}
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default ProductPage;
