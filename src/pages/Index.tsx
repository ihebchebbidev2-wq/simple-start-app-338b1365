import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useRef } from "react";
import {
  ArrowRight, ArrowLeft, Check, Truck, ShieldCheck, RotateCcw, Headset,
  Tv, Smartphone, Apple, Monitor, Gamepad2, Flame, Tag,
} from "lucide-react";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { SEO } from "@/components/SEO";
import { articles } from "@/data/blog";
import { useCatalog } from "@/hooks/use-catalog";
import { useCategories } from "@/hooks/use-categories";

import heroTv from "@/assets/cw-hero-tv.jpg";
import worldMap from "@/assets/cw-world-map.png";
import promoArrows from "@/assets/cw-promo-arrows.jpg";

// Stylized text-based "brand chips" — safe, on-brand
const PROVIDERS = [
  { name: "beIN", color: "#5C2D91" },
  { name: "OSN", color: "#000000" },
  { name: "NETFLIX", color: "#E50914" },
  { name: "Canal+", color: "#000000" },
  { name: "DAZN", color: "#F8E81C", textColor: "#000" },
  { name: "Sky", color: "#0072C6" },
  { name: "MBC", color: "#0099D8" },
  { name: "TOD", color: "#FFC72C", textColor: "#000" },
  { name: "Star+", color: "#19224C" },
  { name: "Discovery", color: "#005CAB" },
];

const DEVICES = [
  { name: "Android", Icon: Smartphone },
  { name: "Apple TV", Icon: Apple },
  { name: "Smart TV", Icon: Tv },
  { name: "Windows", Icon: Monitor },
  { name: "Xbox", Icon: Gamepad2 },
  { name: "Fire TV", Icon: Flame },
];

const CATEGORY_TILES = [
  { name: "beIN SPORTS", to: "/category/bein", from: "#5C2D91", to2: "#3D1F66" },
  { name: "TOD", to: "/category/iptv", from: "#FFC72C", to2: "#E5A700", text: "#111" },
  { name: "MBC", to: "/category/iptv", from: "#0099D8", to2: "#006FA1" },
  { name: "NETFLIX", to: "/category/iptv", from: "#E50914", to2: "#9D0610" },
];

