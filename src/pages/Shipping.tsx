import { useTranslation } from "react-i18next";
import { Truck, RotateCcw, ShieldCheck, Clock, MapPin, CreditCard } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";

const Shipping = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";

  const tr = (fr: string, ar: string, en: string) => (lang === "ar" ? ar : lang === "en" ? en : fr);

  const blocks = [
    {
      icon: Truck,
      title: tr("Livraison rapide 24-72h", "توصيل سريع 24-72 ساعة", "Fast delivery 24-72h"),
      desc: tr(
        "Nous expédions partout en Tunisie sous 24 à 72 heures via nos partenaires logistiques.",
        "نشحن في جميع أنحاء تونس خلال 24 إلى 72 ساعة عبر شركائنا اللوجستيين.",
        "We ship anywhere in Tunisia within 24 to 72 hours via our logistics partners."
      ),
    },
    {
      icon: CreditCard,
      title: tr("Paiement à la livraison", "الدفع عند الاستلام", "Cash on delivery"),
      desc: tr(
        "Réglez en espèces directement au livreur. Paiement 100% sécurisé, sans frais.",
        "ادفع نقدًا مباشرة لعامل التوصيل. دفع آمن 100٪ وبدون رسوم.",
        "Pay cash directly to the courier. 100% secure, fee-free payment."
      ),
    },
    {
      icon: MapPin,
      title: tr("Couverture nationale", "تغطية وطنية", "Nationwide coverage"),
      desc: tr(
        "Tunis, Sfax, Sousse, Bizerte, Gabès, Kairouan… toutes les régions sont desservies.",
        "تونس، صفاقس، سوسة، بنزرت، قابس، القيروان… جميع المناطق مشمولة.",
        "Tunis, Sfax, Sousse, Bizerte, Gabès, Kairouan… all regions served."
      ),
    },
    {
      icon: RotateCcw,
      title: tr("Retours sous 7 jours", "إرجاع خلال 7 أيام", "7-day returns"),
      desc: tr(
        "Vous disposez de 7 jours pour retourner un article non utilisé en parfait état.",
        "لديك 7 أيام لإرجاع منتج غير مستخدم بحالة ممتازة.",
        "You have 7 days to return any unused item in perfect condition."
      ),
    },
    {
      icon: ShieldCheck,
      title: tr("Garantie 12 mois", "ضمان 12 شهرًا", "12-month warranty"),
      desc: tr(
        "Tous nos produits sont garantis 12 mois contre les défauts de fabrication.",
        "جميع منتجاتنا مضمونة لمدة 12 شهرًا ضد عيوب التصنيع.",
        "All our products are warranted 12 months against manufacturing defects."
      ),
    },
    {
      icon: Clock,
      title: tr("Activation IPTV sous 24h", "تفعيل IPTV خلال 24 ساعة", "IPTV activation within 24h"),
      desc: tr(
        "Vos abonnements IPTV et beIN sont activés en moins de 24 heures après confirmation.",
        "اشتراكات IPTV و beIN تُفعَّل في أقل من 24 ساعة بعد التأكيد.",
        "Your IPTV and beIN subscriptions are activated within 24 hours after confirmation."
      ),
    },
  ];

  return (
    <Layout>
      <SEO
        title={`${tr("Livraison & retours", "الشحن والإرجاع", "Shipping & Returns")} — HamaElectroSat`}
        description={tr(
          "Livraison 24-72h partout en Tunisie, paiement à la livraison, retours sous 7 jours, garantie 12 mois.",
          "توصيل 24-72 ساعة في جميع أنحاء تونس، الدفع عند الاستلام، الإرجاع خلال 7 أيام، ضمان 12 شهرًا.",
          "24-72h delivery across Tunisia, cash on delivery, 7-day returns, 12-month warranty."
        )}
      />

      {/* Hero */}
      <section className="bg-[hsl(var(--brand-deep))] text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24">
          <div className="text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase text-white/60 mb-5">
            HamaElectroSat
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tighter leading-[0.95] max-w-3xl">
            {tr("Livraison & retours", "الشحن والإرجاع", "Shipping & Returns")}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/80 font-light max-w-2xl">
            {tr(
              "Tout ce que vous devez savoir sur notre processus de livraison, retours et garanties.",
              "كل ما تحتاج معرفته عن عملية التوصيل والإرجاع والضمانات.",
              "Everything you need to know about our delivery process, returns and warranties."
            )}
          </p>
        </div>
      </section>

      {/* Grid */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24">
        <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {blocks.map((b, i) => (
            <div
              key={i}
              className="p-6 sm:p-8 rounded-3xl border border-border bg-card hover:shadow-card transition-smooth"
            >
              <div className="h-11 w-11 rounded-2xl bg-pedestal flex items-center justify-center mb-5">
                <b.icon className="h-5 w-5 text-foreground" strokeWidth={1.75} />
              </div>
              <h3 className="text-lg font-medium tracking-tight mb-2">{b.title}</h3>
              <p className="text-sm text-muted-foreground font-light leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>

        {/* Process timeline */}
        <div className="mt-16 sm:mt-20 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mb-8">
            {tr("Comment ça marche", "كيف تعمل الخدمة", "How it works")}
          </h2>
          <ol className="space-y-6">
            {[
              tr(
                "Passez votre commande en ligne en quelques clics.",
                "اطلب منتجاتك عبر الإنترنت في بضع نقرات.",
                "Place your order online in a few clicks."
              ),
              tr(
                "Notre équipe vous contacte par téléphone pour confirmer.",
                "يتصل بك فريقنا هاتفيًا للتأكيد.",
                "Our team calls you to confirm the order."
              ),
              tr(
                "Votre colis est expédié sous 24-72h selon votre région.",
                "يتم شحن طلبك خلال 24-72 ساعة حسب منطقتك.",
                "Your parcel ships within 24-72h depending on your region."
              ),
              tr(
                "Réception et paiement à la livraison directement au livreur.",
                "الاستلام والدفع عند التوصيل مباشرة لعامل التوصيل.",
                "Receive and pay on delivery directly to the courier."
              ),
            ].map((step, i) => (
              <li key={i} className="flex gap-5">
                <div className="shrink-0 h-9 w-9 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-medium tabular-nums">
                  {i + 1}
                </div>
                <p className="pt-1.5 text-base font-light text-foreground/90 leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </Layout>
  );
};

export default Shipping;
