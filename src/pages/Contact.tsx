import { useState } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { Phone, Mail, MapPin, MessageCircle, Clock } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { toast } from "@/hooks/use-toast";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  message: z.string().trim().min(5).max(1000),
});

const Contact = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const tr = (fr: string, ar: string, en: string) => (lang === "ar" ? ar : lang === "en" ? en : fr);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      Object.entries(parsed.error.flatten().fieldErrors).forEach(([k, v]) => { if (v?.[0]) errs[k] = v[0]; });
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);
    setTimeout(() => {
      e.currentTarget?.reset?.();
      setSubmitting(false);
      toast({ title: t("contact.sent"), description: t("contact.sentDesc") });
    }, 400);
  };

  const channels = [
    {
      icon: Phone,
      title: tr("Téléphone", "الهاتف", "Phone"),
      value: "+216 21 669 757",
      href: "tel:+21621669757",
    },
    {
      icon: MessageCircle,
      title: "WhatsApp",
      value: tr("Réponse en quelques minutes", "ردّ في دقائق", "Replies in minutes"),
      href: "https://wa.me/21621669757",
    },
    {
      icon: Mail,
      title: tr("Email", "البريد الإلكتروني", "Email"),
      value: "contact@hamaelectrosat.tn",
      href: "mailto:contact@hamaelectrosat.tn",
    },
  ];

  return (
    <Layout>
      <SEO title={`${t("contact.title")} — HamaElectroSat`} description={t("contact.subtitle")} />

      {/* Hero */}
      <section className="bg-[hsl(var(--brand-deep))] text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24">
          <div className="text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase text-white/60 mb-5">
            HamaElectroSat
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tighter leading-[0.95] max-w-3xl">
            {t("contact.title")}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/80 font-light max-w-2xl">
            {t("contact.subtitle")}
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Channels */}
          <div className="lg:col-span-2 space-y-4">
            {channels.map((c) => (
              <a
                key={c.title}
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-5 sm:p-6 rounded-2xl border border-border bg-card hover:shadow-card transition-smooth"
              >
                <div className="shrink-0 h-11 w-11 rounded-2xl bg-brand-blue text-white flex items-center justify-center">
                  <c.icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground">{c.title}</div>
                  <div className="mt-1 text-base font-semibold text-foreground break-all">{c.value}</div>
                </div>
              </a>
            ))}

            <div className="p-5 sm:p-6 rounded-2xl bg-pedestal">
              <div className="flex items-center gap-2 text-sm font-semibold mb-2">
                <Clock className="h-4 w-4 text-brand-red" />
                {tr("Horaires", "أوقات العمل", "Hours")}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {tr("Lun – Sam : 9h – 19h", "الإثنين – السبت: 9 – 19", "Mon – Sat: 9am – 7pm")}<br />
                {tr("Dimanche : 10h – 16h", "الأحد: 10 – 16", "Sunday: 10am – 4pm")}
              </p>
              <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-brand-red" />
                Avenue Habib Bourguiba, Tunis 1000
              </div>
            </div>
          </div>

          {/* Form */}
          <form
            onSubmit={onSubmit}
            className="lg:col-span-3 bg-card border border-border rounded-3xl p-6 sm:p-8 space-y-5"
          >
            <div className="grid sm:grid-cols-2 gap-5">
              <label className="block">
                <span className="block text-sm font-medium mb-1.5">{t("contact.name")} *</span>
                <input
                  name="name"
                  required
                  className="w-full h-11 rounded-xl border border-border bg-background px-4 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
                {errors.name && <span className="text-xs text-destructive">{errors.name}</span>}
              </label>
              <label className="block">
                <span className="block text-sm font-medium mb-1.5">{t("checkout.email")} *</span>
                <input
                  name="email"
                  type="email"
                  required
                  className="w-full h-11 rounded-xl border border-border bg-background px-4 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
                {errors.email && <span className="text-xs text-destructive">{errors.email}</span>}
              </label>
            </div>
            <label className="block">
              <span className="block text-sm font-medium mb-1.5">{t("contact.message")} *</span>
              <textarea
                name="message"
                rows={6}
                required
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />
              {errors.message && <span className="text-xs text-destructive">{errors.message}</span>}
            </label>
            <button
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3 rounded-full bg-brand-red text-white font-semibold hover:bg-brand-red/90 transition-colors disabled:opacity-60"
            >
              {submitting ? t("checkout.submitting") : t("contact.send")}
            </button>
          </form>
        </div>
      </section>
    </Layout>
  );
};
export default Contact;
