// IPTV subscription cards
import iptvAvatarPro from "@/assets/iptv-avatar-pro.jpg";
import iptvEs from "@/assets/iptv-es.jpg";
import iptvOrca from "@/assets/iptv-orca.jpg";
import iptvMatador from "@/assets/iptv-matador.jpg";
import iptvMmtv from "@/assets/iptv-mmtv.jpg";
import iptvPrince from "@/assets/iptv-prince.jpg";
import iptvSstv from "@/assets/iptv-sstv.jpg";
import iptvAlpha from "@/assets/iptv-alpha.jpg";
import iptvTanit from "@/assets/iptv-tanit.jpg";
import iptvNova from "@/assets/iptv-nova.jpg";
import iptvStrong8k from "@/assets/iptv-strong8k.jpg";
import iptvIron from "@/assets/iptv-iron.jpg";
import iptvKing365 from "@/assets/iptv-king365.jpg";
import iptvFormula from "@/assets/iptv-formula.jpg";
import iptvSmart from "@/assets/iptv-smart.jpg";

// beIN Sport packs
import bein3m from "@/assets/bein-3m.jpg";
import bein6m from "@/assets/bein-6m.jpg";
import bein12m from "@/assets/bein-12m.jpg";
import beinVipPack from "@/assets/bein-vip-pack.jpg";

// Android boxes
import boxX96qV10 from "@/assets/box-x96q-v10.jpg";
import boxX96qV14 from "@/assets/box-x96q-v14.jpg";
import boxX96qPlus from "@/assets/box-x96q-plus.jpg";
import boxZ96q from "@/assets/box-z96q.jpg";
import boxGoogleTv from "@/assets/box-google-tv.jpg";
import boxDcolor from "@/assets/box-dcolor-gd2.jpg";
import boxXiaomiS2 from "@/assets/box-xiaomi-s2.jpg";
import boxXiaomiS3 from "@/assets/box-xiaomi-s3.jpg";
import boxXiaomiStick from "@/assets/box-xiaomi-stick.jpg";

// CategoryKey is the slug/id of a category. Historically only "iptv" | "bein" | "android"
// were supported, but admins can now create custom categories from the back-office.
export type CategoryKey = string;

export type Localized = { fr: string; ar: string; en: string };

export interface Product {
  id: string;
  slug: string;
  name: Localized;
  shortDesc: Localized;
  description: Localized;
  category: CategoryKey;
  subcategory?: string | null;
  price: number; // TND
  oldPrice?: number;
  image: string;
  gallery?: string[];
  badge?: "new" | "bestseller" | "promo";
  inStock: boolean;
  rating: number;
  specs: Array<{ key: Localized; value: Localized }>;
}

const t = (fr: string, ar: string, en: string): Localized => ({ fr, ar, en });

// Helper for spec rows that are simple text
const spec = (k: [string, string, string], v: [string, string, string]) => ({
  key: t(k[0], k[1], k[2]),
  value: t(v[0], v[1], v[2]),
});

const iptvSpecs = (withDiwan: boolean) => [
  spec(["Type", "النوع", "Type"], ["Abonnement IPTV 12 mois", "اشتراك IPTV 12 شهرًا", "12-month IPTV subscription"]),
  spec(["Diwan", "ديوان", "Diwan"], withDiwan ? ["Inclus", "مُضمَّن", "Included"] : ["Non inclus", "غير مُضمَّن", "Not included"]),
  spec(["Qualité", "الجودة", "Quality"], ["HD / 4K", "HD / 4K", "HD / 4K"]),
  spec(["Activation", "التفعيل", "Activation"], ["Sous 24h", "خلال 24 ساعة", "Within 24h"]),
];

const beinSpecs = (months: number, vip: boolean) => [
  spec(["Type", "النوع", "Type"], [vip ? "Abonnement VIP" : "Abonnement Premium", vip ? "اشتراك VIP" : "اشتراك بريميوم", vip ? "VIP subscription" : "Premium subscription"]),
  spec(["Durée", "المدة", "Duration"], [`${months} mois`, `${months} أشهر`, `${months} months`]),
  spec(["Chaînes", "القنوات", "Channels"], ["beIN Sports HD", "beIN Sports HD", "beIN Sports HD"]),
  spec(["Activation", "التفعيل", "Activation"], ["Sous 24h", "خلال 24 ساعة", "Within 24h"]),
];

