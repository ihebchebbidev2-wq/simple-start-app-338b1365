import { useState, useRef, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Landmark, Copy, ImageIcon, AlertTriangle, Upload, Loader2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { formatTND } from "@/lib/format";
import { api } from "@/lib/api";
import { updateMyOrderProof } from "@/lib/my-orders";
import { toast } from "sonner";
import iconCheck from "@/assets/icon-check.png";

const OrderConfirmation = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const { id } = useParams();
  const location = useLocation();
  const state = (location.state || {}) as { payment?: "cod" | "online"; total?: number; rib?: string; ribHolder?: string; ribBank?: string; paymentProof?: string | null };
  const showRib = state.payment === "online";
  const RIB = state.rib || "24 031 228 1012 511101 73";
  const RIB_HOLDER = state.ribHolder || "HamaElectroSat";
  const RIB_BANK = state.ribBank || "Flouci — Banque Virtuelle";

  const [proof, setProof] = useState<string | null>(state.paymentProof || null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof state.total === "number") {
      const fbq = (window as any).fbq;
      if (typeof fbq === "function") {
        fbq("track", "Purchase", {
          value: state.total,
          currency: "TND",
        });
      }
    }
  }, [state.total]);

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !id) return;
    if (file.size > 5 * 1024 * 1024) {
      const msg = "Fichier trop volumineux (max 5 Mo).";
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result as string);
        r.onerror = () => reject(new Error("read error"));
        r.readAsDataURL(file);
      });
      const res = await api.uploadPaymentProof(dataUrl);
      const url = res.url || res.files?.[0]?.url;
      if (!url) throw new Error("Upload échoué");
      await api.updateOrder(id, { paymentProof: url }).catch(() => undefined);
      updateMyOrderProof(id, url);
      setProof(url);
      toast.success("Preuve de virement envoyée avec succès");
    } catch (err) {
      const msg = (err as Error).message || "Erreur lors de l'envoi";
      setUploadError(msg);
      toast.error("Échec de l'envoi de la preuve", { description: msg });
    } finally {
      setUploading(false);
    }
  };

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
              Votre commande est enregistrée. Pour la confirmer, virez le montant ci-dessous vers notre RIB en indiquant votre numéro de commande <b>{id}</b> en référence.
            </p>
            {typeof state.total === "number" && (
              <div className="rounded-lg bg-primary text-primary-foreground p-3 flex items-center justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wide opacity-80">Montant exact à virer</div>
                  <div className="text-2xl font-extrabold tabular-nums">{formatTND(state.total, lang)}</div>
                </div>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(state.total!.toFixed(3))}
                  className="h-8 px-2.5 rounded-md bg-primary-foreground/15 text-primary-foreground text-xs font-semibold inline-flex items-center gap-1 hover:bg-primary-foreground/25"
                >
                  <Copy className="h-3.5 w-3.5" /> Copier
                </button>
              </div>
            )}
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
            {proof && (
              <div>
                <div className="text-[11px] uppercase text-muted-foreground tracking-wide mb-1.5 inline-flex items-center gap-1"><ImageIcon className="h-3 w-3" /> Votre preuve de virement</div>
                <a href={proof} target="_blank" rel="noreferrer" className="inline-block">
                  <img src={proof} alt="Preuve de virement" className="h-40 w-auto rounded-lg border border-border object-cover" />
                </a>
              </div>
            )}
            {!proof && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-start">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="flex-1 text-xs">
                    <p className="font-bold text-amber-800">Preuve de virement manquante</p>
                    <p className="text-amber-700/90 mt-0.5">
                      Votre commande sera mise en attente tant que la preuve n'est pas reçue. Vous pouvez l'envoyer maintenant depuis la page <b>Mes commandes</b>.
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={onPick}
                      />
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => fileRef.current?.click()}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-amber-600 text-white text-xs font-semibold hover:opacity-90 disabled:opacity-60"
                      >
                        {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                        {uploading ? "Envoi…" : "Téléverser la preuve"}
                      </button>
                      <Link to="/my-orders" className="text-xs font-semibold text-amber-800 underline">
                        Voir mes commandes
                      </Link>
                    </div>
                    {uploadError && <p className="mt-1.5 text-amber-800 font-semibold">{uploadError}</p>}
                  </div>
                </div>
              </div>
            )}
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
