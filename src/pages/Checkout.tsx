import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { ShieldCheck, Truck, User, MapPin, CreditCard, Wallet, AlertCircle, Loader2, Mail, AlertTriangle, Landmark, Copy, Upload, Image as ImageIcon, X } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { useCart } from "@/contexts/CartContext";
import { formatTND } from "@/lib/format";
import { placeOrder } from "@/lib/orders";
import { api } from "@/lib/api";
import { saveMyOrder } from "@/lib/my-orders";
import { useCategories } from "@/hooks/use-categories";

const baseSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(8).max(20),
});
const physicalSchema = baseSchema.extend({
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(60),
  governorate: z.string().trim().min(2).max(60),
  postal: z.string().trim().min(4).max(10),
  notes: z.string().max(500).optional(),
});

const Checkout = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const { detailedItems, subtotal, clear } = useCart();
  const categories = useCategories();
  const digitalIds = new Set(categories.filter((c) => c.isDigital).map((c) => c.id));
  const hasDigital = detailedItems.some((it) => digitalIds.has(it.product.category));
  const hasPhysical = detailedItems.some((it) => !digitalIds.has(it.product.category));
  const mixed = hasDigital && hasPhysical;
  const allDigital = hasDigital && !hasPhysical;
  const navigate = useNavigate();
  const [payment, setPayment] = useState<"cod" | "online">("cod");
  const RIB = "24 031 228 1012 511101 73";
  const RIB_HOLDER = "HamaElectroSat";
  const RIB_BANK = "Flouci — Banque Virtuelle";
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [proofUploading, setProofUploading] = useState(false);
  const proofInput = useRef<HTMLInputElement>(null);
  const shipping = allDigital || subtotal >= 200 ? 0 : 7;
  const total = subtotal + shipping;

  if (detailedItems.length === 0) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <p className="text-xl font-bold mb-4">{t("cart.empty")}</p>
          <button onClick={() => navigate("/shop")} className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold">
            {t("cart.continueShopping")}
          </button>
        </div>
      </Layout>
    );
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries());
    const parsed = (allDigital ? baseSchema : physicalSchema).safeParse(data);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      Object.entries(parsed.error.flatten().fieldErrors).forEach(([k, v]) => { if (v?.[0]) errs[k] = v[0]; });
      errs._form = t("checkout.formError");
      setErrors(errs);
      return;
    }
    setErrors({});
    if (payment === "online" && !proofUrl) {
      setErrors({ _form: "Veuillez téléverser une capture d'écran de votre virement avant de valider." });
      return;
    }
    setSubmitting(true);
    try {
      const d = parsed.data as z.infer<typeof physicalSchema>;
      const order = await placeOrder({
        customer: { fullName: parsed.data.fullName, email: parsed.data.email, phone: parsed.data.phone },
        shipping: allDigital
          ? { address: "—", city: "—", governorate: "—", postal: "—", notes: "Livraison numérique (email)" }
          : { address: d.address, city: d.city, governorate: d.governorate, postal: d.postal, notes: d.notes },
        payment,
        items: detailedItems.map((it) => ({
          productId: it.productId,
          productName: it.product.name.fr,
          productImage: it.product.image,
          unitPrice: it.product.price,
          quantity: it.quantity,
        })),
        shippingCost: shipping,
        paymentProof: payment === "online" ? proofUrl : null,
      });

      // Cash on delivery: order placed, go straight to confirmation.
      saveMyOrder(order);
      clear();
      navigate(`/order-confirmation/${order.orderNumber || order.id}`, {
        state: { payment, total: order.total, rib: RIB, ribHolder: RIB_HOLDER, ribBank: RIB_BANK, paymentProof: order.paymentProof },
      });
    } catch (err) {
      setErrors({ _form: (err as Error).message || t("checkout.formError") });
      setSubmitting(false);
    }
  };

  const onProofPick = async (file?: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setErrors((p) => ({ ...p, _form: "Image > 5 Mo" })); return; }
    setProofUploading(true);
    try {
      const dataUrl: string = await new Promise((res, rej) => {
        const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(file);
      });
      const r = await api.uploadPaymentProof(dataUrl);
      const url = r.files?.[0]?.url || r.url;
      if (!url) throw new Error("Upload échoué");
      setProofUrl(url);
      setErrors((p) => { const { _form, ...rest } = p; return rest; });
    } catch (e) {
      setErrors((p) => ({ ...p, _form: (e as Error).message || "Upload échoué" }));
    } finally { setProofUploading(false); }
  };

  const inputClass = (name: string) =>
    `w-full h-12 rounded-xl border bg-card px-4 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 transition-smooth ${
      errors[name] ? "border-destructive focus:border-destructive" : "border-border focus:border-accent"
    }`;

  const Field = ({
    name, label, type = "text", required = true, placeholder, autoComplete, inputMode,
  }: {
    name: string; label: string; type?: string; required?: boolean; placeholder?: string;
    autoComplete?: string; inputMode?: "text" | "email" | "tel" | "numeric";
  }) => (
    <label className="block">
      <span className="block text-sm font-medium mb-1.5 text-foreground/80">
        {label}{required && <span className="text-destructive ms-0.5">*</span>}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        className={inputClass(name)}
      />
      {errors[name] && (
        <span className="mt-1.5 inline-flex items-center gap-1 text-xs text-destructive">
          <AlertCircle className="h-3 w-3" /> {errors[name]}
        </span>
      )}
    </label>
  );

  const Section = ({ icon: Icon, title, children }: { icon: typeof User; title: string; children: React.ReactNode }) => (
    <div className="bg-card border border-border rounded-2xl p-5 md:p-6 shadow-card">
      <div className="flex items-center gap-3 mb-5">
        <div className="h-10 w-10 rounded-full bg-accent/10 text-accent flex items-center justify-center">
          <Icon className="h-5 w-5" />
        </div>
        <h2 className="font-bold text-base md:text-lg">{title}</h2>
      </div>
      {children}
    </div>
  );

  return (
    <Layout>
      <SEO title={`${t("checkout.title")} — HamaElectroSat`} description={t("checkout.title")} />

      {/* Hero band */}
      <div className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-8 md:py-10">
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">{t("checkout.title")}</h1>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs md:text-sm text-primary-foreground/75">
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-accent" /> {t("checkout.step1")}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-accent" /> {t("checkout.step2")}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-accent" /> {t("checkout.step3")}</span>
            <span className="inline-flex items-center gap-1.5 ms-auto"><Truck className="h-4 w-4" /> {t("checkout.estimatedDelivery")}</span>
          </div>
        </div>
      </div>

      <section className="container mx-auto px-4 py-8 md:py-12 pb-32 lg:pb-12">
        <form onSubmit={onSubmit} className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-5">
            {mixed && (
              <div className="bg-accent/10 border border-accent/30 rounded-2xl p-4 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-accent" />
                <div className="text-sm">
                  <p className="font-bold mb-0.5">Commande mixte</p>
                  <p className="text-muted-foreground">
                    Votre panier contient des produits physiques et numériques. Nous avons besoin de votre <b>adresse</b> (pour les produits physiques) et de votre <b>email</b> (pour les clés / abonnements numériques).
                  </p>
                </div>
              </div>
            )}
            <Section icon={User} title={t("checkout.contact")}>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field name="fullName" label={t("checkout.fullName")} placeholder={t("checkout.fullNamePh")} autoComplete="name" />
                <Field name="phone" label={t("checkout.phone")} type="tel" inputMode="tel" placeholder={t("checkout.phonePh")} autoComplete="tel" />
                <div className="sm:col-span-2">
                  <Field name="email" label={t("checkout.email")} type="email" inputMode="email" placeholder={t("checkout.emailPh")} autoComplete="email" />
                </div>
              </div>
              {allDigital && (
                <p className="mt-3 text-xs text-muted-foreground inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-accent" />
                  Vos produits seront envoyés à cet email après confirmation.
                </p>
              )}
            </Section>

            {allDigital ? (
              <div className="bg-accent/5 border border-accent/30 rounded-2xl p-5 md:p-6 flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold text-base md:text-lg mb-1">Livraison numérique</h2>
                  <p className="text-sm text-muted-foreground">
                    Pas d'adresse requise — vos clés / abonnements seront envoyés directement à votre email sous 24h.
                  </p>
                </div>
              </div>
            ) : (
            <Section icon={MapPin} title={t("checkout.shipping")}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Field name="address" label={t("checkout.address")} placeholder={t("checkout.addressPh")} autoComplete="street-address" />
                </div>
                <Field name="city" label={t("checkout.city")} placeholder={t("checkout.cityPh")} autoComplete="address-level2" />
                <Field name="governorate" label={t("checkout.governorate")} placeholder={t("checkout.governoratePh")} autoComplete="address-level1" />
                <Field name="postal" label={t("checkout.postal")} inputMode="numeric" placeholder={t("checkout.postalPh")} autoComplete="postal-code" />
                <label className="block sm:col-span-2">
                  <span className="block text-sm font-medium mb-1.5 text-foreground/80">{t("checkout.notes")}</span>
                  <textarea
                    name="notes"
                    rows={3}
                    placeholder={t("checkout.notesPh")}
                    className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent resize-none"
                  />
                </label>
              </div>
            </Section>
            )}

            <Section icon={CreditCard} title={t("checkout.payment")}>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setPayment("cod")}
                  className={`w-full text-start p-4 rounded-xl border-2 transition-smooth ${
                    payment === "cod" ? "border-accent bg-accent/5 shadow-glow" : "border-border bg-card hover:border-accent/40"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${payment === "cod" ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
                      <Wallet className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-sm">{t("checkout.cod")}</div>
                      <div className="text-xs text-muted-foreground mt-1 leading-relaxed">{t("checkout.codDesc")}</div>
                    </div>
                    {payment === "cod" && (
                      <span className="h-5 w-5 rounded-full bg-accent text-accent-foreground text-[11px] font-bold flex items-center justify-center shrink-0">✓</span>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPayment("online")}
                  className={`w-full text-start p-4 rounded-xl border-2 transition-smooth ${
                    payment === "online" ? "border-accent bg-accent/5 shadow-glow" : "border-border bg-card hover:border-accent/40"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${payment === "online" ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
                      <Landmark className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-sm">Virement bancaire (Flouci)</div>
                      <div className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        Effectuez un virement vers notre RIB Flouci. Votre commande sera expédiée dès réception du paiement.
                      </div>
                    </div>
                    {payment === "online" && (
                      <span className="h-5 w-5 rounded-full bg-accent text-accent-foreground text-[11px] font-bold flex items-center justify-center shrink-0">✓</span>
                    )}
                  </div>
                </button>

                {payment === "online" && (
                  <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-accent">
                      <Landmark className="h-4 w-4" /> Coordonnées bancaires
                    </div>
                    <div className="rounded-lg bg-primary text-primary-foreground p-3 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] uppercase tracking-wide opacity-80">Montant à virer</div>
                        <div className="text-xl font-extrabold tabular-nums">{formatTND(total, lang)}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(total.toFixed(3))}
                        className="h-8 px-2.5 rounded-md bg-primary-foreground/15 text-primary-foreground text-xs font-semibold inline-flex items-center gap-1 hover:bg-primary-foreground/25"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copier
                      </button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      <div>
                        <div className="text-[11px] uppercase text-muted-foreground tracking-wide">Banque</div>
                        <div className="font-semibold">{RIB_BANK}</div>
                      </div>
                      <div>
                        <div className="text-[11px] uppercase text-muted-foreground tracking-wide">Bénéficiaire</div>
                        <div className="font-semibold">{RIB_HOLDER}</div>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase text-muted-foreground tracking-wide mb-1">RIB</div>
                      <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2.5">
                        <code className="flex-1 font-mono font-bold tracking-wider text-sm" dir="ltr">{RIB}</code>
                        <button
                          type="button"
                          onClick={() => navigator.clipboard?.writeText(RIB.replace(/\s/g, ""))}
                          className="h-8 px-2.5 rounded-md bg-accent text-accent-foreground text-xs font-semibold inline-flex items-center gap-1 hover:opacity-90"
                        >
                          <Copy className="h-3.5 w-3.5" /> Copier
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Indiquez votre <b>nom</b> en référence du virement, puis téléversez la capture d'écran ci-dessous pour confirmer.
                    </p>

                    <div>
                      <div className="text-[11px] uppercase text-muted-foreground tracking-wide mb-1.5">Preuve de virement <span className="text-destructive">*</span></div>
                      <input
                        ref={proofInput}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => onProofPick(e.target.files?.[0])}
                      />
                      {proofUrl ? (
                        <div className="relative inline-block">
                          <img src={proofUrl} alt="Preuve de virement" className="h-32 w-auto rounded-lg border border-border object-cover" />
                          <button
                            type="button"
                            onClick={() => setProofUrl(null)}
                            className="absolute -top-2 -end-2 h-6 w-6 rounded-full bg-destructive text-destructive-foreground inline-flex items-center justify-center shadow"
                            aria-label="Retirer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => proofInput.current?.click()}
                          disabled={proofUploading}
                          className="w-full rounded-lg border-2 border-dashed border-accent/40 bg-card hover:border-accent transition-smooth p-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-accent disabled:opacity-60"
                        >
                          {proofUploading ? <><Loader2 className="h-4 w-4 animate-spin" /> Téléversement…</> : <><Upload className="h-4 w-4" /> Téléverser la capture</>}
                        </button>
                      )}
                      <p className="mt-1.5 text-[11px] text-muted-foreground inline-flex items-center gap-1"><ImageIcon className="h-3 w-3" /> JPG, PNG ou WEBP — 5 Mo max.</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-success" />
                  {t("checkout.securePayment")}
                </div>
              </div>
            </Section>

            {errors._form && (
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm inline-flex items-center gap-2">
                <AlertCircle className="h-4 w-4" /> {errors._form}
              </div>
            )}
          </div>

          <aside className="bg-card border border-border rounded-2xl p-5 md:p-6 h-fit lg:sticky lg:top-24 shadow-card">
            <h2 className="font-bold text-lg mb-4">{t("checkout.review")}</h2>
            <ul className="space-y-3 mb-4 max-h-72 overflow-y-auto pr-1">
              {detailedItems.map((it) => (
                <li key={it.productId} className="flex gap-3 text-sm">
                  <div className="relative shrink-0">
                    <img src={it.product.image} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 rounded-lg object-cover bg-[hsl(220_25%_97%)]" />
                    <span className="absolute -top-1.5 -end-1.5 h-5 min-w-5 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                      {it.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium line-clamp-2 text-xs leading-snug">{it.product.name[lang]}</div>
                  </div>
                  <div className="font-semibold whitespace-nowrap text-xs self-start">{formatTND(it.product.price * it.quantity, lang)}</div>
                </li>
              ))}
            </ul>
            <div className="border-t border-border pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">{t("cart.subtotal")}</span><span className="font-semibold">{formatTND(subtotal, lang)}</span></div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("cart.shipping")}</span>
                <span className="font-semibold">{allDigital ? <span className="text-accent">—</span> : shipping === 0 ? <span className="text-success">{t("cart.free")}</span> : formatTND(shipping, lang)}</span>
              </div>
              <div className="flex justify-between text-base font-bold border-t border-border pt-3 mt-3">
                <span>{t("cart.total")}</span>
                <span className="text-primary text-xl">{formatTND(total, lang)}</span>
              </div>
            </div>
            <button
              disabled={submitting}
              className="hidden lg:flex mt-5 w-full py-3.5 rounded-full bg-primary text-primary-foreground font-bold items-center justify-center gap-2 hover:bg-accent transition-smooth disabled:opacity-60"
            >
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> {t("checkout.submitting")}</> : <>{t("checkout.placeOrder")} →</>}
            </button>
            <div className="mt-4 pt-4 border-t border-border space-y-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-success" /> {t("cart.secureCheckout")}</div>
              <div className="flex items-center gap-2"><Truck className="h-4 w-4 text-accent" /> {t("checkout.estimatedDelivery")}</div>
            </div>
          </aside>

          {/* Mobile sticky submit */}
          <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur-md">
            <div className="container mx-auto px-4 py-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-[11px] text-muted-foreground uppercase tracking-wide">{t("cart.total")}</div>
                <div className="text-lg font-extrabold text-primary leading-none">{formatTND(total, lang)}</div>
              </div>
              <button
                disabled={submitting}
                className="h-12 px-5 rounded-full bg-primary text-primary-foreground font-bold inline-flex items-center justify-center gap-2 hover:bg-accent transition-smooth disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{t("checkout.placeOrder")} →</>}
              </button>
            </div>
          </div>
        </form>
      </section>
    </Layout>
  );
};

export default Checkout;
