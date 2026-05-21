import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Facebook, Loader2, CheckCircle2, AlertTriangle, ExternalLink,
  RefreshCw, Upload, Eye, EyeOff, BookOpen, ShoppingBag, Megaphone, Link2,
} from "lucide-react";
import { api } from "@/lib/api";
import { useCatalog } from "@/hooks/use-catalog";
import { formatTND } from "@/lib/format";

const GRAPH = "https://graph.facebook.com/v21.0";
const SETTINGS_KEY = "meta_integration";

type MetaConfig = {
  appId: string;
  accessToken: string;       // long-lived user or system-user token
  catalogId: string;         // commerce catalog id
  adAccountId: string;       // act_XXXXXXXXXX
  pageId: string;
  pixelId: string;
  currency: string;          // e.g. TND
  websiteBase: string;       // e.g. https://hamaelectrosat.tn
};

const EMPTY: MetaConfig = {
  appId: "", accessToken: "", catalogId: "", adAccountId: "",
  pageId: "", pixelId: "", currency: "TND",
  websiteBase: typeof window !== "undefined" ? window.location.origin : "",
};

type Account = { id: string; name?: string; account_status?: number; currency?: string };
type Campaign = { id: string; name: string; status: string; objective?: string; daily_budget?: string };

export const AdminMeta = () => {
  const products = useCatalog();
  const [cfg, setCfg] = useState<MetaConfig>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [me, setMe] = useState<{ id: string; name: string } | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{ ok: number; fail: number } | null>(null);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);

  // Load saved config
  useEffect(() => {
    (async () => {
      try {
        const r = await api.getSetting<MetaConfig>(SETTINGS_KEY);
        if (r?.setting?.value) setCfg({ ...EMPTY, ...r.setting.value });
      } catch { /* not configured yet */ }
      finally { setLoading(false); }
    })();
  }, []);

  const set = (k: keyof MetaConfig) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setCfg((c) => ({ ...c, [k]: e.target.value.trim() }));

  const onSave = async () => {
    setSaving(true);
    try {
      await api.saveSetting(SETTINGS_KEY, cfg);
      toast.success("Configuration Meta enregistrée");
    } catch (e) { toast.error((e as Error).message || "Erreur d'enregistrement"); }
    finally { setSaving(false); }
  };

  const graph = async <T,>(path: string, init?: RequestInit & { query?: Record<string, string> }): Promise<T> => {
    const url = new URL(`${GRAPH}/${path.replace(/^\//, "")}`);
    url.searchParams.set("access_token", cfg.accessToken);
    Object.entries(init?.query || {}).forEach(([k, v]) => url.searchParams.set(k, v));
    const res = await fetch(url.toString(), {
      method: init?.method || "GET",
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      body: init?.body,
    });
    const data = await res.json();
    if (!res.ok || data?.error) {
      throw new Error(data?.error?.message || `HTTP ${res.status}`);
    }
    return data as T;
  };

  const onTest = async () => {
    if (!cfg.accessToken) { toast.error("Renseignez le jeton d'accès"); return; }
    setTesting(true); setMe(null); setAccounts([]);
    try {
      const meRes = await graph<{ id: string; name: string }>("me", { query: { fields: "id,name" } });
      setMe(meRes);
      try {
        const acc = await graph<{ data: Account[] }>("me/adaccounts", { query: { fields: "id,name,account_status,currency", limit: "25" } });
        setAccounts(acc.data || []);
      } catch { /* may lack scope */ }
      toast.success(`Connecté à Meta : ${meRes.name}`);
    } catch (e) { toast.error((e as Error).message || "Échec de la connexion"); }
    finally { setTesting(false); }
  };

  const onLoadCampaigns = async () => {
    if (!cfg.accessToken || !cfg.adAccountId) { toast.error("Jeton + ID compte publicitaire requis"); return; }
    setLoadingCampaigns(true); setCampaigns([]);
    try {
      const acc = cfg.adAccountId.startsWith("act_") ? cfg.adAccountId : `act_${cfg.adAccountId}`;
      const r = await graph<{ data: Campaign[] }>(`${acc}/campaigns`, {
        query: { fields: "id,name,status,objective,daily_budget", limit: "50" },
      });
      setCampaigns(r.data || []);
      toast.success(`${r.data?.length || 0} campagne(s) chargée(s)`);
    } catch (e) { toast.error((e as Error).message || "Erreur de chargement des campagnes"); }
    finally { setLoadingCampaigns(false); }
  };

  const buildProductPayload = () => {
    const base = cfg.websiteBase.replace(/\/$/, "");
    return products
      .filter((p) => p.isPublished !== false)
      .map((p) => ({
        method: "UPDATE" as const,
        retailer_id: p.slug || p.id,
        data: {
          availability: p.inStock ? "in stock" : "out of stock",
          brand: "HamaElectroSat",
          category: p.category,
          condition: "new",
          description: (p.shortDesc?.fr || p.description?.fr || p.name?.fr || "").slice(0, 9999),
          image_url: p.image,
          additional_image_urls: (p.gallery || []).slice(0, 9),
          name: p.name?.fr || p.slug,
          price: `${Math.round(p.price * 100)} ${cfg.currency || "TND"}`,
          url: `${base}/produit/${p.slug}`,
        },
      }));
  };

  const onSyncProducts = async () => {
    if (!cfg.accessToken || !cfg.catalogId) { toast.error("Jeton + ID catalogue requis"); return; }
    const requests = buildProductPayload();
    if (!requests.length) { toast.error("Aucun produit publié à synchroniser"); return; }
    if (!confirm(`Envoyer ${requests.length} produit(s) au catalogue Meta ?`)) return;
    setSyncing(true); setSyncResult(null);
    let ok = 0, fail = 0;
    try {
      // Meta accepts up to 5000 requests per batch — chunk by 1000 to stay safe.
      const chunkSize = 1000;
      for (let i = 0; i < requests.length; i += chunkSize) {
        const chunk = requests.slice(i, i + chunkSize);
        try {
          await graph(`${cfg.catalogId}/items_batch`, {
            method: "POST",
            body: JSON.stringify({ access_token: cfg.accessToken, item_type: "PRODUCT_ITEM", requests: chunk }),
          });
          ok += chunk.length;
        } catch (e) {
          fail += chunk.length;
          toast.error(`Lot ${i / chunkSize + 1} : ${(e as Error).message}`);
        }
      }
      setSyncResult({ ok, fail });
      if (fail === 0) toast.success(`${ok} produit(s) synchronisé(s) vers Meta`);
    } finally { setSyncing(false); }
  };

  const ready = useMemo(() => Boolean(cfg.appId && cfg.accessToken), [cfg]);

  if (loading) {
    return <div className="p-8 flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Chargement…</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Facebook className="h-7 w-7 text-[#1877F2]" /> Intégration Meta (Facebook & Instagram)
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Connectez votre Page, votre Catalogue Commerce et votre Compte publicitaire pour gérer produits & publicités.
          </p>
        </div>
        <div className={`px-3 py-1.5 rounded-full text-xs font-semibold ${ready ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
          {ready ? "● Configuré" : "● Non configuré"}
        </div>
      </div>

      {/* Step-by-step guide */}
      <section className="bg-background rounded-2xl border border-border p-6">
        <h2 className="font-bold flex items-center gap-2 mb-4"><BookOpen className="h-4 w-4" /> Guide pas-à-pas (5 minutes)</h2>
        <ol className="space-y-3 text-sm list-decimal pl-5 marker:text-muted-foreground marker:font-semibold">
          <li>
            <strong>Créez un compte Meta Business.</strong> Allez sur{" "}
            <a href="https://business.facebook.com/" target="_blank" rel="noreferrer" className="text-[#1877F2] underline inline-flex items-center gap-1">business.facebook.com <ExternalLink className="h-3 w-3" /></a>
            {" "}et créez un Business Manager si vous n'en avez pas.
          </li>
          <li>
            <strong>Créez une App Meta.</strong> Rendez-vous sur{" "}
            <a href="https://developers.facebook.com/apps/" target="_blank" rel="noreferrer" className="text-[#1877F2] underline inline-flex items-center gap-1">developers.facebook.com/apps <ExternalLink className="h-3 w-3" /></a>
            {" "}→ <em>Créer une App</em> → type <strong>Business</strong>. Notez l'<strong>App ID</strong>.
          </li>
          <li>
            <strong>Ajoutez les produits</strong> à votre App : <em>Marketing API</em>, <em>Commerce / Catalog</em>, <em>Facebook Login for Business</em>.
          </li>
          <li>
            <strong>Créez un Catalogue Commerce.</strong> Dans Business Manager → <em>Commerce Manager</em> →{" "}
            <a href="https://business.facebook.com/commerce/" target="_blank" rel="noreferrer" className="text-[#1877F2] underline inline-flex items-center gap-1">Créer un catalogue <ExternalLink className="h-3 w-3" /></a>
            {" "}(type <strong>E-commerce</strong>, devise <strong>TND</strong>). Copiez l'<strong>ID du catalogue</strong>.
          </li>
          <li>
            <strong>Reliez votre Page Facebook</strong> et votre compte <strong>Instagram Business</strong> au catalogue dans Commerce Manager → <em>Paramètres</em> → <em>Canaux</em>.
          </li>
          <li>
            <strong>Compte publicitaire.</strong> Dans Business Manager → <em>Comptes publicitaires</em> → créez-en un (devise <strong>TND</strong>, fuseau <strong>Africa/Tunis</strong>) et copiez l'ID (format <code className="bg-muted px-1 rounded">act_XXXXXXXXX</code>).
          </li>
          <li>
            <strong>Pixel Meta.</strong> Dans <em>Sources de données</em> → créez un Pixel et copiez son ID. (Il sera utilisé pour suivre les conversions du site.)
          </li>
          <li>
            <strong>Générez un jeton d'accès longue durée.</strong>
            <ul className="list-disc pl-5 mt-1 space-y-1 text-muted-foreground">
              <li>Méthode recommandée : créez un <strong>Utilisateur Système</strong> dans Business Manager → <em>Paramètres</em> → <em>Utilisateurs Système</em> → <em>Générer un nouveau jeton</em>.</li>
              <li>Sélectionnez votre App, choisissez « Jamais expirer », et cochez les permissions : <code className="bg-muted px-1 rounded">catalog_management</code>, <code className="bg-muted px-1 rounded">ads_management</code>, <code className="bg-muted px-1 rounded">business_management</code>, <code className="bg-muted px-1 rounded">pages_show_list</code>, <code className="bg-muted px-1 rounded">pages_read_engagement</code>.</li>
              <li>Attribuez l'Utilisateur Système au Catalogue, à la Page et au Compte publicitaire (avec accès <em>Admin</em>).</li>
              <li>Copiez le jeton — vous ne pourrez plus le revoir.</li>
            </ul>
          </li>
          <li>
            <strong>Collez les identifiants ci-dessous</strong>, cliquez sur <em>Enregistrer</em>, puis sur <em>Tester la connexion</em>.
          </li>
          <li>
            <strong>Synchronisez vos produits</strong> vers le Catalogue Meta avec le bouton dédié — ils seront ensuite utilisables dans Facebook Shop, Instagram Shopping et les publicités <em>Advantage+ Catalog</em>.
          </li>
        </ol>
        <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>Pour aller en production, votre App doit passer en mode <strong>Live</strong> et les permissions <code>catalog_management</code> / <code>ads_management</code> doivent être approuvées par Meta (App Review).</span>
        </div>
      </section>

      {/* Credentials */}
      <section className="bg-background rounded-2xl border border-border p-6 space-y-4">
        <h2 className="font-bold flex items-center gap-2"><Link2 className="h-4 w-4" /> Identifiants Meta</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="App ID" value={cfg.appId} onChange={set("appId")} placeholder="123456789012345" />
          <Field label="ID Catalogue Commerce" value={cfg.catalogId} onChange={set("catalogId")} placeholder="987654321098765" />
          <Field label="ID Compte publicitaire" value={cfg.adAccountId} onChange={set("adAccountId")} placeholder="act_1234567890" />
          <Field label="ID Page Facebook" value={cfg.pageId} onChange={set("pageId")} placeholder="111111111111111" />
          <Field label="ID Pixel" value={cfg.pixelId} onChange={set("pixelId")} placeholder="222222222222222" />
          <Field label="Devise" value={cfg.currency} onChange={set("currency")} placeholder="TND" />
          <div className="md:col-span-2">
            <Field label="URL publique du site (pour les liens produits)" value={cfg.websiteBase} onChange={set("websiteBase")} placeholder="https://hamaelectrosat.tn" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Jeton d'accès longue durée</label>
            <div className="relative mt-1.5">
              <input
                type={showToken ? "text" : "password"}
                value={cfg.accessToken}
                onChange={set("accessToken")}
                placeholder="EAA..."
                className="w-full h-10 px-3 pe-10 rounded-lg border border-border bg-background text-sm font-mono"
              />
              <button type="button" onClick={() => setShowToken((s) => !s)}
                className="absolute end-2 top-1/2 -translate-y-1/2 p-1.5 rounded hover:bg-muted text-muted-foreground">
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Stocké sur votre serveur (table <code>hamasat_settings</code>). Ne le partagez avec personne.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          <button onClick={onSave} disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background hover:bg-foreground/90 text-sm font-semibold disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Enregistrer
          </button>
          <button onClick={onTest} disabled={testing || !cfg.accessToken}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted text-sm font-semibold disabled:opacity-60">
            {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Tester la connexion
          </button>
        </div>
        {me && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm flex items-center gap-2 text-emerald-900">
            <CheckCircle2 className="h-4 w-4" /> Connecté en tant que <strong>{me.name}</strong> (ID {me.id}).
          </div>
        )}
        {accounts.length > 0 && (
          <div className="text-sm">
            <p className="font-semibold mb-2">Comptes publicitaires accessibles :</p>
            <ul className="space-y-1">
              {accounts.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-muted/50">
                  <span className="truncate"><strong>{a.name || a.id}</strong> <span className="text-muted-foreground">{a.id}</span> · {a.currency}</span>
                  <button onClick={() => setCfg((c) => ({ ...c, adAccountId: a.id }))}
                    className="text-xs px-2 py-1 rounded border border-border hover:bg-background">Utiliser</button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Catalog sync */}
      <section className="bg-background rounded-2xl border border-border p-6 space-y-4">
        <h2 className="font-bold flex items-center gap-2"><ShoppingBag className="h-4 w-4" /> Synchronisation du catalogue</h2>
        <p className="text-sm text-muted-foreground">
          Envoie tous les produits publiés ({products.filter((p) => p.isPublished !== false).length} produit(s))
          vers votre Catalogue Commerce Meta — les produits existants seront mis à jour (matching par <code>retailer_id = slug</code>).
        </p>
        <button onClick={onSyncProducts} disabled={syncing || !cfg.accessToken || !cfg.catalogId}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1877F2] text-white hover:bg-[#1666d4] text-sm font-semibold disabled:opacity-60">
          {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          Synchroniser vers Meta
        </button>
        {syncResult && (
          <div className={`p-3 rounded-lg text-sm flex items-center gap-2 ${syncResult.fail === 0 ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
            <CheckCircle2 className="h-4 w-4" />
            {syncResult.ok} succès, {syncResult.fail} échec(s).
          </div>
        )}
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer hover:text-foreground">Aperçu d'un produit envoyé</summary>
          <pre className="mt-2 p-3 rounded-lg bg-muted overflow-auto max-h-64">{JSON.stringify(buildProductPayload()[0] || {}, null, 2)}</pre>
        </details>
      </section>

      {/* Ads */}
      <section className="bg-background rounded-2xl border border-border p-6 space-y-4">
        <h2 className="font-bold flex items-center gap-2"><Megaphone className="h-4 w-4" /> Publicités</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={onLoadCampaigns} disabled={loadingCampaigns || !cfg.accessToken || !cfg.adAccountId}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted text-sm font-semibold disabled:opacity-60">
            {loadingCampaigns ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Charger mes campagnes
          </button>
          {cfg.adAccountId && (
            <a href={`https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=${cfg.adAccountId.replace(/^act_/, "")}`}
              target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted text-sm font-semibold">
              <ExternalLink className="h-4 w-4" /> Ouvrir le Gestionnaire de publicités
            </a>
          )}
          {cfg.catalogId && (
            <a href={`https://business.facebook.com/commerce/catalogs/${cfg.catalogId}/products`}
              target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted text-sm font-semibold">
              <ExternalLink className="h-4 w-4" /> Ouvrir le Commerce Manager
            </a>
          )}
        </div>
        {campaigns.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-start p-3 font-semibold">Campagne</th>
                  <th className="text-start p-3 font-semibold">Objectif</th>
                  <th className="text-start p-3 font-semibold">Statut</th>
                  <th className="text-start p-3 font-semibold">Budget/j</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0">
                    <td className="p-3 font-semibold">{c.name}</td>
                    <td className="p-3 text-muted-foreground">{c.objective || "—"}</td>
                    <td className="p-3"><span className="px-2 py-1 rounded-md bg-muted text-xs font-semibold">{c.status}</span></td>
                    <td className="p-3 tabular-nums">{c.daily_budget ? formatTND(Number(c.daily_budget) / 100) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          La création de campagnes se fait dans le Gestionnaire de publicités Meta — utilisez le catalogue synchronisé pour lancer des publicités <em>Advantage+ Shopping</em>.
        </p>
      </section>
    </div>
  );
};

const Field = ({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder?: string;
}) => (
  <div>
    <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</label>
    <input value={value} onChange={onChange} placeholder={placeholder}
      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-mono" />
  </div>
);