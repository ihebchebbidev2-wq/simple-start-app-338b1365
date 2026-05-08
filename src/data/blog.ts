import blog1 from "@/assets/blog-1.jpg";
import blog2 from "@/assets/blog-2.jpg";
import blog3 from "@/assets/blog-3.jpg";
import blog4 from "@/assets/blog-4.jpg";
import blog5 from "@/assets/blog-5.jpg";
import blog6 from "@/assets/blog-6.jpg";
import type { Localized } from "./products";

const t = (fr: string, ar: string, en: string): Localized => ({ fr, ar, en });

export interface Article {
  slug: string;
  cover: string;
  date: string;
  readingMinutes: number;
  category: Localized;
  title: Localized;
  excerpt: Localized;
  content: Localized;
}

export const articles: Article[] = [
  {
    slug: "meilleurs-recepteurs-satellite-tunisie-2026",
    cover: blog1, date: "2026-03-12", readingMinutes: 7,
    category: t("Satellite", "ساتلايت", "Satellite"),
    title: t(
      "Les meilleurs récepteurs satellite en Tunisie en 2026",
      "أفضل أجهزة استقبال الأقمار الصناعية في تونس سنة 2026",
      "The best satellite receivers in Tunisia in 2026"
    ),
    excerpt: t(
      "Comparatif complet des récepteurs HD les plus fiables : Vision Fun Pro 3, Forever, Vision FUN PRO PLUS et plus.",
      "مقارنة شاملة لأكثر أجهزة الاستقبال HD موثوقية: Vision Fun Pro 3، Forever، Vision Fun Pro Plus و أكثر.",
      "A complete comparison of the most reliable HD receivers: Vision Fun Pro 3, Forever, Vision Fun Pro Plus and more."
    ),
    content: t(
      `Choisir un récepteur satellite en 2026 n'est plus une affaire compliquée si l'on connaît les bons critères. En Tunisie, plusieurs modèles dominent le marché grâce à leur stabilité IPTV, la régularité des mises à jour officielles et la qualité de leur image Full HD.

## Pourquoi un récepteur dédié reste indispensable
Même avec une Smart TV, un récepteur satellite reste la meilleure façon d'accéder aux chaînes Nilesat, Hotbird et Astra avec une qualité d'image stable et un guide TV complet.

## Notre top 3
**1. Vision Forever HD** — Le best-seller incontesté en Tunisie. IPTV ultra stable, mises à jour gratuites, support Xtream Codes natif.
**2. Vision Fun Pro Plus** — Format ultra compact, parfait derrière la TV, processeur rapide.
**3. Vision Fun Pro 3** — Excellent rapport qualité-prix, idéal pour une seconde télévision.

## Critères à vérifier avant d'acheter
- Compatibilité IPTV (Xtream, Stalker)
- Support multi-satellites (Nilesat 7°W + Hotbird 13°E)
- Sortie HDMI Full HD
- Mises à jour officielles régulières
- Garantie locale

Chez HamaElectroSat, tous nos récepteurs sont garantis 12 mois et livrés partout en Tunisie en 24 à 72h.`,
      `اختيار جهاز استقبال الأقمار الصناعية في 2026 لم يعد أمرًا معقدًا إذا عرفنا المعايير الصحيحة. في تونس، تهيمن عدة موديلات على السوق بفضل استقرار IPTV، انتظام التحديثات الرسمية وجودة صورتها Full HD.

## لماذا يبقى جهاز استقبال مخصص ضروريًا
حتى مع Smart TV، يبقى جهاز استقبال الأقمار الصناعية أفضل طريقة للوصول إلى قنوات Nilesat و Hotbird و Astra بجودة صورة مستقرة و دليل قنوات كامل.

## أفضل 3 موديلات
**1. Vision Forever HD** — الأكثر مبيعًا بلا منازع في تونس. IPTV مستقر، تحديثات مجانية، دعم Xtream Codes.
**2. Vision Fun Pro Plus** — تصميم مدمج، مثالي خلف التلفاز، معالج سريع.
**3. Vision Fun Pro 3** — أفضل نسبة جودة-سعر، مثالي لتلفاز ثاني.

## معايير التحقق قبل الشراء
- توافق IPTV (Xtream، Stalker)
- دعم متعدد الأقمار (Nilesat 7°W + Hotbird 13°E)
- خرج HDMI Full HD
- تحديثات رسمية منتظمة
- ضمان محلي

في إلكتروسمارت، كل أجهزة الاستقبال مضمونة 12 شهرًا و موصلة في كامل تونس خلال 24 إلى 72 ساعة.`,
      `Choosing a satellite receiver in 2026 is no longer complicated if you know the right criteria. In Tunisia, several models dominate the market thanks to IPTV stability, regular official updates and Full HD image quality.

## Why a dedicated receiver still matters
Even with a Smart TV, a satellite receiver remains the best way to access Nilesat, Hotbird and Astra channels with stable image quality and a full TV guide.

## Our top 3
**1. Vision Forever HD** — The undisputed best seller in Tunisia. Ultra stable IPTV, free updates, native Xtream Codes support.
**2. Vision Fun Pro Plus** — Ultra compact, perfect behind the TV, fast processor.
**3. Vision Fun Pro 3** — Excellent value, ideal for a second TV.

## What to check before buying
- IPTV compatibility (Xtream, Stalker)
- Multi-satellite support (Nilesat 7°W + Hotbird 13°E)
- Full HD HDMI output
- Regular official updates
- Local warranty

At HamaElectroSat, all receivers come with a 12-month warranty and are delivered across Tunisia in 24 to 72 hours.`
    ),
  },
  {
    slug: "guide-achat-box-android-tv",
    cover: blog2, date: "2026-03-05", readingMinutes: 8,
    category: t("Android TV", "أندرويد TV", "Android TV"),
    title: t(
      "Guide d'achat : choisir la meilleure box Android TV",
      "دليل الشراء: اختر أفضل صندوق Android TV",
      "Buying guide: choosing the best Android TV box"
    ),
    excerpt: t(
      "RAM, stockage, certification Google, 4K HDR : tout ce qu'il faut savoir avant de vous équiper.",
      "RAM، التخزين، شهادة Google، 4K HDR: كل ما يجب معرفته قبل الشراء.",
      "RAM, storage, Google certification, 4K HDR: everything you need to know."
    ),
    content: t(
      `Une box Android TV transforme n'importe quelle télévision en Smart TV puissante. Mais avec des dizaines de modèles disponibles, comment choisir ?

## Les 4 critères essentiels
**RAM** : minimum 4 GB pour une expérience fluide en 2026.
**Stockage** : 32 GB minimum, 64 GB recommandé.
**Certification Google** : essentielle pour Netflix officiel et Disney+.
**Sortie 4K HDR** : standard aujourd'hui, vérifiez HDR10+ et Dolby Vision.

## Quelle box pour quel usage ?
- **Streaming familial (Netflix, YouTube, Shahid)** → Smart Box Pro 4K
- **Performance maximale + gaming léger** → Ultra Stream X1 (8 GB RAM)
- **Petit budget / seconde TV** → Mini Box Android 4K
- **Polyvalence + IPTV** → WAKA WB400

Toutes nos box Android sont compatibles avec les principales applications IPTV utilisées en Tunisie.`,
      `صندوق Android TV يحول أي تلفاز إلى Smart TV قوي. لكن مع عشرات الموديلات المتاحة، كيف نختار؟

## المعايير الأربعة الأساسية
**RAM**: 4 GB كحد أدنى لتجربة سلسة في 2026.
**التخزين**: 32 GB كحد أدنى، 64 GB موصى به.
**شهادة Google**: ضرورية لـ Netflix الرسمي و Disney+.
**خرج 4K HDR**: المعيار اليوم، تحقق من HDR10+ و Dolby Vision.

## أي صندوق لأي استخدام؟
- **بث عائلي (Netflix, YouTube, شاهد)** → Smart Box Pro 4K
- **أداء قصوى + ألعاب خفيفة** → Ultra Stream X1 (8 GB RAM)
- **ميزانية صغيرة / تلفاز ثاني** → Mini Box Android 4K
- **تعدد الاستخدامات + IPTV** → WAKA WB400

كل أصناف Android لدينا متوافقة مع أهم تطبيقات IPTV المستعملة في تونس.`,
      `An Android TV box turns any television into a powerful Smart TV. But with dozens of models available, how do you choose?

## The 4 essential criteria
**RAM**: minimum 4 GB for a smooth experience in 2026.
**Storage**: 32 GB minimum, 64 GB recommended.
**Google certification**: essential for official Netflix and Disney+.
**4K HDR output**: standard today, check for HDR10+ and Dolby Vision.

## Which box for which use?
- **Family streaming (Netflix, YouTube, Shahid)** → Smart Box Pro 4K
- **Maximum performance + light gaming** → Ultra Stream X1 (8 GB RAM)
- **Small budget / second TV** → Mini Android Box 4K
- **Versatile + IPTV** → WAKA WB400

All our Android boxes are compatible with the main IPTV apps used in Tunisia.`
    ),
  },
  {
    slug: "tnt-vs-satellite-tunisie",
    cover: blog3, date: "2026-02-22", readingMinutes: 6,
    category: t("TNT & Satellite", "TNT و ساتلايت", "TNT & Satellite"),
    title: t(
      "TNT ou Satellite en Tunisie : que choisir ?",
      "TNT أو ساتلايت في تونس: ماذا نختار؟",
      "TNT or Satellite in Tunisia: which one?"
    ),
    excerpt: t(
      "Les avantages, les coûts et les chaînes accessibles pour bien choisir entre TNT et satellite.",
      "المزايا، التكاليف و القنوات المتاحة لاختيار جيد بين TNT و الساتلايت.",
      "Benefits, costs and channels available to choose well between TNT and satellite."
    ),
    content: t(
      `En Tunisie, deux solutions principales pour recevoir la TV : la TNT (Télévision Numérique Terrestre) et le satellite. Voici comment trancher.

## La TNT : simple et gratuite
La TNT vous donne accès aux chaînes nationales tunisiennes en haute définition gratuitement, sans abonnement, avec une simple antenne intérieure ou extérieure.

**Pour qui ?** Foyers qui regardent surtout les chaînes locales (Watanya 1, Watanya 2, Hannibal, Nessma…).

## Le satellite : choix illimité
Avec une parabole orientée sur Nilesat 7°W ou Hotbird 13°E, vous accédez à des centaines de chaînes arabes, françaises, anglaises gratuitement.

**Pour qui ?** Foyers qui veulent du contenu international, du sport, des films.

## Notre recommandation
La meilleure solution est souvent la combinaison des deux : TNT pour les chaînes locales, satellite pour le reste. Notre switch DiSEqC permet même de combiner plusieurs satellites.`,
      `في تونس، حلان أساسيان لاستقبال التلفاز: TNT (التلفاز الرقمي الأرضي) و الساتلايت. هكذا نحسم.

## TNT: بسيطة و مجانية
TNT يعطيك وصولاً للقنوات الوطنية التونسية بدقة عالية مجانًا، دون اشتراك، بهوائي داخلي أو خارجي بسيط.

**لمن؟** العائلات التي تشاهد القنوات المحلية أساسًا (Watanya 1، Watanya 2، Hannibal، Nessma…).

## الساتلايت: خيار غير محدود
بصحن موجه نحو Nilesat 7°W أو Hotbird 13°E، تصل إلى مئات القنوات العربية و الفرنسية و الإنجليزية مجانًا.

**لمن؟** العائلات التي تريد محتوى دوليًا، رياضة، أفلامًا.

## نصيحتنا
الحل الأفضل غالبًا هو الجمع بين الاثنين: TNT للقنوات المحلية، الساتلايت للباقي. محول DiSEqC لدينا يسمح بدمج عدة أقمار.`,
      `In Tunisia, two main solutions to receive TV: TNT (Digital Terrestrial Television) and satellite. Here is how to decide.

## TNT: simple and free
TNT gives you access to Tunisian national channels in HD for free, no subscription, with a simple indoor or outdoor antenna.

**For whom?** Households who mostly watch local channels (Watanya 1, Watanya 2, Hannibal, Nessma…).

## Satellite: unlimited choice
With a dish pointed at Nilesat 7°W or Hotbird 13°E, you access hundreds of Arabic, French, English channels for free.

**For whom?** Households who want international content, sport, movies.

## Our recommendation
The best solution is often combining both: TNT for local, satellite for the rest. Our DiSEqC switch even allows combining multiple satellites.`
    ),
  },
  {
    slug: "installer-recepteur-satellite-soi-meme",
    cover: blog4, date: "2026-02-10", readingMinutes: 9,
    category: t("Installation", "التركيب", "Installation"),
    title: t(
      "Installer son récepteur satellite soi-même : guide pas à pas",
      "تركيب جهاز استقبال الأقمار بنفسك: دليل خطوة بخطوة",
      "Installing your satellite receiver yourself: step-by-step guide"
    ),
    excerpt: t(
      "Tous les câbles, branchements et réglages expliqués clairement pour réussir votre installation.",
      "كل الكابلات، التوصيلات و الضبط شرحت بوضوح لنجاح تركيبك.",
      "All cables, connections and settings explained clearly for a successful installation."
    ),
    content: t(
      `Installer un récepteur satellite chez soi n'est pas sorcier. Suivez ce guide pour gagner du temps et de l'argent.

## Matériel nécessaire
- Récepteur satellite + télécommande
- Câble HDMI
- Câble coaxial déjà installé (depuis la parabole)
- Multiprise

## Étape 1 — Branchements
1. Vissez le câble coaxial venant de la parabole sur l'entrée "LNB IN" du récepteur.
2. Branchez le HDMI entre le récepteur et la TV.
3. Alimentez le récepteur.

## Étape 2 — Recherche des chaînes
- Allumez la TV sur la bonne source HDMI.
- Allez dans le menu **Installation > Recherche automatique**.
- Sélectionnez le satellite (Nilesat ou Hotbird).
- Lancez le scan, attendez 2-3 minutes.

## Étape 3 — Organisation
- Triez vos chaînes favorites avec la fonction "favoris".
- Activez les mises à jour automatiques.

Notre support HamaElectroSat est disponible 7j/7 si vous avez la moindre question.`,
      `تركيب جهاز استقبال الأقمار في البيت ليس صعبًا. اتبع هذا الدليل لتوفير الوقت و المال.

## المعدات المطلوبة
- جهاز استقبال + جهاز تحكم
- كابل HDMI
- كابل محوري مركب من قبل (من الصحن)
- وصلة كهرباء

## الخطوة 1 — التوصيلات
1. ركب الكابل المحوري القادم من الصحن على مدخل "LNB IN" في الجهاز.
2. وصل HDMI بين الجهاز و التلفاز.
3. شغل الجهاز.

## الخطوة 2 — البحث عن القنوات
- شغل التلفاز على المصدر HDMI الصحيح.
- اذهب إلى قائمة **التركيب > البحث الآلي**.
- اختر القمر (Nilesat أو Hotbird).
- شغل المسح، انتظر 2-3 دقائق.

## الخطوة 3 — التنظيم
- رتب قنواتك المفضلة بميزة "المفضلة".
- فعل التحديثات الآلية.

دعمنا في إلكتروسمارت متاح 7/7 لأي سؤال.`,
      `Installing a satellite receiver at home is not rocket science. Follow this guide to save time and money.

## What you need
- Satellite receiver + remote
- HDMI cable
- Coax cable already installed (from the dish)
- Power strip

## Step 1 — Connections
1. Screw the coax cable coming from the dish onto the "LNB IN" input.
2. Plug HDMI between receiver and TV.
3. Power up the receiver.

## Step 2 — Channel search
- Turn the TV to the right HDMI source.
- Go to **Installation > Auto search**.
- Select the satellite (Nilesat or Hotbird).
- Start the scan, wait 2-3 minutes.

## Step 3 — Organization
- Sort your favorites with the "favorites" feature.
- Enable automatic updates.

Our HamaElectroSat support is available 7/7 for any question.`
    ),
  },
  {
    slug: "top-accessoires-tv-2026",
    cover: blog5, date: "2026-01-28", readingMinutes: 5,
    category: t("Accessoires", "ملحقات", "Accessories"),
    title: t(
      "Top 7 des accessoires TV indispensables en 2026",
      "أفضل 7 ملحقات تلفاز لا غنى عنها سنة 2026",
      "Top 7 essential TV accessories in 2026"
    ),
    excerpt: t(
      "Câbles HDMI 2.1, air mouse, switch DiSEqC : les essentiels pour profiter pleinement de votre installation.",
      "كابلات HDMI 2.1، Air mouse، محول DiSEqC: الأساسيات للاستمتاع بتركيبك.",
      "HDMI 2.1 cables, air mouse, DiSEqC switch: essentials to fully enjoy your setup."
    ),
    content: t(
      `Voici les 7 accessoires qui font la différence entre une installation TV correcte et une expérience exceptionnelle.

1. **Câble HDMI 2.1 tressé** — pour la 4K 120Hz et le 8K, indispensable pour les box récentes.
2. **Air mouse + clavier QWERTY** — pour piloter Android TV avec confort.
3. **Switch DiSEqC 4x1** — pour combiner plusieurs satellites.
4. **LNB universel 0.1 dB** — qualité de signal premium.
5. **Câble coaxial RG6** — faible perte, durable.
6. **Télécommande universelle rétroéclairée** — fini les recherches dans le noir.
7. **Antenne TNT amplifiée** — pour les chaînes locales en HD.

Tous disponibles chez HamaElectroSat avec garantie.`,
      `إليك الـ 7 ملحقات التي تصنع الفرق بين تركيب TV عادي و تجربة استثنائية.

1. **كابل HDMI 2.1 مجدول** — لـ 4K 120Hz و 8K، ضروري للصناديق الحديثة.
2. **Air mouse + لوحة مفاتيح QWERTY** — للتحكم في Android TV بسهولة.
3. **محول DiSEqC 4x1** — لدمج عدة أقمار.
4. **LNB عالمي 0.1 dB** — جودة إشارة متميزة.
5. **كابل محوري RG6** — فقد منخفض، متين.
6. **جهاز تحكم عام مضيء** — لا مزيد من البحث في الظلام.
7. **هوائي TNT مضخم** — للقنوات المحلية بـ HD.

كل ذلك متوفر في إلكتروسمارت بضمان.`,
      `Here are the 7 accessories that make the difference between an OK TV setup and a great experience.

1. **Braided HDMI 2.1 cable** — for 4K 120Hz and 8K, essential for modern boxes.
2. **Air mouse + QWERTY keyboard** — to control Android TV comfortably.
3. **DiSEqC 4x1 switch** — to combine several satellites.
4. **Universal 0.1 dB LNB** — premium signal quality.
5. **RG6 coax cable** — low loss, durable.
6. **Backlit universal remote** — no more searching in the dark.
7. **Amplified TNT antenna** — for local channels in HD.

All available at HamaElectroSat with warranty.`
    ),
  },
  {
    slug: "ameliorer-experience-tv-salon",
    cover: blog6, date: "2026-01-15", readingMinutes: 6,
    category: t("Conseils", "نصائح", "Tips"),
    title: t(
      "5 astuces pour transformer votre salon en vrai cinéma",
      "5 نصائح لتحويل صالونك إلى سينما حقيقية",
      "5 tips to turn your living room into a real cinema"
    ),
    excerpt: t(
      "De l'éclairage au son en passant par la box Android : nos conseils pour une immersion totale.",
      "من الإضاءة إلى الصوت مرورًا بصندوق Android: نصائحنا للانغماس التام.",
      "From lighting to sound to the Android box: our tips for total immersion."
    ),
    content: t(
      `Vous n'avez pas besoin d'investir une fortune pour avoir une expérience cinéma à la maison.

## 1. La bonne box Android
Une box 4K HDR avec un bon processeur change radicalement la qualité de Netflix, YouTube et Shahid.

## 2. Le câble HDMI 2.1
La plupart des gens utilisent un câble HDMI bas de gamme. Un vrai câble 2.1 transmet la 4K et le HDR sans perte.

## 3. L'éclairage
Installez un éclairage LED derrière la TV (rétroéclairage) pour réduire la fatigue oculaire et améliorer le contraste perçu.

## 4. Le son
Une simple barre de son fait des miracles par rapport aux haut-parleurs intégrés.

## 5. Le bon contenu
IPTV de qualité, abonnements légaux, contenu satellite gratuit : combinez tout pour ne jamais manquer de programmes.

HamaElectroSat vous équipe en une commande.`,
      `لا تحتاج لاستثمار ثروة للحصول على تجربة سينما في البيت.

## 1. صندوق Android المناسب
صندوق 4K HDR بمعالج جيد يغير جذريًا جودة Netflix و YouTube و شاهد.

## 2. كابل HDMI 2.1
معظم الناس يستعملون كابل HDMI رخيص. كابل 2.1 حقيقي ينقل 4K و HDR بدون خسارة.

## 3. الإضاءة
ركب إضاءة LED خلف التلفاز (إضاءة خلفية) لتقليل إجهاد العين و تحسين التباين المُدرَك.

## 4. الصوت
شريط صوت بسيط يصنع المعجزات مقارنة بمكبرات التلفاز المدمجة.

## 5. المحتوى المناسب
IPTV عالي الجودة، اشتراكات قانونية، محتوى ساتلايت مجاني: ادمج الكل حتى لا تفتقر للبرامج.

إلكتروسمارت يجهزك في طلبية واحدة.`,
      `You don't need to invest a fortune for a home cinema experience.

## 1. The right Android box
A 4K HDR box with a good processor radically changes Netflix, YouTube and Shahid quality.

## 2. The HDMI 2.1 cable
Most people use a cheap HDMI cable. A real 2.1 cable transmits 4K and HDR without loss.

## 3. Lighting
Install LED bias lighting behind the TV to reduce eye strain and improve perceived contrast.

## 4. Sound
A simple soundbar works wonders compared to TV's built-in speakers.

## 5. Right content
Quality IPTV, legal subscriptions, free satellite content: combine everything so you never run out.

HamaElectroSat equips you in one order.`
    ),
  },
];

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
