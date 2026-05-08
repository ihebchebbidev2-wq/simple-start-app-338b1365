import { useTranslation } from "react-i18next";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const tr = (fr: string, ar: string, en: string) => (lang === "ar" ? ar : lang === "en" ? en : fr);

  const faqs = [
    {
      q: tr(
        "Combien de temps prend la livraison ?",
        "كم يستغرق التوصيل؟",
        "How long does delivery take?"
      ),
      a: tr(
        "La livraison prend entre 24 et 72 heures selon votre région en Tunisie.",
        "يستغرق التوصيل بين 24 و72 ساعة حسب منطقتك في تونس.",
        "Delivery takes between 24 and 72 hours depending on your region in Tunisia."
      ),
    },
    {
      q: tr(
        "Quels sont les modes de paiement acceptés ?",
        "ما هي طرق الدفع المقبولة؟",
        "What payment methods do you accept?"
      ),
      a: tr(
        "Nous acceptons le paiement à la livraison en espèces partout en Tunisie.",
        "نقبل الدفع نقدًا عند الاستلام في جميع أنحاء تونس.",
        "We accept cash on delivery throughout Tunisia."
      ),
    },
    {
      q: tr(
        "Mon abonnement IPTV sera activé quand ?",
        "متى يتم تفعيل اشتراك IPTV الخاص بي؟",
        "When will my IPTV subscription be activated?"
      ),
      a: tr(
        "Votre abonnement est activé en moins de 24 heures après confirmation de la commande.",
        "يتم تفعيل اشتراكك في أقل من 24 ساعة بعد تأكيد الطلب.",
        "Your subscription is activated within 24 hours after order confirmation."
      ),
    },
    {
      q: tr(
        "Quelle est la durée de la garantie ?",
        "ما هي مدة الضمان؟",
        "What is the warranty duration?"
      ),
      a: tr(
        "Tous nos produits matériels (box Android, récepteurs) sont garantis 12 mois.",
        "جميع منتجاتنا المادية (أجهزة أندرويد، المستقبلات) مضمونة 12 شهرًا.",
        "All our hardware products (Android boxes, receivers) come with a 12-month warranty."
      ),
    },
    {
      q: tr(
        "Puis-je retourner un produit ?",
        "هل يمكنني إرجاع منتج؟",
        "Can I return a product?"
      ),
      a: tr(
        "Oui, vous avez 7 jours pour retourner un article non utilisé dans son emballage d'origine.",
        "نعم، لديك 7 أيام لإرجاع منتج غير مستخدم في عبوته الأصلية.",
        "Yes, you have 7 days to return an unused item in its original packaging."
      ),
    },
    {
      q: tr(
        "Les box Android sont-elles compatibles avec ma TV ?",
        "هل أجهزة Android متوافقة مع تلفزيوني؟",
        "Are Android boxes compatible with my TV?"
      ),
      a: tr(
        "Oui, toutes nos box se connectent à n'importe quelle TV via HDMI. Aucune Smart TV requise.",
        "نعم، جميع أجهزتنا تتصل بأي تلفزيون عبر HDMI. لا حاجة لتلفزيون ذكي.",
        "Yes, all our boxes connect to any TV via HDMI. No Smart TV required."
      ),
    },
    {
      q: tr(
        "Quelle est la différence entre Avec Diwan et Sans Diwan ?",
        "ما الفرق بين مع ديوان وبدون ديوان؟",
        "What's the difference between With Diwan and Without Diwan?"
      ),
      a: tr(
        "« Avec Diwan » inclut les chaînes Diwan en plus du bouquet international standard.",
        "«مع ديوان» يشمل قنوات ديوان بالإضافة إلى الباقة الدولية القياسية.",
        "“With Diwan” includes Diwan channels in addition to the standard international bundle."
      ),
    },
    {
      q: tr(
        "Comment vous contacter en cas de problème ?",
        "كيف أتواصل معكم في حال وجود مشكلة؟",
        "How do I contact you if there's an issue?"
      ),
      a: tr(
        "Appelez-nous au +216 21 669 757 ou via la page Contact. Support 7j/7.",
        "اتصل بنا على +216 21 669 757 أو عبر صفحة الاتصال. الدعم متاح 7 أيام / 7.",
        "Call us at +216 21 669 757 or via the Contact page. Support 7 days a week."
      ),
    },
  ];

  return (
    <Layout>
      <SEO
        title={`FAQ — HamaElectroSat`}
        description={tr(
          "Réponses aux questions fréquentes sur la livraison, les abonnements IPTV, les box Android et la garantie.",
          "أجوبة على الأسئلة الشائعة حول التوصيل، اشتراكات IPTV، أجهزة أندرويد والضمان.",
          "Answers to frequently asked questions about delivery, IPTV subscriptions, Android boxes and warranty."
        )}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      {/* Hero */}
      <section className="bg-[hsl(var(--brand-deep))] text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24">
          <div className="text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase text-white/60 mb-5">
            FAQ
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tighter leading-[0.95] max-w-3xl">
            {tr("Questions fréquentes", "الأسئلة الشائعة", "Frequently asked questions")}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/80 font-light max-w-2xl">
            {tr(
              "Tout ce que vous devez savoir sur nos produits, services et conditions.",
              "كل ما تحتاج معرفته عن منتجاتنا، خدماتنا وشروطنا.",
              "Everything you need to know about our products, services and policies."
            )}
          </p>
        </div>
      </section>

      {/* Accordion */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 max-w-3xl">
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((f, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className="border border-border rounded-2xl px-5 sm:px-6 bg-card"
            >
              <AccordionTrigger className="text-left text-base sm:text-lg font-medium tracking-tight hover:no-underline py-5">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm sm:text-base text-muted-foreground font-light leading-relaxed pb-5">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {/* Contact CTA */}
        <div className="mt-12 p-8 sm:p-10 rounded-3xl bg-pedestal text-center">
          <p className="text-base sm:text-lg font-light text-foreground/80 mb-5">
            {tr(
              "Vous ne trouvez pas la réponse à votre question ?",
              "لم تجد جواب سؤالك؟",
              "Can't find the answer to your question?"
            )}
          </p>
          <a
            href="tel:+21621669757"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors tabular-nums"
          >
            +216 21 669 757
          </a>
        </div>
      </section>
    </Layout>
  );
};

export default FAQ;
