import { useEffect, useState } from "react";
import { ShoppingBag, Package, TrendingUp, Clock, CheckCircle2, Truck, Loader2, AlertCircle, Mail } from "lucide-react";
import { api } from "@/lib/api";
import { formatTND } from "@/lib/format";

type Kpis = {
  totalOrders: number; pendingOrders: number; confirmedOrders: number;
  shippedOrders: number; deliveredOrders: number; revenueTnd: number;
  totalProducts: number; outOfStock: number; unreadMessages: number;
};
type Recent = { id: string; order_number: string; customer_full_name: string; total: number; status: string; created_at: string };

export const AdminDashboard = () => {
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api.dashboard().then((r) => {
      if (!alive) return;
      setKpis(r.kpis); setRecent(r.recentOrders || []); setLoading(false);
    }).catch((e) => {
      if (!alive) return;
      setError((e as Error).message); setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  if (loading) return <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Chargement…</div>;
  if (error) return (
    <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm inline-flex items-center gap-2">
      <AlertCircle className="h-4 w-4" /> Impossible de charger le tableau de bord : {error}
    </div>
  );
  if (!kpis) return null;

  const cards = [
    { label: "Commandes totales", value: kpis.totalOrders, icon: ShoppingBag, color: "bg-blue-50 text-blue-700" },
    { label: "Revenu", value: formatTND(kpis.revenueTnd), icon: TrendingUp, color: "bg-emerald-50 text-emerald-700" },
    { label: "En attente", value: kpis.pendingOrders, icon: Clock, color: "bg-amber-50 text-amber-700" },
    { label: "Expédiées", value: kpis.shippedOrders, icon: Truck, color: "bg-violet-50 text-violet-700" },
    { label: "Livrées", value: kpis.deliveredOrders, icon: CheckCircle2, color: "bg-teal-50 text-teal-700" },
    { label: "Produits", value: kpis.totalProducts, icon: Package, color: "bg-rose-50 text-rose-700" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tableau de bord</h1>
        <p className="text-sm text-muted-foreground mt-1">Vue d'ensemble de votre boutique HamaElectroSat</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-background rounded-2xl border border-border p-4">
              <div className={`inline-flex p-2 rounded-lg ${c.color} mb-3`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="text-xs text-muted-foreground">{c.label}</div>
              <div className="text-xl font-bold tabular-nums mt-1">{c.value}</div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-background rounded-2xl border border-border p-6">
          <h2 className="font-bold mb-4">Commandes récentes</h2>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune commande pour le moment.</p>
          ) : (
            <div className="space-y-3">
              {recent.slice(0, 5).map((o) => (
                <div key={o.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <div className="font-mono text-xs">{o.order_number}</div>
                    <div className="text-sm font-medium">{o.customer_full_name}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold tabular-nums">{formatTND(Number(o.total))}</div>
                    <div className="text-xs text-muted-foreground capitalize">{o.status}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-background rounded-2xl border border-border p-6 space-y-4">
          <h2 className="font-bold">Alertes</h2>
          {kpis.outOfStock > 0 && (
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4" /> {kpis.outOfStock} produit(s) en rupture de stock
            </div>
          )}
          {kpis.unreadMessages > 0 && (
            <div className="p-3 rounded-lg bg-amber-100 text-amber-900 text-sm flex items-center gap-2">
              <Mail className="h-4 w-4" /> {kpis.unreadMessages} message(s) non lus
            </div>
          )}
          {kpis.outOfStock === 0 && kpis.unreadMessages === 0 && (
            <p className="text-sm text-muted-foreground">Aucune alerte. Tout va bien ✨</p>
          )}
        </div>
      </div>
    </div>
  );
};