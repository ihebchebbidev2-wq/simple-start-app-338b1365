import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Minus, Plus, Trash2, ShoppingBag, ShieldCheck, Truck, AlertTriangle, Mail } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { useCart } from "@/contexts/CartContext";
import { formatTND } from "@/lib/format";
import { useCategories } from "@/hooks/use-categories";

const Cart = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const { detailedItems, setQuantity, remove, subtotal, count } = useCart();
  const categories = useCategories();
  const digitalIds = new Set(categories.filter((c) => c.isDigital).map((c) => c.id));
  const hasDigital = detailedItems.some((it) => digitalIds.has(it.product.category));
  const hasPhysical = detailedItems.some((it) => !digitalIds.has(it.product.category));
  const mixed = hasDigital && hasPhysical;
  const allDigital = hasDigital && !hasPhysical;
  const FREE_THRESHOLD = 200;
  const shipping = allDigital || subtotal >= FREE_THRESHOLD || subtotal === 0 ? 0 : 7;
  const remaining = Math.max(0, FREE_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_THRESHOLD) * 100);

  return (
    <Layout>
      <SEO title={`${t("cart.title")} — HamaElectroSat`} description={t("cart.title")} />
      <section className="container mx-auto px-4 py-8 md:py-12 pb-32 lg:pb-12">
        <div className="flex items-baseline justify-between mb-6 md:mb-8">
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">{t("cart.title")}</h1>
          {count > 0 && (
            <span className="text-sm text-muted-foreground">
              {count} {count === 1 ? t("cart.item") : t("cart.items")}
            </span>
          )}
        </div>

        {count === 0 ? (
          <div className="text-center py-16 md:py-24 bg-card border border-border rounded-3xl">
            <div className="mx-auto h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-5">
              <ShoppingBag className="h-9 w-9 text-muted-foreground" />
            </div>
            <p className="text-xl font-bold mb-2">{t("cart.empty")}</p>
            <p className="text-muted-foreground mb-6 px-4">{t("cart.emptyDesc")}</p>
            <Link to="/shop" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold hover:bg-accent transition-smooth">
              {t("cart.continueShopping")}
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="lg:col-span-2 space-y-3">
              {mixed && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-2xl p-4 flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-bold mb-1">Commande mixte impossible</p>
                    <p className="text-destructive/90">
                      Votre panier contient des produits numériques (livrés par email) et des produits physiques (livrés à domicile). Veuillez passer deux commandes séparées.
                    </p>
                  </div>
                </div>
              )}
              {allDigital && !mixed && (
                <div className="bg-accent/10 border border-accent/30 rounded-2xl p-4 flex items-start gap-3">
                  <Mail className="h-5 w-5 shrink-0 mt-0.5 text-accent" />
                  <div className="text-sm">
                    <p className="font-bold mb-0.5">Livraison numérique</p>
                    <p className="text-muted-foreground">Vos produits seront envoyés directement par email. Aucune adresse de livraison nécessaire.</p>
                  </div>
                </div>
              )}
              {/* Free shipping progress */}
              {!allDigital && shipping > 0 && (
                <div className="bg-card border border-border rounded-2xl p-4">
                  <p className="text-sm mb-2">
                    {remaining > 0 ? (
                      <>
                        <Truck className="inline h-4 w-4 me-1.5 -mt-0.5 text-accent" />
                        <span dangerouslySetInnerHTML={{
                          __html: lang === "ar"
                            ? `أضف <b>${formatTND(remaining, lang)}</b> للحصول على شحن مجاني 🎉`
                            : lang === "en"
                              ? `Add <b>${formatTND(remaining, lang)}</b> more for free shipping 🎉`
                              : `Plus que <b>${formatTND(remaining, lang)}</b> pour la livraison offerte 🎉`,
                        }} />
                      </>
                    ) : (
                      <span className="text-success font-semibold">✓ {t("cart.free")}</span>
                    )}
                  </p>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-accent to-success transition-all duration-500" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}

              {detailedItems.map((it) => (
                <div key={it.productId} className="flex gap-3 sm:gap-4 bg-card border border-border rounded-2xl p-3 sm:p-4 transition-smooth hover:border-accent/30">
                  <Link to={`/product/${it.product.slug}`} className="shrink-0">
                    <img
                      src={it.product.image}
                      alt={it.product.name[lang]}
                      width={120}
                      height={120}
                      loading="lazy"
                      className="h-20 w-20 sm:h-24 sm:w-24 rounded-xl object-cover bg-[hsl(220_25%_97%)]"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <Link to={`/product/${it.product.slug}`} className="font-semibold text-sm sm:text-base hover:text-accent line-clamp-2 leading-snug">
                      {it.product.name[lang]}
                    </Link>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {t(`categories.${it.product.category}`)}
                    </div>
                    <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center border border-border rounded-full">
                        <button
                          onClick={() => setQuantity(it.productId, it.quantity - 1)}
                          aria-label="−"
                          className="h-9 w-9 inline-flex items-center justify-center hover:bg-muted rounded-s-full"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{it.quantity}</span>
                        <button
                          onClick={() => setQuantity(it.productId, it.quantity + 1)}
                          aria-label="+"
                          className="h-9 w-9 inline-flex items-center justify-center hover:bg-muted rounded-e-full"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => remove(it.productId)}
                        aria-label={t("cart.remove")}
                        className="h-9 w-9 rounded-full hover:bg-destructive/10 hover:text-destructive flex items-center justify-center text-muted-foreground transition-smooth"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-end font-extrabold whitespace-nowrap text-sm sm:text-base self-start">
                    {formatTND(it.product.price * it.quantity, lang)}
                  </div>
                </div>
              ))}
            </div>

            <aside className="hidden lg:block bg-card border border-border rounded-2xl p-6 h-fit lg:sticky lg:top-24 shadow-card">
              <h2 className="font-bold text-lg mb-4">{t("checkout.review")}</h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">{t("cart.subtotal")}</span><span className="font-semibold">{formatTND(subtotal, lang)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t("cart.shipping")}</span><span className="font-semibold">{allDigital ? <span className="text-accent">—</span> : shipping === 0 ? <span className="text-success">{t("cart.free")}</span> : formatTND(shipping, lang)}</span></div>
                <div className="border-t border-border pt-3 mt-3 flex justify-between text-base">
                  <span className="font-bold">{t("cart.total")}</span>
                  <span className="font-extrabold text-primary text-xl">{formatTND(subtotal + shipping, lang)}</span>
                </div>
              </div>
              {mixed ? (
                <button disabled className="mt-5 flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-muted text-muted-foreground font-semibold cursor-not-allowed">
                  Commande mixte bloquée
                </button>
              ) : (
                <Link to="/checkout" className="mt-5 flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-primary text-primary-foreground font-semibold hover:bg-accent transition-smooth">
                  {t("cart.checkout")} →
                </Link>
              )}
              <Link to="/shop" className="mt-3 block text-center text-sm text-muted-foreground hover:text-accent">
                {t("cart.continueShopping")}
              </Link>
              <div className="mt-5 pt-5 border-t border-border flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-success" />
                {t("cart.secureCheckout")}
              </div>
            </aside>
          </div>
        )}
      </section>

      {/* Mobile sticky checkout bar */}
      {count > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur-md">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="text-[11px] text-muted-foreground uppercase tracking-wide">{t("cart.total")}</div>
              <div className="text-lg font-extrabold text-primary leading-none">
                {formatTND(subtotal + shipping, lang)}
              </div>
            </div>
            {mixed ? (
              <button disabled className="h-12 px-5 rounded-full bg-muted text-muted-foreground font-bold inline-flex items-center justify-center gap-2 cursor-not-allowed text-xs">
                Panier mixte
              </button>
            ) : (
              <Link
                to="/checkout"
                className="h-12 px-6 rounded-full bg-primary text-primary-foreground font-bold inline-flex items-center justify-center gap-2 hover:bg-accent transition-smooth"
              >
                {t("cart.checkout")} →
              </Link>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Cart;
