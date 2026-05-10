import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingCart, Menu, X, Phone, Package, Tv, Radio, Smartphone, Cable, Tag, ClipboardList } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useCatalog } from "@/hooks/use-catalog";
import { useCategories } from "@/hooks/use-categories";
import { useSubcategories } from "@/hooks/use-subcategories";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { formatTND } from "@/lib/format";
import logo from "@/assets/logo.png";

export const Header = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const { count, bump } = useCart();
  const navigate = useNavigate();
  const products = useCatalog();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [q, setQ] = useState("");
  const [showSug, setShowSug] = useState(false);
  const [animate, setAnimate] = useState(0);
  

  useEffect(() => {
    if (bump === 0) return;
    setAnimate((n) => n + 1);
    const id = setTimeout(() => setAnimate(0), 700);
    return () => clearTimeout(id);
  }, [bump]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-search-area]")) setShowSug(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const suggestions = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return products
      .filter((p) =>
        p.name[lang].toLowerCase().includes(term) ||
        p.shortDesc[lang].toLowerCase().includes(term) ||
        p.slug.includes(term),
      )
      .slice(0, 6);
  }, [q, products, lang]);

  const categories = useCategories();
  const subcategories = useSubcategories();
  const ICONS: Record<string, typeof Package> = { iptv: Tv, bein: Radio, android: Smartphone };
  const megaLinks = [
    { to: "/shop", label: t("nav.shop"), Icon: Package },
    ...categories.slice(0, 5).map((c) => ({
      to: `/category/${c.id}`,
      label: c.name[lang] || c.name.fr || c.name.en || c.id,
      Icon: ICONS[c.id] || Tag,
    })),
    { to: "/shop", label: t("nav.categories"), Icon: Cable },
  ];

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) {
      setShowSug(false);
      navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    }
  };

  const goToProduct = (slug: string) => {
    setShowSug(false);
    setQ("");
    navigate(`/product/${slug}`);
  };

  const SuggestionPanel = () =>
    showSug && q.trim() ? (
      <div className="absolute left-0 right-0 top-full mt-1 bg-white text-brand-navy rounded-md shadow-elegant overflow-hidden z-50 border border-black/10">
        {suggestions.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">
            {t("nav.noResults") ?? "Aucun produit trouvé."}
          </div>
        ) : (
          <ul className="max-h-96 overflow-y-auto">
            {suggestions.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => goToProduct(p.slug)}
                  className="w-full flex items-center gap-3 p-2.5 hover:bg-blue-50 transition-colors text-left"
                >
                  <img
                    src={p.image || "/placeholder.svg"}
                    alt=""
                    className="h-12 w-12 rounded object-contain bg-white border border-black/5 shrink-0"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">{p.name[lang]}</div>
                    <div className="text-[11px] text-muted-foreground uppercase tracking-wider">{p.category}</div>
                  </div>
                  <div className="text-sm font-extrabold text-brand-red tabular-nums shrink-0">
                    {formatTND(p.price, lang)}
                  </div>
                </button>
              </li>
            ))}
            <li className="border-t border-black/5">
              <button
                type="button"
                onClick={onSearch}
                className="w-full text-center text-[11px] font-bold uppercase tracking-wider py-2.5 bg-brand-red text-white hover:bg-brand-red/90 transition-colors"
              >
                {t("nav.viewAllResults") ?? `Voir tous les résultats pour "${q}"`}
              </button>
            </li>
          </ul>
        )}
      </div>
    ) : null;

  return (
    <header className="sticky top-0 z-50 bg-brand-blue-deep text-white shadow-lg">
      {/* Utility bar */}
      <div className="hidden md:block bg-brand-deep/40 text-white/80 text-[11px]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex h-8 items-center justify-between">
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-white transition-colors">{t("nav.about")}</Link>
            <Link to="/shipping" className="hover:text-white transition-colors">{t("footer.shipping")}</Link>
            <Link to="/contact" className="hover:text-white transition-colors">{t("footer.contact")}</Link>
            <Link to="/faq" className="hover:text-white transition-colors">FAQ</Link>
          </div>
          <div className="flex items-center gap-4">
            <a href="tel:+21621669757" className="flex items-center gap-1.5 hover:text-white transition-colors tabular-nums">
              <Phone className="h-3 w-3" /> +216 21 669 757
            </a>
            <span className="opacity-60">·</span>
            <span>{t("trust.support.title")}</span>
          </div>
        </div>
      </div>

      {/* Main bar: logo + search + actions */}
      <div className="bg-brand-blue">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 sm:gap-6 h-24 sm:h-28 lg:h-32">
            <Link to="/" className="flex items-center shrink-0 hover:opacity-95 transition-opacity">
              <img
                src={logo}
                alt="HamaElectroSat"
                width={520}
                height={160}
                className="h-16 sm:h-20 lg:h-24 w-auto object-contain drop-shadow-md"
              />
            </Link>

            {/* Big search bar (desktop) */}
            <div data-search-area className="hidden md:block flex-1 max-w-2xl relative">
              <form onSubmit={onSearch}>
                <div className="flex w-full bg-white rounded-md overflow-hidden shadow-sm">
                  <input
                    value={q}
                    onChange={(e) => { setQ(e.target.value); setShowSug(true); }}
                    onFocus={() => setShowSug(true)}
                    placeholder={t("nav.search") + "…"}
                    className="flex-1 h-11 px-4 text-sm text-brand-navy placeholder:text-muted-foreground/70 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label={t("nav.search")}
                    className="px-5 bg-brand-red text-white hover:bg-brand-red/90 transition-colors flex items-center justify-center"
                  >
                    <Search className="h-4 w-4" strokeWidth={2.25} />
                  </button>
                </div>
              </form>
              <SuggestionPanel />
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-3 sm:gap-5 ml-auto">
              <LanguageSwitcher />
            <Link
              to="/my-orders"
              aria-label="Mes commandes"
              title="Mes commandes"
              className="relative flex items-center gap-2 px-3 py-2 rounded-md hover:bg-white/10 transition-colors"
            >
              <ClipboardList className="h-5 w-5" strokeWidth={2} />
              <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider">Commandes</span>
            </Link>
              <Link
                to="/cart"
                aria-label={`${t("nav.cart")} (${count})`}
                className="relative flex items-center gap-2 px-3 py-2 rounded-md hover:bg-white/10 transition-colors"
              >
                <ShoppingCart
                  className={`h-5 w-5 ${animate ? "animate-cart-bump" : ""}`}
                  strokeWidth={2}
                />
                <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider">{t("nav.cart")}</span>
                {count > 0 && (
                  <span
                    key={count}
                    className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-red text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-brand-blue animate-btn-pop tabular-nums"
                  >
                    {count}
                  </span>
                )}
              </Link>
              <button
                aria-label={t("nav.menu")}
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-md hover:bg-white/10 transition-colors"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile search */}
          <div data-search-area className="md:hidden pb-3 relative">
            <form onSubmit={onSearch}>
              <div className="flex w-full bg-white rounded-md overflow-hidden">
                <input
                  value={q}
                  onChange={(e) => { setQ(e.target.value); setShowSug(true); }}
                  onFocus={() => setShowSug(true)}
                  placeholder={t("nav.search") + "…"}
                  className="flex-1 h-10 px-3 text-sm text-brand-navy placeholder:text-muted-foreground/70 focus:outline-none"
                />
                <button type="submit" aria-label={t("nav.search")} className="px-4 bg-brand-red text-white">
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>
            <SuggestionPanel />
          </div>
        </div>
      </div>

      {/* Mega category bar */}
      <nav className="hidden lg:block bg-brand-blue-deep border-t border-white/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex items-center gap-1 h-12">
            {megaLinks.map(({ to, label, Icon }) => (
              <li key={to + label}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 h-12 text-[11px] font-bold tracking-wider uppercase border-b-2 transition-colors ${
                      isActive
                        ? "border-brand-red text-white"
                        : "border-transparent text-white/85 hover:text-white hover:border-white/50"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" strokeWidth={2} />
                  {label}
                </NavLink>
              </li>
            ))}
            <li className="ml-auto flex items-center gap-2 text-[11px] font-bold tracking-wider uppercase text-brand-yellow">
              <span className="px-2 py-0.5 bg-brand-red rounded-sm">PROMO</span>
              <span className="text-white/90">{t("product.promo") ?? "Super Promo"}</span>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-brand-blue-deep border-t border-white/10 animate-fade-in-up">
          <div className="container mx-auto px-4 py-3 space-y-1">
            <NavLink
              to="/shop"
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-md text-xs font-bold tracking-wider uppercase transition-colors ${
                  isActive ? "bg-white/10 text-white" : "text-white/85 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Package className="h-4 w-4" />
              {t("nav.shop")}
            </NavLink>
            {categories.map((c) => {
              const Icon = ICONS[c.id] || Tag;
              const subs = subcategories.filter((s) => s.categoryId === c.id);
              return (
                <div key={c.id} className="space-y-1">
                  <NavLink
                    to={`/category/${c.id}`}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-3 rounded-md text-xs font-bold tracking-wider uppercase transition-colors ${
                        isActive ? "bg-white/10 text-white" : "text-white/85 hover:bg-white/10 hover:text-white"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {c.name[lang] || c.name.fr || c.name.en || c.id}
                  </NavLink>
                  {subs.length > 0 && (
                    <div className="ms-8 ps-2 border-s border-white/10 space-y-0.5">
                      {subs.map((s) => (
                        <NavLink
                          key={s.id}
                          to={`/category/${c.id}?sub=${encodeURIComponent(s.id)}`}
                          onClick={() => setMobileOpen(false)}
                          className="block px-3 py-2 rounded-md text-[11px] font-semibold text-white/75 hover:bg-white/10 hover:text-white transition-colors"
                        >
                          {s.name[lang] || s.name.fr || s.name.en || s.id}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
