import { Link, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Landmark, Copy } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import iconCheck from "@/assets/icon-check.png";

const OrderConfirmation = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const location = useLocation();
  const state = (location.state || {}) as { payment?: "cod" | "online"; total?: number; rib?: string; ribHolder?: string; ribBank?: string };
  const showRib = state.payment === "online";
  const RIB = state.rib || "24 031 228 1012 511101 73";
  const RIB_HOLDER = state.ribHolder || "HamaElectroSat";
  const RIB_BANK = state.ribBank || "Flouci — Banque Virtuelle";

  return (
    <Layout>
      <SEO title={`${t("checkout.success")} — HamaElectroSat`} description={t("checkout.successDesc")} />
      <section className="container mx-auto px-4 py-20 text-center max-w-xl">
        <img src={iconCheck} alt="" width={96} height={96} className="h-24 w-24 mx-auto mb-6 animate-float" />
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3">{t("checkout.success")}</h1>
        <p className="text-muted-foreground mb-6">{t("checkout.successDesc")}</p>
        <div className="inline-block bg-card border border-border rounded-2xl px-6 py-4 mb-8">
          <div className="text-xs text-muted-foreground uppercase tracking-wide">{t("checkout.orderNumber")}</div>
          <div className="text-xl font-bold text-gradient-brand">{id}</div>
        </div>
        {showRib && (
          <div className="text-start rounded-2xl border border-accent/30 bg-accent/5 p-5 md:p-6 mb-8 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-accent">
              <Landmark className="h-4 w-4" /> Effectuez votre virement Flouci
            </div>
            <p className="text-sm text-muted-foreground">
              Votre commande est enregistrée. Pour la confirmer, virez {state.total ? <b>{state.total} TND</b> : "le montant total"} vers le RIB ci-dessous en indiquant votre numéro de commande <b>{id}</b> en référence.
            </p>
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
            <p className="text-xs text-muted-foreground">
              Dès réception du virement, votre commande sera expédiée (produits physiques) ou vos clés envoyées par email (produits numériques).
            </p>
          </div>
        )}
        <div>
          <Link to="/" className="inline-block px-6 py-3 rounded-full bg-gradient-cta text-white font-semibold">{t("checkout.backHome")}</Link>
        </div>
      </section>
    </Layout>
  );
};
export default OrderConfirmation;
