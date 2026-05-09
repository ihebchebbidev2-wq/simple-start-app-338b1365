import { useEffect, useState, useCallback } from "react";
import { Trash2, Eye, Download, Loader2, RefreshCw } from "lucide-react";
import { loadOrders, updateOrderStatus, deleteOrder, type Order, type OrderStatus } from "@/lib/orders";
import { formatTND } from "@/lib/format";
import { toast } from "sonner";

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-violet-100 text-violet-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-800",
};

export const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const list = await loadOrders();
    setOrders(list); setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const filtered = orders.filter((o) => {
    const ms = !search || (o.orderNumber || o.id).toLowerCase().includes(search.toLowerCase()) ||
      o.customer.fullName.toLowerCase().includes(search.toLowerCase()) || o.customer.phone.includes(search);
    const mt = statusFilter === "all" || o.status === statusFilter;
    const t = new Date(o.createdAt).getTime();
    const mdf = !dateFrom || t >= new Date(dateFrom + "T00:00:00").getTime();
    const mdt = !dateTo || t <= new Date(dateTo + "T23:59:59").getTime();
    return ms && mt && mdf && mdt;
  });

  const onDelete = async (id: string) => {
    if (!confirm("Supprimer cette commande ?")) return;
    try { await deleteOrder(id); await refresh(); toast.success("Commande supprimée"); }
    catch (e) { toast.error((e as Error).message); }
  };

  const onStatus = async (id: string, s: OrderStatus) => {
    try { await updateOrderStatus(id, s); await refresh(); toast.success("Statut mis à jour"); }
    catch (e) { toast.error((e as Error).message); }
  };

  const exportCsv = () => {
    if (filtered.length === 0) return toast.error("Aucune commande à exporter");
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers = [
      "Order Number", "Order ID", "Created At", "Updated At (export)",
      "Customer Name", "Phone", "Email",
      "Shipping Address", "City", "Governorate", "Postal",
      "Payment", "Status",
      "Items Count", "Items Detail",
      "Subtotal TND", "Shipping TND", "Total TND",
    ];
    const exportedAt = new Date().toISOString();
    const rows = filtered.map((o) => {
      const itemsDetail = o.items.map((it) => `${it.quantity}x ${it.name} @ ${it.price.toFixed(3)} TND`).join(" | ");
      const itemsCount = o.items.reduce((s, it) => s + it.quantity, 0);
      return [
        o.orderNumber || "", o.id,
        new Date(o.createdAt).toISOString(), exportedAt,
        o.customer.fullName, o.customer.phone, o.customer.email,
        o.shipping.address, o.shipping.city, o.shipping.governorate, o.shipping.postal,
        o.payment, o.status, itemsCount, itemsDetail,
        o.subtotal.toFixed(3), o.shippingCost.toFixed(3), o.total.toFixed(3),
      ].map(esc).join(",");
    });
    const csv = "\uFEFF" + headers.join(",") + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    a.href = url; a.download = `hamaelectrosat-orders-${stamp}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`${filtered.length} commande(s) exportée(s)`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Commandes</h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} commande(s)</p>
        </div>
        <div className="flex gap-2">
          <button onClick={refresh} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Actualiser
          </button>
          <button onClick={exportCsv} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium">
            <Download className="h-4 w-4" /> Exporter CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher (n°, nom, téléphone)…"
          className="flex-1 min-w-[200px] h-10 px-4 rounded-lg border border-border bg-background text-sm" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as OrderStatus | "all")}
          className="h-10 px-3 rounded-lg border border-border bg-background text-sm">
          <option value="all">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="confirmed">Confirmées</option>
          <option value="shipped">Expédiées</option>
          <option value="delivered">Livrées</option>
          <option value="cancelled">Annulées</option>
        </select>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} aria-label="Du"
          className="h-10 px-3 rounded-lg border border-border bg-background text-sm" />
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} aria-label="Au"
          className="h-10 px-3 rounded-lg border border-border bg-background text-sm" />
        {(dateFrom || dateTo || search || statusFilter !== "all") && (
          <button onClick={() => { setSearch(""); setStatusFilter("all"); setDateFrom(""); setDateTo(""); }}
            className="h-10 px-3 rounded-lg border border-border bg-background text-sm hover:bg-muted">
            Réinitialiser
          </button>
        )}
      </div>

      <div className="bg-background rounded-2xl border border-border overflow-hidden">
        {loading ? (
          <p className="p-12 text-center text-muted-foreground inline-flex items-center justify-center gap-2 w-full">
            <Loader2 className="h-4 w-4 animate-spin" /> Chargement…
          </p>
        ) : filtered.length === 0 ? (
          <p className="p-12 text-center text-muted-foreground">Aucune commande.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-start p-3 font-semibold">N°</th>
                  <th className="text-start p-3 font-semibold">Client</th>
                  <th className="text-start p-3 font-semibold">Date</th>
                  <th className="text-start p-3 font-semibold">Total</th>
                  <th className="text-start p-3 font-semibold">Statut</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <tr key={o.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                    <td className="p-3 font-mono text-xs">{o.orderNumber || o.id.slice(0, 8)}</td>
                    <td className="p-3">
                      <div className="font-semibold">{o.customer.fullName}</div>
                      <div className="text-xs text-muted-foreground">{o.customer.phone}</div>
                    </td>
                    <td className="p-3 whitespace-nowrap text-muted-foreground">{new Date(o.createdAt).toLocaleDateString("fr")}</td>
                    <td className="p-3 font-bold tabular-nums">{formatTND(o.total)}</td>
                    <td className="p-3">
                      <select value={o.status} onChange={(e) => onStatus(o.id, e.target.value as OrderStatus)}
                        className={`h-8 px-2 rounded-md text-xs font-semibold border-0 ${STATUS_COLORS[o.status]}`}>
                        <option value="pending">En attente</option>
                        <option value="confirmed">Confirmée</option>
                        <option value="shipped">Expédiée</option>
                        <option value="delivered">Livrée</option>
                        <option value="cancelled">Annulée</option>
                      </select>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <button onClick={() => setSelected(o)} className="p-2 hover:bg-muted rounded-lg" title="Détails">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button onClick={() => onDelete(o.id)} className="p-2 hover:bg-destructive/10 text-destructive rounded-lg" title="Supprimer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-foreground/30 flex justify-end" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md bg-background h-full overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="font-bold text-lg">Commande</h2>
                <p className="text-xs font-mono text-muted-foreground">{selected.orderNumber || selected.id}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 hover:bg-muted rounded-lg">✕</button>
            </div>
            <div className="space-y-4 text-sm">
              <section>
                <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">Client</h3>
                <div className="font-semibold">{selected.customer.fullName}</div>
                <div>{selected.customer.email}</div>
                <div>{selected.customer.phone}</div>
              </section>
              <section>
                <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">Livraison</h3>
                <div>{selected.shipping.address}</div>
                <div>{selected.shipping.postal} {selected.shipping.city}</div>
                <div>{selected.shipping.governorate}</div>
                {selected.shipping.notes && <div className="text-muted-foreground italic mt-1">"{selected.shipping.notes}"</div>}
              </section>
              <section>
                <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">Paiement</h3>
                <div className="capitalize">{selected.payment === "cod" ? "Cash à la livraison" : "Paiement sécurisé en ligne"}</div>
                {selected.paymentProof && (
                  <div className="mt-2">
                    <div className="text-[11px] uppercase text-muted-foreground tracking-wide mb-1">Preuve de virement</div>
                    <a href={selected.paymentProof} target="_blank" rel="noreferrer" className="inline-block">
                      <img src={selected.paymentProof} alt="Preuve de virement" className="h-32 w-auto rounded-lg border border-border object-cover hover:opacity-90 transition" />
                    </a>
                  </div>
                )}
              </section>
              <section>
                <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">Articles</h3>
                <div className="space-y-2">
                  {selected.items.map((it, i) => (
                    <div key={i} className="flex justify-between p-2 rounded-lg bg-muted/50">
                      <div>
                        <div className="font-medium">{it.name}</div>
                        <div className="text-xs text-muted-foreground">x{it.quantity}</div>
                      </div>
                      <div className="font-bold tabular-nums">{formatTND(it.price * it.quantity)}</div>
                    </div>
                  ))}
                </div>
              </section>
              <section className="pt-3 border-t border-border space-y-1">
                <div className="flex justify-between"><span>Sous-total</span><span className="tabular-nums">{formatTND(selected.subtotal)}</span></div>
                <div className="flex justify-between"><span>Livraison</span><span className="tabular-nums">{formatTND(selected.shippingCost)}</span></div>
                <div className="flex justify-between text-base font-bold pt-2 border-t border-border"><span>Total</span><span className="tabular-nums">{formatTND(selected.total)}</span></div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
