import { useState } from "react";
import { Plus, Pencil, Copy, Trash2, Search, Loader2 } from "lucide-react";
import { useCatalog } from "@/hooks/use-catalog";
import { useCategories } from "@/hooks/use-categories";
import { deleteProduct, duplicateProduct, newBlankProduct, upsertProduct } from "@/lib/catalog";
import type { Product, CategoryKey } from "@/data/products";
import { formatTND } from "@/lib/format";
import { toast } from "sonner";
import { ProductEditor } from "./ProductEditor";

export const AdminProducts = () => {
  const products = useCatalog();
  const categories = useCategories();
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<CategoryKey | "all">("all");
  const [editing, setEditing] = useState<Product | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = products.filter((p) => {
    const ms = !search || p.name.fr.toLowerCase().includes(search.toLowerCase()) || p.slug.includes(search.toLowerCase());
    const mc = catFilter === "all" || p.category === catFilter;
    return ms && mc;
  });

  const onDelete = async (p: Product) => {
    if (!confirm(`Supprimer "${p.name.fr}" ?`)) return;
    setBusy(p.id);
    try { await deleteProduct(p.id); toast.success("Produit supprimé"); }
    catch (e) { toast.error((e as Error).message || "Erreur de suppression"); }
    finally { setBusy(null); }
  };
  const onDuplicate = async (p: Product) => {
    setBusy(p.id);
    try {
      const c = await duplicateProduct(p.id);
      if (c) { toast.success("Produit dupliqué"); setEditing(c); }
    } catch (e) { toast.error((e as Error).message || "Erreur de duplication"); }
    finally { setBusy(null); }
  };
  const onNew = () => setEditing(newBlankProduct());

  const onSave = async (p: Product) => {
    try {
      await upsertProduct(p);
      toast.success("Produit enregistré");
      setEditing(null);
    } catch (e) { toast.error((e as Error).message || "Erreur d'enregistrement"); }
  };

  if (editing) {
    return <ProductEditor product={editing} onSave={onSave} onCancel={() => setEditing(null)} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Produits</h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} produit(s) — Prix en TND</p>
        </div>
        <button onClick={onNew} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background hover:bg-foreground/90 text-sm font-semibold">
          <Plus className="h-4 w-4" /> Nouveau produit
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par nom ou slug…"
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-border bg-background text-sm" />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value as CategoryKey | "all")}
          className="h-10 px-3 rounded-lg border border-border bg-background text-sm">
          <option value="all">Toutes catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name.fr || c.name.en || c.id}</option>
          ))}
        </select>
      </div>

      <div className="bg-background rounded-2xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-start p-3 font-semibold">Image</th>
                <th className="text-start p-3 font-semibold">Produit</th>
                <th className="text-start p-3 font-semibold">Catégorie</th>
                <th className="text-start p-3 font-semibold">Prix</th>
                <th className="text-start p-3 font-semibold">Stock</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                  <td className="p-3">
                    <div className="h-12 w-12 rounded-lg overflow-hidden bg-muted">
                      <img src={p.image || "/placeholder.svg"} alt="" className="h-full w-full object-cover" />
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold line-clamp-1">{p.name.fr}</div>
                    <div className="text-xs text-muted-foreground font-mono">{p.slug}</div>
                  </td>
                  <td className="p-3"><span className="px-2 py-1 rounded-md bg-muted text-xs font-semibold uppercase">{p.category}</span></td>
                  <td className="p-3 font-bold tabular-nums">{formatTND(p.price)}</td>
                  <td className="p-3">
                    {p.inStock ? (
                      <span className="text-emerald-700 text-xs font-semibold">● En stock</span>
                    ) : (
                      <span className="text-destructive text-xs font-semibold">● Rupture</span>
                    )}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    {busy === p.id ? (
                      <Loader2 className="h-4 w-4 animate-spin inline-block" />
                    ) : (
                      <>
                        <button onClick={() => setEditing(p)} className="p-2 hover:bg-muted rounded-lg" title="Éditer">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => onDuplicate(p)} className="p-2 hover:bg-muted rounded-lg" title="Dupliquer">
                          <Copy className="h-4 w-4" />
                        </button>
                        <button onClick={() => onDelete(p)} className="p-2 hover:bg-destructive/10 text-destructive rounded-lg" title="Supprimer">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="p-12 text-center text-muted-foreground">Aucun produit.</p>}
        </div>
      </div>
    </div>
  );
};