const Index = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const products = useCatalog();
  const categories = useCategories();
  const KNOWN = new Set(["iptv", "bein", "android"]);
  const customCategories = categories.filter((c) => !KNOWN.has(c.id));
  

  const iptvProducts = products.filter((p) => p.category === "iptv").slice(0, 6);
  const beinProducts = products.filter((p) => p.category === "bein").slice(0, 6);
  const boxes = products.filter((p) => p.category === "android").slice(0, 6);
  const fallback = products.slice(0, 6);

  return (
    <Layout>
      <SEO
        title="HamaElectroSat — IPTV Premium, Récepteurs 4K & Box Android Tunisie"
        description="Le meilleur de l'IPTV, des récepteurs satellite 4K et des box Android en Tunisie. Livraison 24-72h, paiement à la livraison, garantie 12 mois."
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Store",
          name: "HamaElectroSat",
          description: "IPTV, Récepteurs satellite, Box Android en Tunisie.",
          url: typeof window !== "undefined" ? window.location.origin : "",
          areaServed: "TN",
          currenciesAccepted: "TND",
          paymentAccepted: ["Cash"],
          address: { "@type": "PostalAddress", addressCountry: "TN", addressLocality: "Tunis" },
        }}
      />

      {/* Promo welcome strip — Tunisia payments */}
      <div className="bg-brand-deep/60 text-white text-center py-2 text-[11px] sm:text-xs font-semibold tracking-wider">
        💳 PAIEMENT SÉCURISÉ · CASH À LA LIVRAISON · 🇹🇳 LIVRAISON PARTOUT EN TUNISIE
      </div>

      {/* HERO */}
      <section className="relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="rounded-xl overflow-hidden shadow-elegant relative bg-brand-blue-deep">
            <div className="grid lg:grid-cols-5 gap-0">
              {/* Image side */}
              <div className="lg:col-span-3 relative aspect-[16/10] lg:aspect-auto">
                <img
                  src={heroTv}
                  alt="IPTV Premium"
                  fetchPriority="high"
                  decoding="async"
                  width={1600}
                  height={960}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-brand-blue-deep/40 via-transparent to-transparent" />
                {/* Best IPTV badge corner */}
                <div className="absolute top-5 left-5 sm:top-7 sm:left-7 bg-brand-yellow text-brand-deep px-3 py-1.5 text-[10px] sm:text-xs font-extrabold tracking-wider uppercase rounded-sm shadow-md">
                  ⭐ Best IPTV Service
                </div>
              </div>
              {/* Copy side */}
              <div className="lg:col-span-2 bg-gradient-to-br from-brand-blue to-brand-blue-deep text-white p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
                <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-brand-yellow mb-3">
                  IPTV · Récepteurs · Box TV
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.05] tracking-tight mb-4 uppercase">
                  {t("hero.title")} <span className="text-brand-yellow">{t("hero.titleAccent")}</span>
                </h1>
                <p className="text-white/85 text-sm sm:text-base mb-6 leading-relaxed">
                  {t("hero.subtitle")}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-brand-red hover:bg-brand-red/90 rounded-md text-sm font-bold uppercase tracking-wider transition-colors shadow-glow"
                  >
                    {t("hero.cta")}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                  <Link
                    to="/category/iptv"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/30 rounded-md text-sm font-bold uppercase tracking-wider transition-colors"
                  >
                    {t("categories.iptv")}
                  </Link>
                </div>
              </div>
            </div>

            {/* Provider chip strip overlay */}
            <div className="bg-white/95 backdrop-blur px-4 sm:px-8 py-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t-4 border-brand-red">
              {PROVIDERS.slice(0, 6).map((p) => (
                <span
                  key={p.name}
                  className="px-3 py-1 rounded text-[11px] sm:text-xs font-extrabold tracking-wider uppercase shadow-sm"
                  style={{ backgroundColor: p.color, color: p.textColor || "#fff" }}
                >
                  {p.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* IPTV PREMIUM PITCH (white panel) */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14">
        <div className="bg-white text-brand-navy rounded-xl shadow-card overflow-hidden grid md:grid-cols-2 gap-0">
          <div className="relative bg-white p-8 sm:p-10 flex items-center justify-center">
            <img
              src={worldMap}
              alt=""
              loading="lazy"
              className="w-full h-auto max-h-72 object-contain opacity-90"
            />
          </div>
          <div className="p-8 sm:p-10 bg-gradient-to-br from-white to-blue-50">
            <div className="inline-block px-3 py-1 bg-brand-red text-white text-[10px] font-bold tracking-wider uppercase rounded-sm mb-4">
              IPTV Premium
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight uppercase mb-5 leading-tight">
              🌍 HamaElectroSat : votre accès <span className="text-brand-blue">IPTV Premium</span> partout dans le monde
            </h2>
            <ul className="space-y-2.5 text-sm text-brand-navy/85">
              {[
                "+20 000 chaînes internationales : Sport, News, Movies, Series, Kids, 4K & FHD.",
                "Compatibilité Android, iOS, Smart TV, Windows, Fire TV, Apple TV.",
                "Activation immédiate · Support multilingue 24/7.",
                "Essai gratuit disponible avant achat.",
              ].map((line) => (
                <li key={line} className="flex gap-2">
                  <Check className="h-5 w-5 text-success shrink-0 mt-0.5" strokeWidth={2.5} />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/category/iptv"
              className="inline-flex mt-6 items-center gap-2 px-5 py-3 bg-brand-blue hover:bg-brand-blue-deep text-white rounded-md text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Découvrir les abonnements <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>

      {/* COMPATIBLE DEVICES */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="bg-white/95 rounded-xl shadow-card p-6 sm:p-8">
          <div className="text-center text-[11px] font-bold tracking-[0.22em] uppercase text-brand-navy/70 mb-5">
            Compatible avec tous vos appareils
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {DEVICES.map(({ name, Icon }) => (
              <div key={name} className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-blue-50 transition-colors">
                <div className="h-12 w-12 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center">
                  <Icon className="h-6 w-6" strokeWidth={1.75} />
                </div>
                <div className="text-[11px] font-bold tracking-wider uppercase text-brand-navy">{name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROVIDER MARQUEE STRIP */}
      <section className="bg-brand-blue-deep py-5 border-y-4 border-brand-yellow">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center flex-wrap gap-3">
            {PROVIDERS.map((p) => (
              <span
                key={p.name}
                className="px-3 py-1.5 rounded text-[11px] sm:text-xs font-extrabold tracking-wider uppercase shadow-md"
                style={{ backgroundColor: p.color, color: p.textColor || "#fff" }}
              >
                {p.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* IPTV PRODUCTS */}
      <ProductRow
        title="🎯 Les meilleurs abonnements IPTV"
        viewAll="/category/iptv"
        items={iptvProducts.length ? iptvProducts : fallback}
      />

      {/* BEIN PACKS */}
      <ProductRow
        title="📡 Les meilleurs packs beIN"
        viewAll="/category/bein"
        items={beinProducts.length ? beinProducts : fallback}
      />

      {/* BOX TV */}
      <ProductRow
        title="📺 Les meilleures Box TV"
        viewAll="/category/android"
        items={boxes.length ? boxes : fallback}
      />

      {/* DYNAMIC CUSTOM CATEGORIES — added by admin */}
      {customCategories.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <h2 className="text-center text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white mb-8">
            Découvrez nos nouvelles catégories
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {customCategories.map((c) => (
              <Link
                key={c.id}
                to={`/category/${c.id}`}
                className="group bg-white text-brand-navy rounded-xl overflow-hidden shadow-card hover:shadow-elegant transition-all duration-300 hover:-translate-y-1 flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-pedestal">
                  {c.image ? (
                    <img
                      src={c.image}
                      alt={c.name[lang] || c.name.fr || c.id}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl font-extrabold uppercase text-brand-blue/30">
                      {(c.name[lang] || c.id).slice(0, 2)}
                    </div>
                  )}
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <h3 className="text-base font-extrabold uppercase tracking-tight line-clamp-1 group-hover:text-brand-blue transition-colors">
                    {c.name[lang] || c.name.fr || c.id}
                  </h3>
                  {c.tagline?.[lang] && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{c.tagline[lang]}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* OTHER CATEGORIES — colored brand tiles */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <h2 className="text-center text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white mb-8">
          Nos autres catégories
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {CATEGORY_TILES.map((c) => (
            <Link
              key={c.name}
              to={c.to}
              className="group relative aspect-[3/2] rounded-xl overflow-hidden flex items-center justify-center shadow-card hover:shadow-elegant transition-all duration-300 hover:-translate-y-1"
              style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to2})` }}
            >
              <span
                className="text-2xl sm:text-3xl font-extrabold tracking-tight uppercase drop-shadow-sm"
                style={{ color: c.text || "#fff" }}
              >
                {c.name}
              </span>
              <ArrowRight className="absolute bottom-3 end-3 h-5 w-5 text-white/80 group-hover:translate-x-1 transition-transform rtl:rotate-180" style={{ color: c.text || undefined }} />
            </Link>
          ))}
        </div>
      </section>

      {/* SUPER PROMO BANNER */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="text-center mb-6">
          <h2 className="inline-block text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white pb-1 border-b-4 border-brand-red">
            Super Promo
          </h2>
        </div>
        <Link
          to="/shop"
          className="block group relative rounded-xl overflow-hidden shadow-elegant"
        >
          <img
            src={promoArrows}
            alt="Le coin des bonnes affaires"
            loading="lazy"
            width={1600}
            height={640}
            className="w-full h-auto group-hover:scale-[1.02] transition-transform duration-500"
          />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-yellow text-brand-deep rounded-sm text-[10px] sm:text-xs font-extrabold tracking-wider uppercase mb-3">
                <Tag className="h-3.5 w-3.5" /> Deals
              </div>
              <div className="text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-white drop-shadow-lg leading-none">
                Le coin des
              </div>
              <div className="text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-white drop-shadow-lg leading-none mt-1">
                bonnes affaires
              </div>
            </div>
          </div>
        </Link>
      </section>

      {/* TRUST STRIP — icons */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {[
            { Icon: Truck, ...t("trust.delivery", { returnObjects: true }) as any },
            { Icon: ShieldCheck, ...t("trust.cod", { returnObjects: true }) as any },
            { Icon: RotateCcw, ...t("trust.warranty", { returnObjects: true }) as any },
            { Icon: Headset, ...t("trust.support", { returnObjects: true }) as any },
          ].map(({ Icon, title, desc }, i) => (
            <div key={i} className="bg-white rounded-lg p-4 sm:p-5 flex items-center gap-3 sm:gap-4 shadow-card">
              <div className="h-11 w-11 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] sm:text-xs font-extrabold tracking-wider uppercase text-brand-navy">{title}</div>
                <div className="text-[11px] sm:text-xs text-muted-foreground/80 leading-snug truncate">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BLOG */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-end justify-between gap-6 mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
            {t("blog.title") ?? "Blog"}
          </h2>
          <Link
            to="/blog"
            className="hidden sm:inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white bg-brand-red hover:bg-brand-red/90 px-4 py-2 rounded-md transition-colors"
          >
            {t("blog.readMore") ?? "Voir tout"}
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {articles.slice(0, 3).map((article) => (
            <Link
              key={article.slug}
              to={`/blog/${article.slug}`}
              className="group bg-white text-brand-navy rounded-lg overflow-hidden shadow-card hover:shadow-elegant transition-all duration-300 hover:-translate-y-1 flex flex-col"
            >
              <div className="aspect-[16/10] overflow-hidden bg-pedestal">
                <img
                  src={article.cover}
                  alt={article.title[lang]}
                  width={1536}
                  height={960}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              </div>
              <div className="p-4 sm:p-5 flex flex-col gap-2">
                <span className="text-[10px] font-bold text-brand-red uppercase tracking-wider">
                  {article.category[lang]}
                </span>
                <h3 className="text-base font-bold leading-snug line-clamp-2 group-hover:text-brand-blue transition-colors">
                  {article.title[lang]}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {article.excerpt[lang]}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  );
};

// Reusable themed product carousel with prev/next controls
function ProductRow({
  title,
  viewAll,
  items,
}: {
  title: string;
  viewAll: string;
  items: ReturnType<typeof useCatalog>;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step * 2, behavior: "smooth" });
  };

  return (
    <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex items-end justify-between gap-4 mb-5 sm:mb-6">
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold uppercase tracking-tight text-white">
          {title}
        </h2>
        <div className="flex items-center gap-2">
          <Link
            to={viewAll}
            className="hidden sm:inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/90 hover:text-white border-b-2 border-brand-yellow pb-0.5 transition-colors"
          >
            Voir tout <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </Link>
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Précédent"
            className="h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors backdrop-blur"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Suivant"
            className="h-9 w-9 rounded-full bg-brand-red hover:bg-brand-red/90 text-white flex items-center justify-center transition-colors shadow-glow"
          >
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((p) => (
          <div
            key={p.id}
            data-card
            className="snap-start shrink-0 w-[46%] sm:w-[31%] md:w-[24%] lg:w-[19%] xl:w-[16%]"
          >
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default Index;
