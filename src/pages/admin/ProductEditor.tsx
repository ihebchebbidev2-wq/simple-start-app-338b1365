import { useState, useRef } from "react";
import { ArrowLeft, Save, Upload, X, Star, Trash2, Plus, GripVertical, Loader2 } from "lucide-react";
import type { Product, CategoryKey, Localized } from "@/data/products";
import { api } from "@/lib/api";
import { useSubcategories } from "@/hooks/use-subcategories";
import { useCategories } from "@/hooks/use-categories";
import { toast } from "sonner";

const fileToDataUrl = (f: File): Promise<string> =>
  new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(f); });

const Lang = ({ value, onChange, multiline = false, label }: {
  value: Localized; onChange: (v: Localized) => void; multiline?: boolean; label: string;
}) => {
  const [tab, setTab] = useState<"fr" | "ar" | "en">("fr");
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-sm font-medium">{label}</label>
        <div className="flex gap-1 text-xs">
          {(["fr", "ar", "en"] as const).map((l) => (
            <button key={l} type="button" onClick={() => setTab(l)}
              className={`px-2 py-0.5 rounded uppercase font-semibold ${tab === l ? "bg-foreground text-background" : "bg-muted text-muted-foreground"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>
      {multiline ? (
        <textarea value={value[tab]} onChange={(e) => onChange({ ...value, [tab]: e.target.value })} rows={4} dir={tab === "ar" ? "rtl" : "ltr"}
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm" />
      ) : (
        <input value={value[tab]} onChange={(e) => onChange({ ...value, [tab]: e.target.value })} dir={tab === "ar" ? "rtl" : "ltr"}
          className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm" />
      )}
    </div>
  );
};

export const ProductEditor = ({ product, onSave, onCancel }: {
  product: Product; onSave: (p: Product) => void; onCancel: () => void;
}) => {
  const [p, setP] = useState<Product>({
    ...product,
    gallery: product.gallery || [],
    specs: product.specs || [],
  });
  const fileInput = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((s) => ({ ...s, [k]: v }));

  const [uploading, setUploading] = useState(false);
  const onUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const urls: string[] = [];
    try {
      for (const f of Array.from(files)) {
        if (f.size > 5 * 1024 * 1024) { toast.error(`"${f.name}" dépasse 5 Mo`); continue; }
        const dataUrl = await fileToDataUrl(f);
        const r = await api.uploadImage(dataUrl);
        const url = r.files?.[0]?.url;
        if (url) urls.push(url);
      }
      if (urls.length === 0) return;
      setP((s) => {
        if (!s.image) return { ...s, image: urls[0], gallery: [...(s.gallery || []), ...urls.slice(1)] };
        return { ...s, gallery: [...(s.gallery || []), ...urls] };
      });
      toast.success(`${urls.length} image(s) uploadée(s)`);
    } catch (e) {
      toast.error("Upload échoué : " + ((e as Error).message || "erreur réseau"));
    } finally { setUploading(false); }
  };

  const removeImage = (idx: number) => {
    if (idx === -1) {
      const g = p.gallery || [];
      setP((s) => ({ ...s, image: g[0] || "", gallery: g.slice(1) }));
    } else {
      setP((s) => ({ ...s, gallery: (s.gallery || []).filter((_, i) => i !== idx) }));
    }
  };
  const setMain = (idx: number) => {
    const g = p.gallery || [];
    const newMain = g[idx];
    const newGallery = [p.image, ...g.filter((_, i) => i !== idx)].filter(Boolean) as string[];
    setP((s) => ({ ...s, image: newMain, gallery: newGallery }));
  };

  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const reorderImages = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0) return;
    const arr = [p.image, ...(p.gallery || [])].filter(Boolean) as string[];
    if (from >= arr.length || to >= arr.length) return;
    const [moved] = arr.splice(from, 1);
    arr.splice(to, 0, moved);
    setP((s) => ({ ...s, image: arr[0] || "", gallery: arr.slice(1) }));
  };

  const addSpec = () => set("specs", [...p.specs, { key: { fr: "", ar: "", en: "" }, value: { fr: "", ar: "", en: "" } }]);
  const updateSpec = (i: number, field: "key" | "value", v: Localized) =>
    set("specs", p.specs.map((s, idx) => idx === i ? { ...s, [field]: v } : s));
  const removeSpec = (i: number) => set("specs", p.specs.filter((_, idx) => idx !== i));

  const allImages = [p.image, ...(p.gallery || [])].filter(Boolean) as string[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button onClick={onCancel} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Retour
        </button>
        <button onClick={() => onSave(p)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-foreground text-background hover:bg-foreground/90 text-sm font-semibold">
          <Save className="h-4 w-4" /> Enregistrer
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">{p.name.fr || "Nouveau produit"}</h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">ID: {p.id}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left — main fields */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-background rounded-2xl border border-border p-6 space-y-4">
            <h2 className="font-bold">Informations</h2>
            <Lang label="Nom" value={p.name} onChange={(v) => set("name", v)} />
            <Lang label="Description courte" value={p.shortDesc} onChange={(v) => set("shortDesc", v)} />
            <Lang label="Description complète" value={p.description} onChange={(v) => set("description", v)} multiline />
            <div>
              <label className="text-sm font-medium mb-1.5 block">Slug (URL)</label>
              <input value={p.slug} onChange={(e) => set("slug", e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-mono" />
            </div>
          </section>

          <section className="bg-background rounded-2xl border border-border p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Images ({allImages.length})</h2>
              <button onClick={() => fileInput.current?.click()} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-medium">
                <Upload className="h-3.5 w-3.5" /> Ajouter
              </button>
              <input ref={fileInput} type="file" accept="image/*" multiple className="hidden"
                onChange={(e) => { onUpload(e.target.files); e.target.value = ""; }} />
            </div>
            {allImages.length === 0 ? (
              <button onClick={() => fileInput.current?.click()} className="w-full py-12 border-2 border-dashed border-border rounded-xl text-sm text-muted-foreground hover:bg-muted/50">
                <Upload className="h-6 w-6 mx-auto mb-2" /> Cliquez pour ajouter des images
              </button>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {allImages.map((src, i) => {
                  const isMain = i === 0;
                  const galleryIdx = i - 1;
                  const isDragging = dragIdx === i;
                  const isOver = overIdx === i && dragIdx !== null && dragIdx !== i;
                  return (
                    <div
                      key={i}
                      draggable
                      onDragStart={(e) => { setDragIdx(i); e.dataTransfer.effectAllowed = "move"; }}
                      onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; if (overIdx !== i) setOverIdx(i); }}
                      onDragLeave={() => { if (overIdx === i) setOverIdx(null); }}
                      onDrop={(e) => { e.preventDefault(); if (dragIdx !== null) reorderImages(dragIdx, i); setDragIdx(null); setOverIdx(null); }}
                      onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
                      className={`relative group aspect-square rounded-xl overflow-hidden border-2 cursor-move transition-all ${
                        isOver ? "border-foreground ring-2 ring-foreground/30 scale-105" : "border-border"
                      } ${isDragging ? "opacity-40" : ""}`}
                    >
                      <img src={src} alt="" draggable={false} className="w-full h-full object-cover pointer-events-none" />
                      <span className="absolute top-1.5 right-1.5 p-1 rounded bg-background/80 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity">
                        <GripVertical className="h-3.5 w-3.5" />
                      </span>
                      {isMain && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-foreground text-background text-[10px] font-bold uppercase">
                          Principale
                        </span>
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                        {!isMain && (
                          <button onClick={() => setMain(galleryIdx)} className="p-1.5 bg-background rounded-lg" title="Définir principale">
                            <Star className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button onClick={() => removeImage(isMain ? -1 : galleryIdx)} className="p-1.5 bg-destructive text-destructive-foreground rounded-lg" title="Supprimer">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <p className="text-xs text-muted-foreground">Astuce : glissez-déposez pour réorganiser. La première image devient automatiquement l'image principale. Max 2 Mo par image.</p>
          </section>

          <section className="bg-background rounded-2xl border border-border p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Caractéristiques techniques</h2>
              <button onClick={addSpec} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-medium">
                <Plus className="h-3.5 w-3.5" /> Ajouter
              </button>
            </div>
            {p.specs.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune caractéristique.</p>
            ) : (
              <div className="space-y-3">
                {p.specs.map((s, i) => (
                  <div key={i} className="grid sm:grid-cols-[1fr_1fr_auto] gap-2 p-3 rounded-lg bg-muted/40">
                    <Lang label="Clé" value={s.key} onChange={(v) => updateSpec(i, "key", v)} />
                    <Lang label="Valeur" value={s.value} onChange={(v) => updateSpec(i, "value", v)} />
                    <button onClick={() => removeSpec(i)} className="self-end p-2 text-destructive hover:bg-destructive/10 rounded-lg">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right — settings */}
        <div className="space-y-6">
          <section className="bg-background rounded-2xl border border-border p-6 space-y-4">
            <h2 className="font-bold">Prix & Stock</h2>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Prix (TND)</label>
              <input type="number" min={0} step={0.001} value={p.price} onChange={(e) => set("price", Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-bold tabular-nums" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Ancien prix (TND, optionnel)</label>
              <input type="number" min={0} step={0.001} value={p.oldPrice ?? ""} onChange={(e) => set("oldPrice", e.target.value ? Number(e.target.value) : undefined)}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm tabular-nums" />
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={p.inStock} onChange={(e) => set("inStock", e.target.checked)} className="h-4 w-4" />
              <span className="font-medium">En stock</span>
            </label>
          </section>

          <section className="bg-background rounded-2xl border border-border p-6 space-y-4">
            <h2 className="font-bold">Classification</h2>
            <CategorySelect value={p.category} onChange={(v) => set("category", v)} />
            <SubcategorySelect category={p.category} value={p.subcategory ?? ""} onChange={(v) => set("subcategory", v || null)} />
            <div>
              <label className="text-sm font-medium mb-1.5 block">Badge</label>
              <select value={p.badge ?? ""} onChange={(e) => set("badge", (e.target.value || undefined) as Product["badge"])}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm">
                <option value="">Aucun</option>
                <option value="new">Nouveau</option>
                <option value="bestseller">Best-seller</option>
                <option value="promo">Promo</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Note (0-5)</label>
              <input type="number" min={0} max={5} step={0.1} value={p.rating} onChange={(e) => set("rating", Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm tabular-nums" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

const SubcategorySelect = ({ category, value, onChange }: { category: CategoryKey; value: string; onChange: (v: string) => void }) => {
  const subs = useSubcategories(category);
  return (
    <div>
      <label className="text-sm font-medium mb-1.5 block">Sous-catégorie</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm">
        <option value="">— Aucune —</option>
        {subs.map((s) => (
          <option key={s.id} value={s.id}>{s.name.fr || s.name.en || s.name.ar || s.slug}</option>
        ))}
      </select>
      {subs.length === 0 && (
        <p className="text-[11px] text-muted-foreground mt-1">Ajoutez des sous-catégories depuis l'onglet Catégories.</p>
      )}
    </div>
  );
};

const CategorySelect = ({ value, onChange }: { value: CategoryKey; onChange: (v: CategoryKey) => void }) => {
  const cats = useCategories();
  return (
    <div>
      <label className="text-sm font-medium mb-1.5 block">Catégorie</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm">
        {cats.length === 0 && <option value={value}>{value}</option>}
        {cats.map((c) => (
          <option key={c.id} value={c.id}>{c.name.fr || c.name.en || c.name.ar || c.id}</option>
        ))}
      </select>
    </div>
  );
};

