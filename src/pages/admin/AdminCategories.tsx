import { useEffect, useRef, useState } from "react";
import { Loader2, Save, Upload, RotateCcw, Image as ImageIcon, Plus, Trash2, Tag, Pencil, Check, X, ArrowUp, ArrowDown, Search } from "lucide-react";
import { toast } from "sonner";
import { api, type ApiCategory, type ApiSubcategory, type Lang } from "@/lib/api";
import { refreshSubcategories, useSubcategories } from "@/hooks/use-subcategories";
import { refreshCatalog, broadcastCatalogUpdate } from "@/lib/catalog";
import { refreshCategories } from "@/hooks/use-categories";
import iptvDefault from "@/assets/iptv-strong8k.jpg";
import androidDefault from "@/assets/box-xiaomi-s3.jpg";
import beinDefault from "@/assets/bein-12m.jpg";

const DEFAULTS: Record<string, { image: string; tagline: Lang; description: Lang }> = {
  iptv: {
    image: iptvDefault,
    tagline: { fr: "Abonnements 12 mois", ar: "اشتراكات 12 شهرًا", en: "12-month subscriptions" },
    description: { fr: "", ar: "", en: "" },
  },
  android: {
    image: androidDefault,
    tagline: { fr: "Boîtiers 4K Ultra HD", ar: "أجهزة 4K Ultra HD", en: "4K Ultra HD boxes" },
    description: { fr: "", ar: "", en: "" },
  },
  bein: {
    image: beinDefault,
    tagline: { fr: "Premium & VIP", ar: "بريميوم وVIP", en: "Premium & VIP packs" },
    description: { fr: "", ar: "", en: "" },
  },
};

const fileToDataUrl = (f: File): Promise<string> =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(f);
  });

const emptyLang: Lang = { fr: "", ar: "", en: "" };
const ensureLang = (v?: Partial<Lang> | null): Lang => ({
  fr: v?.fr ?? "", ar: v?.ar ?? "", en: v?.en ?? "",
});

const LangField = ({ label, value, onChange, multiline }: {
  label: string; value: Lang; onChange: (v: Lang) => void; multiline?: boolean;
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
        <textarea value={value[tab]} onChange={(e) => onChange({ ...value, [tab]: e.target.value })}
          rows={3} dir={tab === "ar" ? "rtl" : "ltr"}
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm" />
      ) : (
        <input value={value[tab]} onChange={(e) => onChange({ ...value, [tab]: e.target.value })}
          dir={tab === "ar" ? "rtl" : "ltr"}
          className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm" />
      )}
    </div>
  );
};

