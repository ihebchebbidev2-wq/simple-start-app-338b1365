import { useTranslation } from "react-i18next";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Award, Headphones, Sparkles, Truck, ShieldCheck, Users } from "lucide-react";

const About = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const tr = (fr: string, ar: string, en: string) => (lang === "ar" ? ar : lang === "en" ? en : fr);

  const values = [
    { icon: Award, key: "quality" },
    { icon: Headphones, key: "service" },
    { icon: Sparkles, key: "innovation" },
  ] as const;

  const stats = [
    { v: "10K+", l: tr("Clients satisfaits", "عميل راضٍ", "Happy customers") },
    { v: "24-72h", l: tr("Livraison Tunisie", "توصيل تونس", "Tunisia delivery") },
    { v: "12", l: tr("Mois de garantie", "شهر ضمان", "Months warranty") },
    { v: "7/7", l: tr("Support client", "دعم العملاء", "Customer support") },
  ];

  return (
    <Layout>
      <SEO title={`${t("about.title")} — HamaElectroSat`} description={t("about.intro")} />

      {/* Hero */}
      <section className="bg-[hsl(var(--brand-deep))] text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24">
          <div className="text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase text-white/60 mb-5">
            HamaElectroSat
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tighter leading-[0.95] max-w-3xl">
            {t("about.title")}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/80 font-light max-w-2xl">
            {t("about.intro")}
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            {stats.map((s) => (
              <div key={s.l} className="text-center sm:text-left">
                <div className="text-3xl sm:text-4xl font-extrabold text-brand-red tabular-nums">{s.v}</div>
                <div className="mt-1 text-xs sm:text-sm text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mb-4">{t("about.mission")}</h2>
          <p className="text-base sm:text-lg text-muted-foreground font-light leading-relaxed">
            {t("about.missionText")}
          </p>
        </div>

        {/* Values */}
        <h2 className="mt-16 sm:mt-20 text-2xl sm:text-3xl font-medium tracking-tight mb-8">{t("about.values")}</h2>
        <div className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {values.map(({ icon: Icon, key }) => (
            <div key={key} className="p-6 sm:p-8 rounded-3xl border border-border bg-card hover:shadow-card transition-smooth">
              <div className="h-11 w-11 rounded-2xl bg-pedestal flex items-center justify-center mb-5">
                <Icon className="h-5 w-5 text-foreground" strokeWidth={1.75} />
              </div>
              <h3 className="text-lg font-medium tracking-tight mb-2">{t(`about.${key}`)}</h3>
              <p className="text-sm text-muted-foreground font-light leading-relaxed">{t(`about.${key}Desc`)}</p>
            </div>
          ))}
        </div>

        {/* Why us */}
        <div className="mt-16 sm:mt-20 grid gap-6 sm:gap-8 sm:grid-cols-3">
          {[
            { icon: Truck, t: tr("Livraison rapide", "توصيل سريع", "Fast delivery"), d: tr("Partout en Tunisie 24-72h.", "في كل تونس 24-72 ساعة.", "Anywhere in Tunisia 24-72h.") },
            { icon: ShieldCheck, t: tr("Produits garantis", "منتجات مضمونة", "Guaranteed products"), d: tr("12 mois sur tout le matériel.", "12 شهر على جميع المعدات.", "12 months on all hardware.") },
            { icon: Users, t: tr("Équipe locale", "فريق محلي", "Local team"), d: tr("Conseillers basés en Tunisie.", "مستشارون في تونس.", "Advisors based in Tunisia.") },
          ].map((b, i) => (
            <div key={i} className="flex gap-4">
              <div className="shrink-0 h-11 w-11 rounded-2xl bg-brand-blue text-white flex items-center justify-center">
                <b.icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-base font-semibold mb-1">{b.t}</h3>
                <p className="text-sm text-muted-foreground font-light leading-relaxed">{b.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
};
export default About;