export const products: Product[] = [
  // ============ IPTV (15) ============
  {
    id: "iptv-avatar-pro-sd",
    slug: "avatar-pro-sans-diwan",
    name: t("Avatar Pro IPTV — Sans Diwan", "Avatar Pro IPTV — بدون ديوان", "Avatar Pro IPTV — without Diwan"),
    shortDesc: t("Abonnement IPTV 12 mois, sans Diwan.", "اشتراك IPTV 12 شهرًا، بدون ديوان.", "12-month IPTV subscription, no Diwan."),
    description: t(
      "Abonnement Avatar Pro IPTV 12 mois sans Diwan. Accès à des milliers de chaînes mondiales en HD/4K, films, séries et sport. Compatible avec tous les box Android, smartphones et smart TV.",
      "اشتراك Avatar Pro IPTV لمدة 12 شهرًا بدون ديوان. الوصول إلى آلاف القنوات العالمية بدقة HD/4K، الأفلام والمسلسلات والرياضة. متوافق مع جميع أجهزة Android والهواتف والتلفزيونات الذكية.",
      "Avatar Pro IPTV 12-month subscription without Diwan. Access to thousands of global channels in HD/4K, movies, series and sport. Works on all Android boxes, smartphones and smart TVs."
    ),
    category: "iptv", price: 49, image: iptvAvatarPro, badge: "bestseller", inStock: true, rating: 4.8,
    specs: iptvSpecs(false),
  },
  {
    id: "iptv-avatar-pro-d",
    slug: "avatar-pro-avec-diwan",
    name: t("Avatar Pro IPTV — Avec Diwan", "Avatar Pro IPTV — مع ديوان", "Avatar Pro IPTV — with Diwan"),
    shortDesc: t("Abonnement IPTV 12 mois, Diwan inclus.", "اشتراك IPTV 12 شهرًا، يشمل ديوان.", "12-month IPTV subscription with Diwan."),
    description: t(
      "Abonnement Avatar Pro IPTV 12 mois avec Diwan inclus. Profitez aussi des chaînes Diwan en plus du bouquet international, sport et VOD.",
      "اشتراك Avatar Pro IPTV لمدة 12 شهرًا مع ديوان. استمتع أيضًا بقنوات ديوان بالإضافة إلى الباقة الدولية والرياضة والمحتوى المرئي.",
      "Avatar Pro IPTV 12-month subscription with Diwan included. Enjoy Diwan channels alongside the international bundle, sport and VOD."
    ),
    category: "iptv", price: 55, image: iptvAvatarPro, inStock: true, rating: 4.8,
    specs: iptvSpecs(true),
  },
  {
    id: "iptv-es-sd",
    slug: "es-iptv-sans-diwan",
    name: t("ES IPTV — Sans Diwan", "ES IPTV — بدون ديوان", "ES IPTV — without Diwan"),
    shortDesc: t("ES IPTV 12 mois, sans Diwan.", "ES IPTV 12 شهرًا، بدون ديوان.", "ES IPTV 12 months, no Diwan."),
    description: t(
      "Abonnement ES IPTV 12 mois sans Diwan. Bouquet international, sport et VOD en HD.",
      "اشتراك ES IPTV لمدة 12 شهرًا بدون ديوان. باقة دولية، رياضة وفيديو حسب الطلب بدقة HD.",
      "ES IPTV 12-month subscription without Diwan. International bundle, sport and VOD in HD."
    ),
    category: "iptv", price: 49, image: iptvEs, inStock: true, rating: 4.6,
    specs: iptvSpecs(false),
  },
  {
    id: "iptv-es-d",
    slug: "es-iptv-avec-diwan",
    name: t("ES IPTV — Avec Diwan", "ES IPTV — مع ديوان", "ES IPTV — with Diwan"),
    shortDesc: t("ES IPTV 12 mois, Diwan inclus.", "ES IPTV 12 شهرًا، يشمل ديوان.", "ES IPTV 12 months with Diwan."),
    description: t(
      "Abonnement ES IPTV 12 mois avec Diwan. Bouquet complet incluant les chaînes Diwan.",
      "اشتراك ES IPTV لمدة 12 شهرًا مع ديوان. باقة كاملة تشمل قنوات ديوان.",
      "ES IPTV 12-month subscription with Diwan. Full bundle including Diwan channels."
    ),
    category: "iptv", price: 65, image: iptvEs, inStock: true, rating: 4.6,
    specs: iptvSpecs(true),
  },
  {
    id: "iptv-orca-sd",
    slug: "orca-sans-diwan",
    name: t("Orca IPTV — Sans Diwan", "Orca IPTV — بدون ديوان", "Orca IPTV — without Diwan"),
    shortDesc: t("Orca IPTV 12 mois, sans Diwan.", "Orca IPTV 12 شهرًا، بدون ديوان.", "Orca IPTV 12 months, no Diwan."),
    description: t(
      "Abonnement Orca IPTV 12 mois sans Diwan. Serveur stable avec une large variété de chaînes mondiales.",
      "اشتراك Orca IPTV لمدة 12 شهرًا بدون ديوان. خادم مستقر مع مجموعة واسعة من القنوات العالمية.",
      "Orca IPTV 12-month subscription without Diwan. Stable server with a wide variety of global channels."
    ),
    category: "iptv", price: 45, image: iptvOrca, badge: "promo", inStock: true, rating: 4.5,
    specs: iptvSpecs(false),
  },
  {
    id: "iptv-orca-d",
    slug: "orca-avec-diwan",
    name: t("Orca IPTV — Avec Diwan", "Orca IPTV — مع ديوان", "Orca IPTV — with Diwan"),
    shortDesc: t("Orca IPTV 12 mois, Diwan inclus.", "Orca IPTV 12 شهرًا، يشمل ديوان.", "Orca IPTV 12 months with Diwan."),
    description: t(
      "Abonnement Orca IPTV 12 mois avec Diwan. Pack complet avec chaînes Diwan en plus.",
      "اشتراك Orca IPTV لمدة 12 شهرًا مع ديوان. باقة كاملة تشمل قنوات ديوان.",
      "Orca IPTV 12-month subscription with Diwan. Full pack with Diwan channels included."
    ),
    category: "iptv", price: 69, image: iptvOrca, inStock: true, rating: 4.5,
    specs: iptvSpecs(true),
  },
  {
    id: "iptv-matador",
    slug: "matador-iptv",
    name: t("Matador IPTV", "Matador IPTV", "Matador IPTV"),
    shortDesc: t("Abonnement Matador 12 mois.", "اشتراك Matador 12 شهرًا.", "Matador 12-month subscription."),
    description: t(
      "Abonnement Matador IPTV 12 mois. Excellent rapport qualité-prix, idéal pour le sport et les chaînes arabes.",
      "اشتراك Matador IPTV لمدة 12 شهرًا. جودة ممتازة بسعر مناسب، مثالي للرياضة والقنوات العربية.",
      "Matador IPTV 12-month subscription. Great value, ideal for sport and Arabic channels."
    ),
    category: "iptv", price: 35, image: iptvMatador, inStock: true, rating: 4.4,
    specs: iptvSpecs(false),
  },
  {
    id: "iptv-mmtv",
    slug: "mmtv",
    name: t("MMTV IPTV", "MMTV IPTV", "MMTV IPTV"),
    shortDesc: t("Abonnement MMTV 12 mois économique.", "اشتراك MMTV 12 شهرًا اقتصادي.", "Affordable MMTV 12-month subscription."),
    description: t(
      "Abonnement MMTV IPTV 12 mois. Solution économique avec accès à de nombreuses chaînes en HD.",
      "اشتراك MMTV IPTV لمدة 12 شهرًا. حل اقتصادي مع الوصول إلى العديد من القنوات بدقة HD.",
      "MMTV IPTV 12-month subscription. Affordable solution with access to many HD channels."
    ),
    category: "iptv", price: 30, image: iptvMmtv, inStock: true, rating: 4.3,
    specs: iptvSpecs(false),
  },
  {
    id: "iptv-prince",
    slug: "prince-iptv-pro",
    name: t("Prince IPTV Pro", "Prince IPTV Pro", "Prince IPTV Pro"),
    shortDesc: t("Abonnement Prince Pro 12 mois.", "اشتراك Prince Pro 12 شهرًا.", "Prince Pro 12-month subscription."),
    description: t(
      "Abonnement Prince IPTV Pro 12 mois. Bouquet riche, serveur fiable et stable.",
      "اشتراك Prince IPTV Pro لمدة 12 شهرًا. باقة غنية وخادم موثوق ومستقر.",
      "Prince IPTV Pro 12-month subscription. Rich bundle, reliable and stable server."
    ),
    category: "iptv", price: 30, image: iptvPrince, inStock: true, rating: 4.4,
    specs: iptvSpecs(false),
  },
  {
    id: "iptv-sstv",
    slug: "sstv",
    name: t("SSTV IPTV", "SSTV IPTV", "SSTV IPTV"),
    shortDesc: t("Abonnement SSTV 12 mois.", "اشتراك SSTV 12 شهرًا.", "SSTV 12-month subscription."),
    description: t(
      "Abonnement SSTV IPTV 12 mois. Idéal pour la TV en famille, large choix de chaînes.",
      "اشتراك SSTV IPTV لمدة 12 شهرًا. مثالي لتلفزيون العائلة مع تشكيلة واسعة من القنوات.",
      "SSTV IPTV 12-month subscription. Great for family TV with a wide channel selection."
    ),
    category: "iptv", price: 35, image: iptvSstv, inStock: true, rating: 4.3,
    specs: iptvSpecs(false),
  },
  {
    id: "iptv-alpha-kemla",
    slug: "alpha-iptv-pack-kemla",
    name: t("Alpha IPTV — Pack Kemla", "Alpha IPTV — باقة كاملة", "Alpha IPTV — Full Pack"),
    shortDesc: t("Pack Alpha complet, premium 12 mois.", "باقة Alpha كاملة، بريميوم 12 شهرًا.", "Full Alpha premium 12-month pack."),
    description: t(
      "Abonnement Alpha IPTV pack complet 12 mois (kemla). Toutes les chaînes premium, sport, VOD, séries et plus.",
      "اشتراك Alpha IPTV الباقة الكاملة لمدة 12 شهرًا. جميع القنوات بريميوم، الرياضة، الفيديو حسب الطلب والمسلسلات.",
      "Alpha IPTV full pack 12-month subscription. All premium channels, sport, VOD, series and more."
    ),
    category: "iptv", price: 99, image: iptvAlpha, badge: "bestseller", inStock: true, rating: 4.9,
    specs: iptvSpecs(true),
  },
  {
    id: "iptv-tanit",
    slug: "tanit-iptv",
    name: t("Tanit IPTV", "Tanit IPTV", "Tanit IPTV"),
    shortDesc: t("Abonnement Tanit 12 mois, marque tunisienne.", "اشتراك Tanit 12 شهرًا، علامة تونسية.", "Tanit 12-month subscription, Tunisian brand."),
    description: t(
      "Abonnement Tanit IPTV 12 mois. Solution locale avec une excellente couverture des chaînes arabes.",
      "اشتراك Tanit IPTV لمدة 12 شهرًا. حل محلي مع تغطية ممتازة للقنوات العربية.",
      "Tanit IPTV 12-month subscription. Local solution with excellent Arabic channel coverage."
    ),
    category: "iptv", price: 30, image: iptvTanit, inStock: true, rating: 4.5,
    specs: iptvSpecs(false),
  },
  {
    id: "iptv-nova-d",
    slug: "nova-avec-diwan",
    name: t("Nova IPTV — Avec Diwan", "Nova IPTV — مع ديوان", "Nova IPTV — with Diwan"),
    shortDesc: t("Nova IPTV 12 mois, Diwan inclus.", "Nova IPTV 12 شهرًا، يشمل ديوان.", "Nova IPTV 12 months with Diwan."),
    description: t(
      "Abonnement Nova IPTV 12 mois avec Diwan. Très bonne stabilité, bouquet riche.",
      "اشتراك Nova IPTV لمدة 12 شهرًا مع ديوان. استقرار ممتاز وباقة غنية.",
      "Nova IPTV 12-month subscription with Diwan. Excellent stability, rich bundle."
    ),
    category: "iptv", price: 49, image: iptvNova, inStock: true, rating: 4.6,
    specs: iptvSpecs(true),
  },
  {
    id: "iptv-strong-8k",
    slug: "strong-8k-vip",
    name: t("Strong 8K VIP", "Strong 8K VIP", "Strong 8K VIP"),
    shortDesc: t("Abonnement premium 8K VIP 12 mois.", "اشتراك بريميوم 8K VIP 12 شهرًا.", "Premium 8K VIP 12-month subscription."),
    description: t(
      "Abonnement Strong 8K VIP 12 mois. Le top de la qualité jusqu'à 8K, serveur ultra stable, toutes les options premium.",
      "اشتراك Strong 8K VIP لمدة 12 شهرًا. أعلى جودة تصل إلى 8K، خادم فائق الاستقرار، جميع الخيارات بريميوم.",
      "Strong 8K VIP 12-month subscription. Top quality up to 8K, ultra-stable server, all premium options."
    ),
    category: "iptv", price: 119, image: iptvStrong8k, badge: "new", inStock: true, rating: 4.9,
    specs: iptvSpecs(true),
  },
  {
    id: "iptv-iron",
    slug: "iron-iptv",
    name: t("Iron IPTV", "Iron IPTV", "Iron IPTV"),
    shortDesc: t("Abonnement Iron 12 mois robuste.", "اشتراك Iron 12 شهرًا قوي.", "Rock-solid Iron 12-month subscription."),
    description: t(
      "Abonnement Iron IPTV 12 mois. Serveur robuste et fiable, large bouquet international.",
      "اشتراك Iron IPTV لمدة 12 شهرًا. خادم قوي وموثوق وباقة دولية واسعة.",
      "Iron IPTV 12-month subscription. Robust and reliable server, wide international bundle."
    ),
    category: "iptv", price: 69, image: iptvIron, inStock: true, rating: 4.7,
    specs: iptvSpecs(false),
  },
  {
    id: "iptv-king-365",
    slug: "king-365",
    name: t("King 365 IPTV", "King 365 IPTV", "King 365 IPTV"),
    shortDesc: t("Abonnement King 365 premium 12 mois.", "اشتراك King 365 بريميوم 12 شهرًا.", "King 365 premium 12-month subscription."),
    description: t(
      "Abonnement King 365 IPTV 12 mois. Une référence du marché, qualité 4K, énorme bouquet, serveur ultra stable.",
      "اشتراك King 365 IPTV لمدة 12 شهرًا. مرجع في السوق بجودة 4K وباقة ضخمة وخادم فائق الاستقرار.",
      "King 365 IPTV 12-month subscription. A market reference: 4K quality, huge bundle, ultra-stable server."
    ),
    category: "iptv", price: 109, image: iptvKing365, badge: "bestseller", inStock: true, rating: 4.9,
    specs: iptvSpecs(true),
  },
  {
    id: "iptv-formula",
    slug: "formula-iptv",
    name: t("Formula IPTV", "Formula IPTV", "Formula IPTV"),
    shortDesc: t("Abonnement Formula 12 mois sport-focus.", "اشتراك Formula 12 شهرًا للرياضة.", "Sport-focused Formula 12-month subscription."),
    description: t(
      "Abonnement Formula IPTV 12 mois. Spécial sport et compétitions internationales, bouquet complet.",
      "اشتراك Formula IPTV لمدة 12 شهرًا. خاص بالرياضة والمسابقات الدولية، باقة كاملة.",
      "Formula IPTV 12-month subscription. Tailored for sport and international competitions, full bundle."
    ),
    category: "iptv", price: 75, image: iptvFormula, inStock: true, rating: 4.7,
    specs: iptvSpecs(false),
  },
  {
    id: "iptv-smart",
    slug: "smart-iptv",
    name: t("Smart IPTV", "Smart IPTV", "Smart IPTV"),
    shortDesc: t("Abonnement Smart IPTV 12 mois.", "اشتراك Smart IPTV 12 شهرًا.", "Smart IPTV 12-month subscription."),
    description: t(
      "Abonnement Smart IPTV 12 mois. Application universelle compatible Smart TV Samsung, LG et tous les box Android.",
      "اشتراك Smart IPTV لمدة 12 شهرًا. تطبيق عالمي متوافق مع تلفزيونات Samsung وLG الذكية وجميع أجهزة Android.",
      "Smart IPTV 12-month subscription. Universal app compatible with Samsung & LG Smart TVs and all Android boxes."
    ),
    category: "iptv", price: 39, image: iptvSmart, inStock: true, rating: 4.5,
    specs: iptvSpecs(false),
  },

  // ============ beIN Sport (4) ============
  {
    id: "bein-3m",
    slug: "bein-premium-3-mois",
    name: t("beIN Sports Premium — 3 mois", "beIN Sports Premium — 3 أشهر", "beIN Sports Premium — 3 months"),
    shortDesc: t("Abonnement beIN Premium 3 mois.", "اشتراك beIN بريميوم 3 أشهر.", "beIN Premium 3-month subscription."),
    description: t(
      "Abonnement beIN SPORTS Premium 3 mois. Tous les matchs en direct, Ligue des Champions, Premier League, Liga et plus.",
      "اشتراك beIN SPORTS بريميوم لمدة 3 أشهر. جميع المباريات مباشرة، دوري أبطال أوروبا، البريميرليغ، الليغا والمزيد.",
      "beIN SPORTS Premium 3-month subscription. All live matches, Champions League, Premier League, La Liga and more."
    ),
    category: "bein", price: 169, image: bein3m, inStock: true, rating: 4.7,
    specs: beinSpecs(3, false),
  },
  {
    id: "bein-6m",
    slug: "bein-premium-6-mois",
    name: t("beIN Sports Premium — 6 mois", "beIN Sports Premium — 6 أشهر", "beIN Sports Premium — 6 months"),
    shortDesc: t("Abonnement beIN Premium 6 mois.", "اشتراك beIN بريميوم 6 أشهر.", "beIN Premium 6-month subscription."),
    description: t(
      "Abonnement beIN SPORTS Premium 6 mois. Pack semestriel pour ne rien manquer du sport mondial.",
      "اشتراك beIN SPORTS بريميوم لمدة 6 أشهر. باقة نصف سنوية لمتابعة كل أحداث الرياضة العالمية.",
      "beIN SPORTS Premium 6-month subscription. Half-year pack to never miss world sport."
    ),
    category: "bein", price: 329, image: bein6m, badge: "promo", inStock: true, rating: 4.7,
    specs: beinSpecs(6, false),
  },
  {
    id: "bein-12m",
    slug: "bein-premium-12-mois",
    name: t("beIN Sports Premium — 12 mois", "beIN Sports Premium — 12 شهرًا", "beIN Sports Premium — 12 months"),
    shortDesc: t("Abonnement beIN Premium 12 mois.", "اشتراك beIN بريميوم 12 شهرًا.", "beIN Premium 12-month subscription."),
    description: t(
      "Abonnement beIN SPORTS Premium 12 mois. Le pack annuel le plus avantageux pour les passionnés de sport.",
      "اشتراك beIN SPORTS بريميوم لمدة 12 شهرًا. الباقة السنوية الأكثر فائدة لعشاق الرياضة.",
      "beIN SPORTS Premium 12-month subscription. The best annual pack for sports fans."
    ),
    category: "bein", price: 629, image: bein12m, badge: "bestseller", inStock: true, rating: 4.9,
    specs: beinSpecs(12, false),
  },
  {
    id: "bein-vip-pack",
    slug: "bein-pack-vip",
    name: t("beIN Pack VIP (3 / 6 / 12 mois)", "beIN باقة VIP (3 / 6 / 12 شهرًا)", "beIN VIP Pack (3 / 6 / 12 months)"),
    shortDesc: t("VIP : 3m=49d · 6m=90d · 12m=149d", "VIP: 3أشهر=49د · 6أشهر=90د · 12شهر=149د", "VIP: 3m=49d · 6m=90d · 12m=149d"),
    description: t(
      "Pack VIP beIN Sports — Choisissez votre durée : Abonnement VIP 3 mois (49 TND), 6 mois (90 TND) ou 12 mois (149 TND). Le prix indiqué correspond à la formule 12 mois — précisez la durée souhaitée à la commande.",
      "باقة VIP beIN Sports — اختر مدتك: اشتراك VIP لـ 3 أشهر (49د) أو 6 أشهر (90د) أو 12 شهرًا (149د). السعر المعروض هو لمدة 12 شهرًا — حدد المدة المطلوبة عند الطلب.",
      "beIN Sports VIP Pack — Choose your duration: VIP 3-month (49 TND), 6-month (90 TND) or 12-month (149 TND). Price shown is for 12 months — specify duration at checkout."
    ),
    category: "bein", price: 149, image: beinVipPack, badge: "new", inStock: true, rating: 4.6,
    specs: [
      spec(["3 mois", "3 أشهر", "3 months"], ["49 TND", "49 د.ت", "49 TND"]),
      spec(["6 mois", "6 أشهر", "6 months"], ["90 TND", "90 د.ت", "90 TND"]),
      spec(["12 mois", "12 شهرًا", "12 months"], ["149 TND", "149 د.ت", "149 TND"]),
    ],
  },

  // ============ Box Android (9) ============
  {
    id: "box-x96q-v10-alpha",
    slug: "box-x96q-pro-v10-alpha-pack-complet",
    name: t(
      "Box X96Q Pro 4K v10 (2/16Go) + Alpha Pack Complet",
      "بوكس X96Q Pro 4K v10 (2/16ج.ب) + باقة Alpha الكاملة",
      "X96Q Pro 4K v10 Box (2/16GB) + Alpha Full Pack"
    ),
    shortDesc: t(
      "Box Android UHD 4K + abonnement ACS IPTV Alpha complet.",
      "بوكس أندرويد UHD 4K + اشتراك ACS IPTV Alpha كامل.",
      "Android UHD 4K box + ACS IPTV Alpha full subscription."
    ),
    description: t(
      "Box Android TV X96Q Pro UHD 4K, 2 Go RAM / 16 Go ROM, version v10. Livré avec abonnement ACS IPTV Alpha pack complet (12 mois).",
      "بوكس أندرويد X96Q Pro UHD 4K، 2 جيجا رام / 16 جيجا ذاكرة، إصدار v10. مع اشتراك ACS IPTV Alpha الباقة الكاملة (12 شهرًا).",
      "X96Q Pro Android TV box UHD 4K, 2GB RAM / 16GB ROM, v10. Includes ACS IPTV Alpha full pack subscription (12 months)."
    ),
    category: "android", price: 135, image: boxX96qV10, badge: "bestseller", inStock: true, rating: 4.7,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["2 Go / 16 Go", "2 جيجا / 16 جيجا", "2GB / 16GB"]),
      spec(["Résolution", "الدقة", "Resolution"], ["UHD 4K", "UHD 4K", "UHD 4K"]),
      spec(["Version", "الإصدار", "Version"], ["v10", "v10", "v10"]),
      spec(["Abonnement", "الاشتراك", "Subscription"], ["Alpha pack complet 12 mois", "Alpha باقة كاملة 12 شهرًا", "Alpha full pack 12 months"]),
    ],
  },
  {
    id: "box-x96q-v14-abo",
    slug: "box-x96q-pro-v14-4-64-abo",
    name: t(
      "Box X96Q Pro 4K v14 (4/64Go) + Abonnement",
      "بوكس X96Q Pro 4K v14 (4/64ج.ب) + اشتراك",
      "X96Q Pro 4K v14 Box (4/64GB) + Subscription"
    ),
    shortDesc: t(
      "Box Android puissante 4Go/64Go avec abonnement IPTV.",
      "بوكس أندرويد قوي 4ج/64ج مع اشتراك IPTV.",
      "Powerful 4GB/64GB Android box with IPTV subscription."
    ),
    description: t(
      "Box Android TV X96Q Pro UHD 4K v14, 4 Go RAM / 64 Go ROM. Performance fluide pour la 4K et le streaming. Livré avec abonnement IPTV.",
      "بوكس أندرويد X96Q Pro UHD 4K v14، 4 جيجا رام / 64 جيجا ذاكرة. أداء سلس للـ 4K والبث. مع اشتراك IPTV.",
      "X96Q Pro UHD 4K v14 Android TV box, 4GB RAM / 64GB ROM. Smooth performance for 4K and streaming. With IPTV subscription."
    ),
    category: "android", price: 169, image: boxX96qV14, inStock: true, rating: 4.7,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["4 Go / 64 Go", "4 جيجا / 64 جيجا", "4GB / 64GB"]),
      spec(["Résolution", "الدقة", "Resolution"], ["UHD 4K", "UHD 4K", "UHD 4K"]),
      spec(["Version", "الإصدار", "Version"], ["v14", "v14", "v14"]),
      spec(["Abonnement", "الاشتراك", "Subscription"], ["Inclus", "مُضمَّن", "Included"]),
    ],
  },
  {
    id: "box-x96q-v14-vierge",
    slug: "box-x96q-pro-v14-4-64-vierge",
    name: t(
      "Box X96Q Pro 4K v14 (4/64Go) — Vierge",
      "بوكس X96Q Pro 4K v14 (4/64ج.ب) — بدون اشتراك",
      "X96Q Pro 4K v14 Box (4/64GB) — No Subscription"
    ),
    shortDesc: t(
      "Box Android 4Go/64Go sans abonnement.",
      "بوكس أندرويد 4ج/64ج بدون اشتراك.",
      "4GB/64GB Android box, no subscription."
    ),
    description: t(
      "Box Android TV X96Q Pro UHD 4K v14, 4 Go RAM / 64 Go ROM, livrée vierge sans abonnement IPTV. Idéal si vous avez déjà votre application.",
      "بوكس أندرويد X96Q Pro UHD 4K v14، 4 جيجا رام / 64 جيجا ذاكرة، بدون اشتراك IPTV. مثالي إذا كان لديك تطبيقك الخاص.",
      "X96Q Pro UHD 4K v14 Android TV box, 4GB RAM / 64GB ROM, no IPTV subscription. Perfect if you already have your app."
    ),
    category: "android", price: 99, image: boxX96qV14, inStock: true, rating: 4.6,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["4 Go / 64 Go", "4 جيجا / 64 جيجا", "4GB / 64GB"]),
      spec(["Résolution", "الدقة", "Resolution"], ["UHD 4K", "UHD 4K", "UHD 4K"]),
      spec(["Abonnement", "الاشتراك", "Subscription"], ["Non inclus", "غير مُضمَّن", "Not included"]),
    ],
  },
  {
    id: "box-x96q-plus-h728",
    slug: "x96q-pro-plus-h728-android-14",
    name: t(
      "X96Q Pro Plus H728 (2/16Go) — Android 14",
      "X96Q Pro Plus H728 (2/16ج.ب) — أندرويد 14",
      "X96Q Pro Plus H728 (2/16GB) — Android 14"
    ),
    shortDesc: t(
      "Android 14, double WiFi + ACS Alpha pack complet.",
      "أندرويد 14، واي فاي مزدوج + باقة ACS Alpha الكاملة.",
      "Android 14, dual WiFi + ACS Alpha full pack."
    ),
    description: t(
      "Box X96Q Pro Plus H728, 2 Go / 16 Go, Double WiFi, Android TV 14, finition noire. Livré avec abonnement ACS TV Alpha pack complet.",
      "بوكس X96Q Pro Plus H728، 2ج / 16ج، واي فاي مزدوج، أندرويد TV 14، باللون الأسود. مع اشتراك ACS TV Alpha باقة كاملة.",
      "X96Q Pro Plus H728 box, 2GB / 16GB, Dual WiFi, Android TV 14, black finish. With ACS TV Alpha full pack subscription."
    ),
    category: "android", price: 199, image: boxX96qPlus, badge: "new", inStock: true, rating: 4.8,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["2 Go / 16 Go", "2 جيجا / 16 جيجا", "2GB / 16GB"]),
      spec(["Processeur", "المعالج", "Chipset"], ["H728", "H728", "H728"]),
      spec(["WiFi", "واي فاي", "WiFi"], ["Double bande", "ثنائي النطاق", "Dual band"]),
      spec(["Système", "النظام", "OS"], ["Android TV 14", "أندرويد TV 14", "Android TV 14"]),
    ],
  },
  {
    id: "box-z96q",
    slug: "box-z96q-android-12",
    name: t(
      "Box Z96Q (2/16Go) — Android 12 + Alpha pack",
      "بوكس Z96Q (2/16ج.ب) — أندرويد 12 + باقة Alpha",
      "Z96Q Box (2/16GB) — Android 12 + Alpha Pack"
    ),
    shortDesc: t(
      "Box Android 12 + abonnement ACS Alpha complet.",
      "بوكس أندرويد 12 + اشتراك ACS Alpha الكامل.",
      "Android 12 box + ACS Alpha full subscription."
    ),
    description: t(
      "Box Android TV Z96Q, 2 Go RAM / 16 Go ROM, Android 12. Livré avec abonnement ACS TV Alpha pack complet.",
      "بوكس أندرويد Z96Q، 2 جيجا رام / 16 جيجا، أندرويد 12. مع اشتراك ACS TV Alpha باقة كاملة.",
      "Z96Q Android TV box, 2GB RAM / 16GB ROM, Android 12. With ACS TV Alpha full pack subscription."
    ),
    category: "android", price: 169, image: boxZ96q, inStock: true, rating: 4.6,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["2 Go / 16 Go", "2 جيجا / 16 جيجا", "2GB / 16GB"]),
      spec(["Système", "النظام", "OS"], ["Android 12", "أندرويد 12", "Android 12"]),
      spec(["Abonnement", "الاشتراك", "Subscription"], ["Alpha pack complet", "Alpha باقة كاملة", "Alpha full pack"]),
    ],
  },
  {
    id: "box-x96q-v10-kemla",
    slug: "box-x96q-v10-alpha-pack-kemla",
    name: t(
      "Box X96Q Pro 4K v10 (2/16Go) + Alpha Kemla",
      "بوكس X96Q Pro 4K v10 (2/16ج.ب) + Alpha كاملة",
      "X96Q Pro 4K v10 Box (2/16GB) + Alpha Kemla"
    ),
    shortDesc: t(
      "Box Android 4K + ACS Alpha pack kemla complet.",
      "بوكس أندرويد 4K + ACS Alpha باقة كاملة.",
      "4K Android box + ACS Alpha kemla full pack."
    ),
    description: t(
      "Box Android TV X96Q Pro UHD 4K v10, 2 Go / 16 Go, livrée avec abonnement ACS TV Alpha pack kemla (complet).",
      "بوكس أندرويد X96Q Pro UHD 4K v10، 2ج / 16ج، مع اشتراك ACS TV Alpha باقة كاملة.",
      "X96Q Pro UHD 4K v10 Android TV box, 2GB / 16GB, with ACS TV Alpha kemla (full) pack subscription."
    ),
    category: "android", price: 135, image: boxX96qV10, inStock: true, rating: 4.7,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["2 Go / 16 Go", "2 جيجا / 16 جيجا", "2GB / 16GB"]),
      spec(["Résolution", "الدقة", "Resolution"], ["UHD 4K", "UHD 4K", "UHD 4K"]),
      spec(["Abonnement", "الاشتراك", "Subscription"], ["Alpha pack kemla", "Alpha باقة كاملة", "Alpha full pack"]),
    ],
  },
  {
    id: "box-stream-google-tv",
    slug: "stream-box-google-tv-4k-mibox-iptv-24m",
    name: t(
      "Stream Box Google TV 4K (4/32Go) + Mi Box IPTV 24 mois",
      "Stream Box Google TV 4K (4/32ج.ب) + Mi Box IPTV 24 شهرًا",
      "Stream Box Google TV 4K (4/32GB) + Mi Box IPTV 24 months"
    ),
    shortDesc: t(
      "Google TV 4K certifié + abonnement IPTV 24 mois.",
      "Google TV 4K معتمد + اشتراك IPTV 24 شهرًا.",
      "Google TV 4K certified + 24-month IPTV subscription."
    ),
    description: t(
      "Stream Box Google TV 4K certifié, 4 Go RAM / 32 Go ROM. Livré avec abonnement Mi Box IPTV 24 mois — un excellent rapport qualité-prix.",
      "Stream Box Google TV 4K معتمد، 4 جيجا رام / 32 جيجا ذاكرة. مع اشتراك Mi Box IPTV 24 شهرًا — جودة ممتازة بسعر مناسب.",
      "Google TV 4K certified Stream Box, 4GB RAM / 32GB ROM. Includes Mi Box IPTV 24-month subscription — outstanding value."
    ),
    category: "android", price: 189, image: boxGoogleTv, badge: "promo", inStock: true, rating: 4.8,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["4 Go / 32 Go", "4 جيجا / 32 جيجا", "4GB / 32GB"]),
      spec(["Système", "النظام", "OS"], ["Google TV (certifié)", "Google TV (معتمد)", "Google TV (certified)"]),
      spec(["Abonnement", "الاشتراك", "Subscription"], ["Mi Box IPTV 24 mois", "Mi Box IPTV 24 شهرًا", "Mi Box IPTV 24 months"]),
    ],
  },
  {
    id: "box-dcolor-gd2",
    slug: "tv-box-dcolor-gd2-google-tv-vierge",
    name: t(
      "TV Box Dcolor GD2 Google TV 4K (2/32Go) — Vierge",
      "TV Box Dcolor GD2 Google TV 4K (2/32ج.ب) — بدون اشتراك",
      "Dcolor GD2 Google TV 4K Box (2/32GB) — No Subscription"
    ),
    shortDesc: t(
      "Google TV certifié, 2/32 Go, sans abonnement.",
      "Google TV معتمد، 2/32 جيجا، بدون اشتراك.",
      "Google TV certified, 2/32GB, no subscription."
    ),
    description: t(
      "TV Box Dcolor GD2, Google TV certifié (GTV) 4K, 2 Go RAM / 32 Go ROM, livré vierge sans abonnement.",
      "TV Box Dcolor GD2، Google TV معتمد (GTV) 4K، 2 جيجا رام / 32 جيجا ذاكرة، بدون اشتراك.",
      "Dcolor GD2 TV Box, Google TV certified (GTV) 4K, 2GB RAM / 32GB ROM, no subscription."
    ),
    category: "android", price: 179, image: boxDcolor, inStock: true, rating: 4.6,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["2 Go / 32 Go", "2 جيجا / 32 جيجا", "2GB / 32GB"]),
      spec(["Système", "النظام", "OS"], ["Google TV (GTV)", "Google TV (GTV)", "Google TV (GTV)"]),
      spec(["Abonnement", "الاشتراك", "Subscription"], ["Non inclus", "غير مُضمَّن", "Not included"]),
    ],
  },
  {
    id: "box-xiaomi-s2",
    slug: "xiaomi-mi-box-s-2eme-gen-vierge",
    name: t(
      "Xiaomi Mi Box S 2ème Génération 4K (2/8Go) — Vierge",
      "Xiaomi Mi Box S الجيل الثاني 4K (2/8ج.ب) — بدون اشتراك",
      "Xiaomi Mi Box S 2nd Gen 4K (2/8GB) — No Subscription"
    ),
    shortDesc: t(
      "Mi Box S 2ème gen 4K Ultra HD, sans abonnement.",
      "Mi Box S الجيل الثاني 4K Ultra HD، بدون اشتراك.",
      "Mi Box S 2nd gen 4K Ultra HD, no subscription."
    ),
    description: t(
      "Box TV Xiaomi Mi Box S 2ème Génération, 4K Ultra HD, 2 Go RAM / 8 Go ROM, livrée vierge. Officiel Xiaomi.",
      "بوكس Xiaomi Mi Box S الجيل الثاني، 4K Ultra HD، 2 جيجا رام / 8 جيجا ذاكرة، بدون اشتراك. أصلي Xiaomi.",
      "Xiaomi Mi Box S 2nd Generation TV box, 4K Ultra HD, 2GB RAM / 8GB ROM, no subscription. Official Xiaomi."
    ),
    category: "android", price: 229, image: boxXiaomiS2, inStock: true, rating: 4.7,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["2 Go / 8 Go", "2 جيجا / 8 جيجا", "2GB / 8GB"]),
      spec(["Résolution", "الدقة", "Resolution"], ["4K Ultra HD", "4K Ultra HD", "4K Ultra HD"]),
      spec(["Marque", "العلامة", "Brand"], ["Xiaomi (officiel)", "Xiaomi (أصلي)", "Xiaomi (official)"]),
    ],
  },
  {
    id: "box-xiaomi-s3",
    slug: "xiaomi-mi-box-s-3eme-gen-google-tv-vierge",
    name: t(
      "Xiaomi Mi Box S 3ème Génération 4K Google TV (2/32Go) — Vierge",
      "Xiaomi Mi Box S الجيل الثالث 4K Google TV (2/32ج.ب) — بدون اشتراك",
      "Xiaomi Mi Box S 3rd Gen 4K Google TV (2/32GB) — No Subscription"
    ),
    shortDesc: t(
      "Dernière génération Mi Box S avec Google TV.",
      "أحدث جيل Mi Box S مع Google TV.",
      "Latest Mi Box S generation with Google TV."
    ),
    description: t(
      "Box TV Xiaomi Mi Box S 3ème Génération, 4K Ultra HD, Google TV, 2 Go RAM / 32 Go ROM, livrée vierge. Le top du streaming Xiaomi.",
      "بوكس Xiaomi Mi Box S الجيل الثالث، 4K Ultra HD، Google TV، 2 جيجا رام / 32 جيجا ذاكرة، بدون اشتراك. الأفضل في بث Xiaomi.",
      "Xiaomi Mi Box S 3rd Generation TV box, 4K Ultra HD, Google TV, 2GB RAM / 32GB ROM, no subscription. The best of Xiaomi streaming."
    ),
    category: "android", price: 269, image: boxXiaomiS3, badge: "new", inStock: true, rating: 4.8,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["2 Go / 32 Go", "2 جيجا / 32 جيجا", "2GB / 32GB"]),
      spec(["Système", "النظام", "OS"], ["Google TV", "Google TV", "Google TV"]),
      spec(["Résolution", "الدقة", "Resolution"], ["4K Ultra HD", "4K Ultra HD", "4K Ultra HD"]),
    ],
  },
  {
    id: "box-xiaomi-stick",
    slug: "xiaomi-tv-stick-4k-2eme-gen-vierge",
    name: t(
      "Xiaomi TV Stick 4K 2ème Génération (2/8Go) — Vierge",
      "Xiaomi TV Stick 4K الجيل الثاني (2/8ج.ب) — بدون اشتراك",
      "Xiaomi TV Stick 4K 2nd Gen (2/8GB) — No Subscription"
    ),
    shortDesc: t(
      "Clé HDMI streaming Xiaomi 4K, ultra portable.",
      "Stick HDMI Xiaomi 4K، فائق التنقل.",
      "Xiaomi 4K HDMI streaming stick, ultra portable."
    ),
    description: t(
      "Xiaomi TV Stick 4K 2ème Génération, 2 Go RAM / 8 Go ROM, livré vierge. Format compact, transformez n'importe quelle TV en Smart TV 4K.",
      "Xiaomi TV Stick 4K الجيل الثاني، 2 جيجا رام / 8 جيجا ذاكرة، بدون اشتراك. حجم صغير، حوّل أي تلفزيون إلى Smart TV 4K.",
      "Xiaomi TV Stick 4K 2nd Generation, 2GB RAM / 8GB ROM, no subscription. Compact form factor, turn any TV into a 4K Smart TV."
    ),
    category: "android", price: 219, image: boxXiaomiStick, inStock: true, rating: 4.6,
    specs: [
      spec(["RAM / ROM", "RAM / ROM", "RAM / ROM"], ["2 Go / 8 Go", "2 جيجا / 8 جيجا", "2GB / 8GB"]),
      spec(["Format", "النوع", "Form factor"], ["Stick HDMI", "Stick HDMI", "HDMI Stick"]),
      spec(["Résolution", "الدقة", "Resolution"], ["4K Ultra HD", "4K Ultra HD", "4K Ultra HD"]),
    ],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getRelated = (id: string, category: CategoryKey, n = 4) => products.filter((p) => p.category === category && p.id !== id).slice(0, n);
