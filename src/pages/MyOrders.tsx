import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ClipboardList, Package, Trash2, Image as ImageIcon, Landmark, Wallet, Copy, ChevronRight, ShoppingBag, AlertTriangle, Upload, Download, Loader2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { formatTND } from "@/lib/format";
import { listMyOrders, removeMyOrder, clearMyOrders, updateMyOrderProof, type StoredOrder } from "@/lib/my-orders";
import { api } from "@/lib/api";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-700 border-amber-500/30",
  confirmed: "bg-blue-500/15 text-blue-700 border-blue-500/30",
  shipped: "bg-indigo-500/15 text-indigo-700 border-indigo-500/30",
  delivered: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30",
  cancelled: "bg-rose-500/15 text-rose-700 border-rose-500/30",
};

const MyOrders = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language as "fr" | "ar" | "en";
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => { setOrders(listMyOrders()); }, []);

  const onRemove = (id: string) => {
    removeMyOrder(id);
    setOrders(listMyOrders());
  };
  const onClearAll = () => {
    if (!confirm("Effacer l'historique de toutes vos commandes locales ?")) return;
    clearMyOrders();
    setOrders([]);
  };

  const onProofPick = async (orderId: string, file?: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError("Image > 5 Mo"); return; }
    setError(null);
    setUploadingId(orderId);
    try {
      const dataUrl: string = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result as string);
        r.onerror = rej;
        r.readAsDataURL(file);
      });
      const r = await api.uploadPaymentProof(dataUrl);
      const url = r.files?.[0]?.url || r.url;
      if (!url) throw new Error("Upload échoué");
      updateMyOrderProof(orderId, url);
      setOrders(listMyOrders());
    } catch (e) {
      setError((e as Error).message || "Upload échoué");
    } finally {
      setUploadingId(null);
    }
  };

  const downloadProof = async (url: string, orderRef: string) => {
    try {
      const res = await fetch(url, { mode: "cors" });
      const blob = await res.blob();
      const ext = (blob.type.split("/")[1] || "jpg").split("+")[0];
      const a = document.createElement("a");
      const obj = URL.createObjectURL(blob);
      a.href = obj;
      a.download = `preuve-virement-${orderRef}.${ext}`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(obj), 1000);
    } catch {
      // Fallback: open in new tab so user can long-press / right-click save
      window.open(url, "_blank", "noreferrer");
    }
  };

  return (
    <Layout>
      <SEO title="Mes commandes — HamaElectroSat" description="Historique de vos commandes et preuves de virement" />

      <div className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-8 md:py-10">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
              <ClipboardList className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold">Mes commandes</h1>
              <p className="text-xs md:text-sm text-primary-foreground/75">Historique enregistré sur cet appareil</p>
            </div>
          </div>
        </div>
      </div>

      <section className="container mx-auto px-4 py-8 md:py-12">
        {orders.length === 0 ? (
          <div className="max-w-md mx-auto text-center bg-card border border-border rounded-2xl p-10 shadow-card">
            <div className="h-16 w-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
              <ShoppingBag className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="font-bold text-lg mb-1">Aucune commande</h2>
            <p className="text-sm text-muted-foreground mb-5">Vos commandes apparaîtront ici après votre premier achat.</p>
            <Link to="/shop" className="inline-block px-6 py-3 rounded-full bg-gradient-cta text-white font-semibold">
              Voir la boutique
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-5">
              <p className="text-sm text-muted-foreground">{orders.length} commande{orders.length > 1 ? "s" : ""}</p>
              <button onClick={onClearAll} className="text-xs font-semibold text-destructive hover:underline inline-flex items-center gap-1">
                <Trash2 className="h-3.5 w-3.5" /> Tout effacer
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm inline-flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" /> {error}
              </div>
            )}

            <ul className="space-y-4">
              {orders.map((o) => {
                const date = new Date(o.createdAt || o.savedAt);
                const isOnline = o.payment === "online";
                return (
                  <li key={o.id} className="bg-card border border-border rounded-2xl p-5 shadow-card">
                    <div className="flex flex-wrap items-start gap-3 justify-between">
                      <div>
                        <div className="text-[11px] uppercase tracking-wide text-muted-foreground">N° commande</div>
                        <div className="text-lg font-extrabold text-gradient-brand">{o.orderNumber || o.id}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{date.toLocaleString(lang)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${STATUS_STYLES[o.status] || "bg-muted text-muted-foreground border-border"}`}>
                          {o.status}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                          {isOnline ? <Landmark className="h-3 w-3" /> : <Wallet className="h-3 w-3" />}
                          {isOnline ? "Virement" : "À la livraison"}
                        </span>
                      </div>
                    </div>

                    <ul className="mt-4 grid sm:grid-cols-2 gap-2">
                      {o.items.map((it, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm bg-muted/30 rounded-lg p-2">
                          {it.productImage && (
                            <img src={it.productImage} alt="" className="h-10 w-10 rounded object-cover bg-card shrink-0" loading="lazy" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-xs line-clamp-1">{it.name}</div>
                            <div className="text-[11px] text-muted-foreground">x{it.quantity} · {formatTND(it.price, lang)}</div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
                      <div className="text-xs text-muted-foreground">
                        {o.shippingCost > 0 ? `Sous-total ${formatTND(o.subtotal, lang)} + livraison ${formatTND(o.shippingCost, lang)}` : `Sous-total ${formatTND(o.subtotal, lang)}`}
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] uppercase text-muted-foreground tracking-wide">Total</div>
                        <div className="text-xl font-extrabold text-primary tabular-nums">{formatTND(o.total, lang)}</div>
                      </div>
                    </div>

                    {isOnline && (
                      <div className="mt-4 rounded-xl border border-accent/30 bg-accent/5 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-[11px] font-bold uppercase tracking-wide text-accent inline-flex items-center gap-1">
                            <Landmark className="h-3.5 w-3.5" /> Virement Flouci
                          </div>
                          <button
                            type="button"
                            onClick={() => navigator.clipboard?.writeText(o.total.toFixed(3))}
                            className="h-7 px-2 rounded-md bg-card border border-border text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-muted"
                          >
                            <Copy className="h-3 w-3" /> {formatTND(o.total, lang)}
                          </button>
                        </div>
                        {o.paymentProof ? (
                          <div>
                            <div className="text-[11px] text-muted-foreground mb-1.5 inline-flex items-center gap-1">
                              <ImageIcon className="h-3 w-3" /> Preuve de virement
                            </div>
                            <div className="flex flex-wrap items-end gap-2">
                              <a href={o.paymentProof} target="_blank" rel="noreferrer" className="inline-block">
                                <img src={o.paymentProof} alt="Preuve de virement" className="h-32 w-auto rounded-lg border border-border object-cover hover:opacity-90 transition" />
                              </a>
                              <div className="flex flex-col gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => downloadProof(o.paymentProof!, o.orderNumber || o.id)}
                                  className="h-8 px-3 rounded-md bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90"
                                >
                                  <Download className="h-3.5 w-3.5" /> Télécharger
                                </button>
                                <button
                                  type="button"
                                  onClick={() => fileInputs.current[o.id]?.click()}
                                  disabled={uploadingId === o.id}
                                  className="h-8 px-3 rounded-md bg-card border border-border text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-muted disabled:opacity-60"
                                >
                                  {uploadingId === o.id
                                    ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Envoi…</>
                                    : <><Upload className="h-3.5 w-3.5" /> Remplacer</>}
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
                            <div className="flex items-start gap-2">
                              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                              <div className="flex-1 text-xs">
                                <p className="font-bold text-amber-800">Preuve de virement manquante</p>
                                <p className="text-amber-700/90 mt-0.5">
                                  Votre commande ne sera traitée qu'après réception du virement et de sa preuve. Veuillez téléverser la capture d'écran de votre virement Flouci ci-dessous.
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => fileInputs.current[o.id]?.click()}
                              disabled={uploadingId === o.id}
                              className="mt-3 w-full rounded-lg border-2 border-dashed border-amber-500/50 bg-card hover:border-amber-600 transition-smooth p-3 inline-flex items-center justify-center gap-2 text-xs font-semibold text-amber-800 disabled:opacity-60"
                            >
                              {uploadingId === o.id
                                ? <><Loader2 className="h-4 w-4 animate-spin" /> Envoi en cours…</>
                                : <><Upload className="h-4 w-4" /> Téléverser la preuve maintenant</>}
                            </button>
                          </div>
                        )}
                        <input
                          ref={(el) => { fileInputs.current[o.id] = el; }}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => onProofPick(o.id, e.target.files?.[0])}
                        />
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <Link
                        to={`/order-confirmation/${o.orderNumber || o.id}`}
                        state={{ payment: o.payment, total: o.total, paymentProof: o.paymentProof }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        <Package className="h-3.5 w-3.5" /> Détails de la commande <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                      <button onClick={() => onRemove(o.id)} className="text-[11px] text-muted-foreground hover:text-destructive inline-flex items-center gap-1">
                        <Trash2 className="h-3 w-3" /> Retirer
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </Layout>
  );
};

export default MyOrders;