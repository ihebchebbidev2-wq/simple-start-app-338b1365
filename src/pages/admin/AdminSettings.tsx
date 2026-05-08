import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Database, Loader2, ExternalLink, CheckCircle2 } from "lucide-react";
import { api, getApiBase } from "@/lib/api";
import { products as seedProducts } from "@/data/products";
import { refreshCatalog } from "@/lib/catalog";

const buildSeedPayload = () => seedProducts.map((p, i) => {
  // Resolve bundled image asset to an absolute URL on the deployed app
  const toAbs = (src: string): string => {
    if (!src) return "";
    if (src.startsWith("http://") || src.startsWith("https://")) return src;
    return new URL(src, window.location.origin).href;
  };
  return {
    slug: p.slug,
    category: p.category,
    name: p.name,
    shortDesc: p.shortDesc,
    description: p.description,
    price: p.price,
    oldPrice: p.oldPrice ?? null,
    inStock: p.inStock,
    badge: p.badge ?? null,
    rating: p.rating,
    sortOrder: i,
    isPublished: true,
    image: toAbs(p.image as unknown as string),
    gallery: (p.gallery || []).map((g) => toAbs(g as unknown as string)),
    specs: p.specs,
  };
});

export const AdminSettings = () => {
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<{ inserted: number; skipped: number; total: number } | null>(null);

  const onSeed = async () => {
    if (!confirm(`Importer ${seedProducts.length} produits par défaut dans la base ? (les slugs déjà présents sont ignorés)`)) return;
    setSeeding(true); setSeedResult(null);
    try {
      const r = await api.seedProducts(buildSeedPayload());
      setSeedResult({ inserted: r.inserted, skipped: r.skipped, total: r.total });
      toast.success(`Importé : ${r.inserted} ajoutés, ${r.skipped} déjà présents`);
      await refreshCatalog(true);
    } catch (e) {
      toast.error((e as Error).message || "Erreur d'import");
    } finally { setSeeding(false); }
  };

  const installUrl = `${getApiBase()}/install.php?confirm=Hama2026`;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Paramètres</h1>
        <p className="text-sm text-muted-foreground mt-1">Configuration du backoffice</p>
      </div>

      <section className="bg-background rounded-2xl border border-border p-6 space-y-3">
        <h2 className="font-bold flex items-center gap-2"><Database className="h-4 w-4" /> Backend API</h2>
        <p className="text-sm text-muted-foreground">URL de l'API :</p>
        <code className="block bg-muted px-3 py-2 rounded-lg text-xs font-mono break-all">{getApiBase()}</code>
        <a href={installUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-foreground hover:underline">
          <ExternalLink className="h-3.5 w-3.5" /> Lancer l'installation des tables (à faire une seule fois)
        </a>
      </section>

      <section className="bg-background rounded-2xl border border-border p-6 space-y-4">
        <h2 className="font-bold">Catalogue par défaut</h2>
        <p className="text-sm text-muted-foreground">
          Importe les <strong>{seedProducts.length} produits</strong> de base (IPTV, beIN, Box Android) dans la base de données.
          L'opération est <strong>idempotente</strong> : les produits déjà présents (même slug) sont ignorés.
          Les images sont liées en URL absolue depuis ce site.
        </p>
        <button onClick={onSeed} disabled={seeding}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background hover:bg-foreground/90 text-sm font-semibold disabled:opacity-60">
          {seeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
          {seeding ? "Import en cours…" : "Importer les produits par défaut"}
        </button>
        {seedResult && (
          <div className="p-3 rounded-lg bg-emerald-50 text-emerald-900 text-sm flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {seedResult.inserted} ajouté(s), {seedResult.skipped} déjà présent(s) sur {seedResult.total}.
          </div>
        )}
      </section>

      <section className="bg-background rounded-2xl border border-amber-300 p-6">
        <h2 className="font-bold text-amber-800 flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Notes</h2>
        <ul className="mt-3 text-sm space-y-1.5 text-muted-foreground list-disc pl-5">
          <li>Le mot de passe administrateur est défini côté serveur dans <code className="text-xs bg-muted px-1.5 py-0.5 rounded">api/config.php</code> (par défaut : <strong>Hama2026</strong>).</li>
          <li>Les images sont uploadées vers <code className="text-xs bg-muted px-1.5 py-0.5 rounded">api/uploads/</code> (max 5 Mo, JPG/PNG/WEBP/GIF).</li>
          <li>Tous les prix sont en TND avec 3 décimales (millimes).</li>
        </ul>
      </section>
    </div>
  );
};