const CategoryCard = ({
  cat,
  productCount,
  onSaved,
  onDeleted,
  subQuery,
}: {
  cat: ApiCategory;
  productCount: number;
  onSaved: (c: ApiCategory) => void;
  onDeleted?: (id: string) => void;
  subQuery: string;
}) => {
  const def = DEFAULTS[cat.id];
  const [name, setName] = useState<Lang>(ensureLang(cat.name));
  const [tagline, setTagline] = useState<Lang>(ensureLang(cat.tagline?.fr || cat.tagline?.ar || cat.tagline?.en ? cat.tagline : def?.tagline));
  const [description, setDescription] = useState<Lang>(ensureLang(cat.description));
  const [image, setImage] = useState<string>(cat.image || def?.image || "");
  const [sortOrder, setSortOrder] = useState<number>(cat.sortOrder ?? 0);
  const [isDigital, setIsDigital] = useState<boolean>(!!cat.isDigital);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onUpload = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    const f = files[0];
    if (f.size > 5 * 1024 * 1024) { toast.error(`"${f.name}" dépasse 5 Mo`); return; }
    setUploading(true);
    let previewUrl: string | null = null;
    try {
      // Instant local preview while the upload + save are in flight.
      previewUrl = URL.createObjectURL(f);
      setImage(previewUrl);

      const dataUrl = await fileToDataUrl(f);
      const r = await api.uploadImage(dataUrl);
      const url = r.files?.[0]?.url;
      const path = r.files?.[0]?.storage_path ?? null;
      if (!url) throw new Error("URL manquante dans la réponse d'upload");

      // Auto-save: persist immediately on the category row.
      const saved = await api.updateCategory(cat.id, { image: url, imagePath: path });
      setImage(saved.category.image || url);
      onSaved(saved.category);
      await Promise.all([refreshCategories(true), refreshCatalog(true)]);
      broadcastCatalogUpdate();
      toast.success("Image téléversée et enregistrée");
    } catch (e) {
      toast.error("Upload échoué : " + ((e as Error).message || "erreur"));
      // Revert preview on failure so the card shows the previous image again.
      setImage(cat.image || def?.image || "");
    } finally {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setUploading(false);
    }
  };

  const resetImage = async () => {
    if (!confirm("Restaurer l'image par défaut pour cette catégorie ?")) return;
    setResetting(true);
    try {
      // Clear both image_url and image_path on the server.
      const r = await api.resetCategoryImage(cat.id);
      // Fall back to the bundled default for live preview when the row is now empty.
      const next = r.category.image || def?.image || "";
      setImage(next);
      onSaved({ ...r.category, image: next });
      await Promise.all([refreshCategories(true), refreshCatalog(true)]);
      broadcastCatalogUpdate();
      toast.success("Image par défaut restaurée");
    } catch (e) {
      toast.error((e as Error).message || "Réinitialisation échouée");
    } finally { setResetting(false); }
  };

  const save = async () => {
    setSaving(true);
    try {
      const r = await api.updateCategory(cat.id, {
        name, tagline, description, image, sortOrder, isDigital,
      });
      toast.success(`Catégorie "${name.fr || cat.id}" enregistrée`);
      onSaved(r.category);
      await Promise.all([refreshCategories(true), refreshCatalog(true)]);
      broadcastCatalogUpdate();
    } catch (e) {
      toast.error((e as Error).message || "Erreur d'enregistrement");
    } finally { setSaving(false); }
  };

  return (
    <div className="bg-background rounded-2xl border border-border overflow-hidden">
      <div className="grid md:grid-cols-[280px,1fr] gap-0">
        {/* Image side */}
        <div className="bg-muted/30 p-4 border-b md:border-b-0 md:border-r border-border flex flex-col">
          <div className="aspect-square w-full rounded-xl overflow-hidden bg-background border border-border flex items-center justify-center">
            {image ? (
              <img src={image} alt={name.fr || cat.id} className="w-full h-full object-cover" />
            ) : (
              <ImageIcon className="h-10 w-10 text-muted-foreground" />
            )}
          </div>
          <input
            ref={fileRef} type="file" accept="image/*" hidden
            onChange={(e) => { onUpload(e.target.files); e.target.value = ""; }}
          />
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg bg-foreground text-background text-xs font-semibold hover:bg-foreground/90 disabled:opacity-50">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {uploading ? "Upload…" : "Changer l'image"}
            </button>
            <button type="button" onClick={resetImage} disabled={resetting}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-border text-xs font-medium hover:bg-muted disabled:opacity-40">
              {resetting
                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                : <RotateCcw className="h-3.5 w-3.5" />}
              {resetting ? "Reset…" : "Par défaut"}
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground mt-2 text-center">Recommandé : 1000×1000 px, &lt; 2 Mo</p>
        </div>

        {/* Form side */}
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">ID</div>
              <div className="text-base font-bold font-mono">{cat.id}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded-full bg-muted font-medium">
                {productCount} produit{productCount > 1 ? "s" : ""}
              </span>
              <button
                onClick={async () => {
                  if (productCount > 0) { toast.error("Réassignez d'abord les produits liés."); return; }
                  if (!confirm(`Supprimer définitivement la catégorie "${name.fr || cat.id}" ?`)) return;
                  try {
                    await api.deleteCategory(cat.id);
                    toast.success("Catégorie supprimée");
                    onDeleted?.(cat.id);
                    await Promise.all([refreshCategories(true), refreshCatalog(true)]);
                    broadcastCatalogUpdate();
                  } catch (e) {
                    toast.error((e as Error).message || "Suppression échouée");
                  }
                }}
                className="p-1.5 rounded-md text-destructive hover:bg-destructive/10"
                title="Supprimer la catégorie"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <LangField label="Nom" value={name} onChange={setName} />
          <LangField label="Slogan / Tagline" value={tagline} onChange={setTagline} />
          <LangField label="Description" value={description} onChange={setDescription} multiline />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Ordre</label>
              <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm tabular-nums" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Type de produit</label>
              <label className="flex items-center gap-2 h-10 px-3 rounded-lg border border-border bg-background text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDigital}
                  onChange={(e) => setIsDigital(e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="font-medium">Digital (email seulement)</span>
              </label>
              <p className="text-[11px] text-muted-foreground mt-1">
                Coché = livraison numérique, pas d'adresse demandée. Décoché = livraison physique.
              </p>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button onClick={save} disabled={saving}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-foreground text-background text-sm font-semibold hover:bg-foreground/90 disabled:opacity-60">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Enregistrer
            </button>
          </div>

          <SubcategoryManager categoryId={cat.id} initialQuery={subQuery} />
        </div>
      </div>
    </div>
  );
};

const SubcategoryManager = ({ categoryId, initialQuery = "" }: { categoryId: string; initialQuery?: string }) => {
  const subs = useSubcategories(categoryId);
  const [name, setName] = useState<Lang>({ fr: "", ar: "", en: "" });
  const [tab, setTab] = useState<"fr" | "ar" | "en">("fr");
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  useEffect(() => { setQuery(initialQuery); }, [initialQuery]);
  const q = query.trim().toLowerCase();
  const filtered = q
    ? subs.filter((s) =>
        [s.name.fr, s.name.ar, s.name.en, s.slug]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q)))
    : subs;

  const add = async () => {
    if (!name.fr && !name.en && !name.ar) {
      toast.error("Saisissez un nom de sous-catégorie");
      return;
    }
    setAdding(true);
    try {
      await api.createSubcategory({ categoryId, name });
      await refreshSubcategories(true);
      broadcastCatalogUpdate();
      setName({ fr: "", ar: "", en: "" });
      toast.success("Sous-catégorie ajoutée");
    } catch (e) {
      toast.error((e as Error).message || "Échec de l'ajout");
    } finally { setAdding(false); }
  };

  const remove = async (s: ApiSubcategory) => {
    if (!confirm(`Supprimer "${s.name.fr || s.slug}" ?`)) return;
    try {
      await api.deleteSubcategory(s.id);
      await refreshSubcategories(true);
      await refreshCatalog(true);
      broadcastCatalogUpdate();
      toast.success("Supprimée");
    } catch (e) {
      toast.error((e as Error).message || "Suppression échouée");
    }
  };

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState<Lang>({ fr: "", ar: "", en: "" });
  const [editTab, setEditTab] = useState<"fr" | "ar" | "en">("fr");
  const [savingEdit, setSavingEdit] = useState(false);

  const startEdit = (s: ApiSubcategory) => {
    setEditingId(s.id);
    setEditName(ensureLang(s.name));
    setEditTab("fr");
  };
  const saveEdit = async () => {
    if (!editingId) return;
    setSavingEdit(true);
    try {
      await api.updateSubcategory(editingId, { name: editName });
      await refreshSubcategories(true);
      broadcastCatalogUpdate();
      setEditingId(null);
      toast.success("Sous-catégorie mise à jour");
    } catch (e) {
      toast.error((e as Error).message || "Échec de la mise à jour");
    } finally { setSavingEdit(false); }
  };
  const move = async (s: ApiSubcategory, dir: -1 | 1) => {
    try {
      await api.updateSubcategory(s.id, { sortOrder: (s.sortOrder ?? 0) + dir });
      await refreshSubcategories(true);
      broadcastCatalogUpdate();
    } catch (e) {
      toast.error((e as Error).message || "Échec");
    }
  };

  return (
    <div className="pt-5 mt-2 border-t border-border">
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <Tag className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-sm font-bold">
          Sous-catégories ({q ? `${filtered.length}/${subs.length}` : subs.length})
        </h3>
        <div className="ml-auto relative">
          <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher…"
            className="h-8 pl-7 pr-7 rounded-lg border border-border bg-background text-xs w-44"
          />
          {query && (
            <button onClick={() => setQuery("")}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-muted text-muted-foreground" title="Effacer">
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-2 mb-3">
          {filtered.map((s) => (
            <div key={s.id} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border">
              {editingId === s.id ? (
                <>
                  <div className="flex gap-1 text-[10px]">
                    {(["fr", "ar", "en"] as const).map((l) => (
                      <button key={l} type="button" onClick={() => setEditTab(l)}
                        className={`px-1.5 rounded uppercase font-semibold ${editTab === l ? "bg-foreground text-background" : "bg-background text-muted-foreground"}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                  <input
                    autoFocus
                    value={editName[editTab]}
                    onChange={(e) => setEditName({ ...editName, [editTab]: e.target.value })}
                    dir={editTab === "ar" ? "rtl" : "ltr"}
                    className="flex-1 h-8 px-2 rounded border border-border bg-background text-sm"
                  />
                  <button onClick={saveEdit} disabled={savingEdit} className="p-1.5 rounded bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50" title="Enregistrer">
                    {savingEdit ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  </button>
                  <button onClick={() => setEditingId(null)} className="p-1.5 rounded border border-border hover:bg-background" title="Annuler">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm font-medium truncate">
                    {s.name.fr || s.name.en || s.name.ar || s.slug}
                    <span className="ml-2 text-[11px] text-muted-foreground font-mono">{s.slug}</span>
                  </span>
                  <button onClick={() => move(s, -1)} className="p-1 rounded hover:bg-background text-muted-foreground" title="Monter">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => move(s, 1)} className="p-1 rounded hover:bg-background text-muted-foreground" title="Descendre">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => startEdit(s)} className="p-1.5 rounded hover:bg-background" title="Renommer">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => remove(s)} className="p-1.5 rounded hover:bg-destructive/10 text-destructive" title="Supprimer">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      ) : q ? (
        <p className="text-xs text-muted-foreground italic mb-3">Aucune sous-catégorie ne correspond à "{query}".</p>
      ) : null}

      <div className="flex gap-2 items-stretch">
        <div className="flex gap-1 text-[10px]">
          {(["fr", "ar", "en"] as const).map((l) => (
            <button key={l} type="button" onClick={() => setTab(l)}
              className={`px-1.5 rounded uppercase font-semibold ${tab === l ? "bg-foreground text-background" : "bg-muted text-muted-foreground"}`}>
              {l}
            </button>
          ))}
        </div>
        <input
          value={name[tab]}
          onChange={(e) => setName({ ...name, [tab]: e.target.value })}
          dir={tab === "ar" ? "rtl" : "ltr"}
          placeholder="Nom de la sous-catégorie"
          className="flex-1 h-9 px-3 rounded-lg border border-border bg-background text-sm"
        />
        <button onClick={add} disabled={adding}
          className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-foreground text-background text-xs font-semibold hover:bg-foreground/90 disabled:opacity-50">
          {adding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
          Ajouter
        </button>
      </div>
    </div>
  );
};


export const AdminCategories = () => {
  const [cats, setCats] = useState<ApiCategory[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subQuery, setSubQuery] = useState("");

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const [r, p] = await Promise.all([
        api.listCategories(),
        api.listProducts({ limit: 500 }),
      ]);
      // Apply defaults for missing values so the UI never shows blank.
      const enriched = r.categories.map((c) => {
        const def = DEFAULTS[c.id];
        return {
          ...c,
          name: ensureLang(c.name),
          tagline: c.tagline && (c.tagline.fr || c.tagline.ar || c.tagline.en)
            ? ensureLang(c.tagline) : ensureLang(def?.tagline),
          description: ensureLang(c.description),
          image: c.image || def?.image || "",
        };
      });
      setCats(enriched);
      const map: Record<string, number> = {};
      (p.products || []).forEach((pr) => { map[pr.category] = (map[pr.category] || 0) + 1; });
      setCounts(map);
    } catch (e) {
      setError((e as Error).message || "Erreur de chargement");
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const onSaved = (c: ApiCategory) => {
    setCats((prev) => prev ? prev.map((x) => x.id === c.id ? { ...x, ...c } : x) : prev);
    // Push update to public-side category cache so landing/header refresh.
    void import("@/hooks/use-categories").then((m) => m.refreshCategories(true));
  };

  const onDeleted = (id: string) => {
    setCats((prev) => prev ? prev.filter((x) => x.id !== id) : prev);
    void import("@/hooks/use-categories").then((m) => m.refreshCategories(true));
  };

  // ---- New category form ----
  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState<Lang>({ fr: "", ar: "", en: "" });
  const [newTab, setNewTab] = useState<"fr" | "ar" | "en">("fr");
  const [creating, setCreating] = useState(false);

  const slugify = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
     .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32);

  const createCategory = async () => {
    const id = (newId.trim() || slugify(newName.fr || newName.en || newName.ar)).toLowerCase();
    if (!id) { toast.error("Saisissez un identifiant ou un nom"); return; }
    if (!/^[a-z0-9-]+$/.test(id)) { toast.error("ID invalide (lettres minuscules, chiffres, tirets)"); return; }
    if (cats?.some((c) => c.id === id)) { toast.error("Cet ID existe déjà"); return; }
    if (!newName.fr && !newName.en && !newName.ar) { toast.error("Saisissez un nom"); return; }
    setCreating(true);
    try {
      const r = await api.createCategory({
        id,
        name: newName,
        sortOrder: (cats?.length ?? 0) + 1,
      });
      setCats((prev) => prev ? [...prev, { ...r.category, name: ensureLang(r.category.name) }] : [r.category]);
      setNewId(""); setNewName({ fr: "", ar: "", en: "" });
      toast.success("Catégorie créée");
      void import("@/hooks/use-categories").then((m) => m.refreshCategories(true));
    } catch (e) {
      toast.error((e as Error).message || "Création échouée");
    } finally { setCreating(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Catégories</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Créez, modifiez ou supprimez des catégories. Elles s'affichent automatiquement sur la page d'accueil, dans la boutique et l'éditeur produit.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            value={subQuery}
            onChange={(e) => setSubQuery(e.target.value)}
            placeholder="Rechercher une sous-catégorie…"
            className="w-full h-10 pl-9 pr-9 rounded-lg border border-border bg-background text-sm"
          />
          {subQuery && (
            <button onClick={() => setSubQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-muted text-muted-foreground" title="Effacer">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Create new category */}
      <div className="bg-background rounded-2xl border border-border p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          <h2 className="text-sm font-bold uppercase tracking-wider">Nouvelle catégorie</h2>
        </div>
        <div className="grid md:grid-cols-[200px_1fr_auto] gap-3 items-end">
          <div>
            <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Identifiant (slug)</label>
            <input
              value={newId}
              onChange={(e) => setNewId(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              placeholder="auto"
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-mono"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-muted-foreground">Nom</label>
              <div className="flex gap-1 text-[10px]">
                {(["fr", "ar", "en"] as const).map((l) => (
                  <button key={l} type="button" onClick={() => setNewTab(l)}
                    className={`px-1.5 rounded uppercase font-semibold ${newTab === l ? "bg-foreground text-background" : "bg-muted text-muted-foreground"}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <input
              value={newName[newTab]}
              onChange={(e) => setNewName({ ...newName, [newTab]: e.target.value })}
              dir={newTab === "ar" ? "rtl" : "ltr"}
              placeholder="Nom de la catégorie"
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
            />
          </div>
          <button
            onClick={createCategory}
            disabled={creating}
            className="h-10 px-5 rounded-lg bg-foreground text-background text-sm font-semibold hover:bg-foreground/90 disabled:opacity-50 inline-flex items-center gap-2"
          >
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Créer
          </button>
        </div>
        <p className="text-[11px] text-muted-foreground">L'identifiant doit être unique (lettres minuscules, chiffres et tirets). Si laissé vide, il sera généré depuis le nom.</p>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Chargement…
        </div>
      )}
      {error && <div className="text-sm text-destructive">{error}</div>}

      {cats && (
        <div className="space-y-5">
          {cats.map((c) => (
            <CategoryCard key={c.id} cat={c} productCount={counts[c.id] || 0} onSaved={onSaved} onDeleted={onDeleted} subQuery={subQuery} />
          ))}
        </div>
      )}
    </div>
  );
};
