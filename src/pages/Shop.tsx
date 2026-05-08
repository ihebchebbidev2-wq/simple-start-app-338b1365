import { useMemo, useState } from "react";
import { useSearchParams, useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SlidersHorizontal, X } from "lucide-react";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { SEO } from "@/components/SEO";
import shopHero from "@/assets/shop-hero.jpg";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CategoryKey } from "@/data/products";
import { useCatalog } from "@/hooks/use-catalog";
import { useSubcategories } from "@/hooks/use-subcategories";
import { useCategories } from "@/hooks/use-categories";

const Shop = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const { category } = useParams();
  const [params] = useSearchParams();
  const q = (params.get("q") || "").toLowerCase();
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");
  const products = useCatalog();
  const cats = useCategories();
  const CATS: CategoryKey[] = cats.map((c) => c.id);
  const catLabel = (id: string) => {
    const c = cats.find((x) => x.id === id);
    return c?.name[lang] || c?.name.fr || c?.name.en || t(`categories.${id}`, { defaultValue: id }) as string;
  };
  const PRICE_BOUNDS = products.reduce(
    (acc, p) => ({ min: Math.min(acc.min, p.price), max: Math.max(acc.max, p.price) }),
    { min: Infinity, max: 0 },
  );

  // Filter state
  const [catFilter, setCatFilter] = useState<CategoryKey | "all">("all");
  const [subFilter, setSubFilter] = useState<string>("");
  const [minPrice, setMinPrice] = useState<number | "">("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // URL category takes precedence over filter sidebar selection
  const effectiveCategory = category as CategoryKey | undefined;
  const activeCat = effectiveCategory || (catFilter !== "all" ? catFilter : undefined);
  const subs = useSubcategories(activeCat);

  const list = useMemo(() => {
    let r = products;
    if (effectiveCategory) r = r.filter((p) => p.category === effectiveCategory);
    else if (catFilter !== "all") r = r.filter((p) => p.category === catFilter);
    if (subFilter) r = r.filter((p) => p.subcategory === subFilter);
    if (q)
      r = r.filter(
        (p) =>
          p.name[lang].toLowerCase().includes(q) ||
          p.shortDesc[lang].toLowerCase().includes(q) ||
          p.slug.includes(q),
      );
    if (minPrice !== "") r = r.filter((p) => p.price >= Number(minPrice));
    if (maxPrice !== "") r = r.filter((p) => p.price <= Number(maxPrice));
    if (inStockOnly) r = r.filter((p) => p.inStock);
    if (sort === "price-asc") r = [...r].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") r = [...r].sort((a, b) => b.price - a.price);
    else if (sort === "rating") r = [...r].sort((a, b) => b.rating - a.rating);
    return r;
  }, [products, effectiveCategory, catFilter, q, sort, lang, minPrice, maxPrice, inStockOnly]);

  const title = effectiveCategory ? catLabel(effectiveCategory) : t("nav.shop");

  const activeCount =
    (catFilter !== "all" && !effectiveCategory ? 1 : 0) +
    (minPrice !== "" ? 1 : 0) +
    (maxPrice !== "" ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const resetAll = () => {
    setCatFilter("all");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
  };

  const FilterPanel = () => (
    <div className="space-y-6 text-card-foreground [&_.text-muted-foreground]:text-card-foreground/60 [&_.text-foreground\/80]:text-card-foreground/80">
      {/* Category */}
      {!effectiveCategory && (
        <div>
          <h3 className="text-sm font-bold mb-3">{t("shop.category")}</h3>
          <div className="space-y-2">
            {(["all", ...CATS] as const).map((c) => (
              <label key={c} className="flex items-center gap-2 cursor-pointer text-sm">
                <input
                  type="radio"
                  name="cat"
                  checked={catFilter === c}
                  onChange={() => setCatFilter(c)}
                  className="accent-accent h-4 w-4"
                />
                <span className={catFilter === c ? "font-semibold" : "text-foreground/80"}>
                  {c === "all" ? t("categories.all") : catLabel(c)}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {subs.length > 0 && (
        <div>
          <h3 className="text-sm font-bold mb-3">Sous-catégorie</h3>
          <select value={subFilter} onChange={(e) => setSubFilter(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent/40">
            <option value="">Toutes</option>
            {subs.map((s) => (
              <option key={s.id} value={s.id}>{s.name.fr || s.name.en || s.name.ar || s.slug}</option>
            ))}
          </select>
        </div>
      )}

      {/* Price range */}
      <div>
        <h3 className="text-sm font-bold mb-3">
          {t("shop.priceRange")}{" "}
          <span className="text-xs text-muted-foreground font-normal">
            ({PRICE_BOUNDS.min}–{PRICE_BOUNDS.max} TND)
          </span>
        </h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder={t("shop.min")}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value === "" ? "" : Number(e.target.value))}
            className="w-full h-10 px-3 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
          <span className="text-muted-foreground">–</span>
          <input
            type="number"
            min={0}
            placeholder={t("shop.max")}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value === "" ? "" : Number(e.target.value))}
            className="w-full h-10 px-3 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
        </div>
      </div>

      {/* Availability */}
      <div>
        <h3 className="text-sm font-bold mb-3">{t("shop.availability")}</h3>
        <label className="flex items-center gap-2 cursor-pointer text-sm">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-accent h-4 w-4"
          />
          <span className={inStockOnly ? "font-semibold" : "text-foreground/80"}>
            {t("shop.inStockOnly")}
          </span>
        </label>
      </div>

      {activeCount > 0 && (
        <button
          onClick={resetAll}
          className="w-full h-10 rounded-full bg-muted text-foreground text-sm font-semibold hover:bg-muted/70 transition-smooth"
        >
          {t("shop.reset")}
        </button>
      )}
    </div>
  );

  return (
    <Layout>
      <SEO
        title={`${title} — HamaElectroSat`}
        description={`${title} — HamaElectroSat Tunisie. ${t("hero.subtitle")}`}
      />

      {/* Page header — editorial banner */}
      <section className="relative overflow-hidden bg-[hsl(var(--brand-deep))] text-white">
        <img
          src={shopHero}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--brand-deep))] via-[hsl(var(--brand-deep))]/85 to-[hsl(var(--brand-deep))]/30" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-28">
          <nav className="text-[11px] sm:text-xs font-medium tracking-[0.18em] uppercase text-white/70 mb-5 flex items-center gap-2">
            <Link to="/" className="hover:text-white transition-colors">{t("nav.home")}</Link>
            <span className="text-white/40">/</span>
            <Link to="/shop" className="hover:text-white transition-colors">{t("nav.shop")}</Link>
            {effectiveCategory && (
              <>
                <span className="text-white/40">/</span>
                <span className="text-white">{title}</span>
              </>
            )}
          </nav>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium tracking-tighter leading-[0.95] text-white max-w-3xl">
            {title}
          </h1>
          <p className="mt-5 sm:mt-6 text-sm sm:text-base text-white/80 font-light tracking-wide">
            <span className="tabular-nums font-medium text-white">{list.length}</span> {t(list.length > 1 ? "cart.items" : "cart.item")}
            {q && <> · « {q} »</>}
          </p>
        </div>
      </section>

      {/* Category chips + sort */}
      <section className="border-b border-border bg-background/80 sticky top-20 z-30 backdrop-blur-md">
        <div className="container mx-auto px-4 py-3 flex items-center gap-2 overflow-x-auto">
          <Link
            to="/shop"
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-smooth ${
              !effectiveCategory
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground/80 hover:bg-muted/70"
            }`}
          >
            {t("categories.all")}
          </Link>
          {CATS.map((c) => (
            <Link
              key={c}
              to={`/category/${c}`}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-smooth ${
                effectiveCategory === c
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground/80 hover:bg-muted/70"
              }`}
            >
              {catLabel(c)}
            </Link>
          ))}
          <div className="ms-auto shrink-0 flex items-center gap-2">
            {/* Mobile filters trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  className="lg:hidden relative h-10 px-4 rounded-full border border-border bg-card text-sm font-semibold inline-flex items-center gap-2 hover:bg-muted transition-smooth"
                  aria-label={t("shop.filtersBtn")}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  {t("shop.filtersBtn")}
                  {activeCount > 0 && (
                    <span className="min-w-5 h-5 px-1 rounded-full bg-accent text-accent-foreground text-[10px] font-bold flex items-center justify-center">
                      {activeCount}
                    </span>
                  )}
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[85vw] sm:w-96 overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>{t("shop.filters")}</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterPanel />
                </div>
              </SheetContent>
            </Sheet>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              aria-label="Sort"
              className="h-10 ps-3 pe-8 rounded-full border border-border bg-card text-card-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="featured">{t("hero.cta")}</option>
              <option value="rating">★ {t("product.reviews")}</option>
              <option value="price-asc">↑ TND</option>
              <option value="price-desc">↓ TND</option>
            </select>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-40 rounded-2xl border border-border bg-card text-card-foreground p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  {t("shop.filters")}
                </h2>
                {activeCount > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-accent text-accent-foreground font-bold">
                    {activeCount}
                  </span>
                )}
              </div>
              <FilterPanel />
            </div>
          </aside>

          {/* Results */}
          <div>
            {/* Active filter chips */}
            {activeCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-5">
                <span className="text-xs font-semibold text-muted-foreground">
                  {t("shop.activeFilters")}:
                </span>
                {catFilter !== "all" && !effectiveCategory && (
                  <button
                    onClick={() => setCatFilter("all")}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted text-xs font-semibold hover:bg-muted/70"
                  >
                    {catLabel(catFilter)}
                    <X className="h-3 w-3" />
                  </button>
                )}
                {minPrice !== "" && (
                  <button
                    onClick={() => setMinPrice("")}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted text-xs font-semibold hover:bg-muted/70"
                  >
                    ≥ {minPrice} TND
                    <X className="h-3 w-3" />
                  </button>
                )}
                {maxPrice !== "" && (
                  <button
                    onClick={() => setMaxPrice("")}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted text-xs font-semibold hover:bg-muted/70"
                  >
                    ≤ {maxPrice} TND
                    <X className="h-3 w-3" />
                  </button>
                )}
                {inStockOnly && (
                  <button
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted text-xs font-semibold hover:bg-muted/70"
                  >
                    {t("shop.inStockOnly")}
                    <X className="h-3 w-3" />
                  </button>
                )}
                <button
                  onClick={resetAll}
                  className="text-xs font-semibold text-accent hover:underline ms-1"
                >
                  {t("shop.reset")}
                </button>
              </div>
            )}

            {list.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-lg font-semibold mb-2">{t("shop.noResults")}</p>
                <button
                  onClick={resetAll}
                  className="text-accent hover:underline text-sm font-semibold"
                >
                  {t("shop.reset")} →
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {list.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Shop;
