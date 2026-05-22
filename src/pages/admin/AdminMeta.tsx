import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Share2, Loader2, CheckCircle2, AlertTriangle, ExternalLink,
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
    return products.map((p) => ({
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
            <Share2 className="h-7 w-7 text-[#1877F2]" /> Intégration Meta (Facebook & Instagram)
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
        <h2 className="font-bold flex items-center gap-2 mb-2"><BookOpen className="h-4 w-4" /> Guide complet pas-à-pas (15–20 min)</h2>
        <p className="text-xs text-muted-foreground mb-4">
          Suivez ce guide une seule fois pour relier HamaElectroSat à Facebook & Instagram. Conservez vos identifiants dans un endroit sûr.
        </p>

        <div className="space-y-5 text-sm">
          {/* 0 - Prérequis */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 0 — Prérequis</h3>
            <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
              <li>Une <strong>Page Facebook</strong> publiée pour votre boutique.</li>
              <li>Un compte <strong>Instagram Professionnel</strong> (Business) lié à cette Page.</li>
              <li>Une carte bancaire (pour le compte publicitaire — pas de débit tant que vous ne lancez pas de pub).</li>
              <li>Un téléphone pour la double authentification (obligatoire pour Meta Business).</li>
            </ul>
          </div>

          {/* 1 */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 1 — Créer un compte Meta Business Manager</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Ouvrez <a href="https://business.facebook.com/" target="_blank" rel="noreferrer" className="text-[#1877F2] underline">business.facebook.com</a> et cliquez <strong>« Créer un compte »</strong>.</li>
              <li>Renseignez : nom de l'entreprise (« HamaElectroSat »), votre nom, email professionnel.</li>
              <li>Validez l'email reçu.</li>
              <li>Dans <em>Paramètres de l'entreprise → Comptes → Pages</em>, cliquez <strong>« Ajouter »</strong> et reliez votre Page Facebook.</li>
              <li>Dans <em>Comptes Instagram</em>, ajoutez votre compte Instagram Business.</li>
            </ol>
          </div>

          {/* 2 */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 2 — Créer une application Meta (Meta App)</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Allez sur <a href="https://developers.facebook.com/apps/" target="_blank" rel="noreferrer" className="text-[#1877F2] underline">developers.facebook.com/apps</a> → <strong>Créer une App</strong>.</li>
              <li>Cas d'usage : choisissez <strong>« Autre »</strong> → puis type <strong>« Entreprise / Business »</strong>.</li>
              <li>Nom de l'app : <em>HamaElectroSat Integration</em> (ou autre).</li>
              <li>Email de contact + sélectionnez votre <strong>Business Manager</strong>.</li>
              <li>Dans le tableau de bord de l'App, en haut, copiez l'<strong>« ID de l'application »</strong> → ce sera votre <code className="bg-muted px-1 rounded">App ID</code>.</li>
              <li>Menu de gauche → <strong>Ajouter des produits</strong> → ajoutez : <em>Marketing API</em>, <em>Commerce Platform</em> (ou <em>Catalog</em>), <em>Facebook Login for Business</em>.</li>
            </ol>
          </div>

          {/* 3 */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 3 — Créer le Catalogue Commerce</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Ouvrez <a href="https://business.facebook.com/commerce/" target="_blank" rel="noreferrer" className="text-[#1877F2] underline">Commerce Manager</a>.</li>
              <li>Cliquez <strong>« Créer un catalogue »</strong> → type <strong>E-commerce</strong>.</li>
              <li>Source : <strong>« Téléverser les infos produit vous-même »</strong> (nous le ferons via l'API).</li>
              <li>Propriétaire : votre Business Manager. Nom : <em>Catalogue HamaElectroSat</em>. Devise : <strong>TND</strong>.</li>
              <li>Dans <em>Paramètres du catalogue → Détails du catalogue</em>, copiez l'<strong>ID du catalogue</strong>.</li>
              <li><em>Paramètres → Sources de données</em> : vérifiez que « API » est bien activée.</li>
              <li><em>Canaux → Boutique</em> : reliez votre Page Facebook et compte Instagram.</li>
            </ol>
          </div>

          {/* 4 */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 4 — Créer le Compte publicitaire</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Business Manager → <em>Paramètres → Comptes → Comptes publicitaires</em> → <strong>Ajouter → Créer un nouveau compte</strong>.</li>
              <li>Nom : <em>HamaElectroSat Ads</em>. Devise : <strong>TND</strong>. Fuseau : <strong>Africa/Tunis</strong>.</li>
              <li>Attribuez-vous comme administrateur du compte.</li>
              <li>Ajoutez un moyen de paiement (CB) dans <em>Facturation</em>.</li>
              <li>Copiez l'<strong>ID du compte publicitaire</strong> (format : <code className="bg-muted px-1 rounded">act_XXXXXXXXXX</code>).</li>
            </ol>
          </div>

          {/* 5 */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 5 — Créer un Pixel Meta (suivi des conversions)</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Business Manager → <em>Sources de données → Ensembles de données / Pixels</em> → <strong>Créer</strong>.</li>
              <li>Nom : <em>Pixel HamaElectroSat</em>. URL : votre site.</li>
              <li>Copiez l'<strong>ID du Pixel</strong>.</li>
              <li>Reliez ce Pixel à votre Compte publicitaire et à votre Catalogue.</li>
            </ol>
          </div>

          {/* 6 */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 6 — Créer un Utilisateur Système (token permanent)</h3>
            <p className="text-muted-foreground mb-2">
              C'est la méthode <strong>recommandée par Meta</strong> pour les intégrations serveur : un jeton qui n'expire jamais.
            </p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Business Manager → <em>Paramètres → Utilisateurs → Utilisateurs Système</em> → <strong>Ajouter</strong>.</li>
              <li>Nom : <em>hamasat-api</em>. Rôle : <strong>Admin</strong>.</li>
              <li>Sélectionnez cet utilisateur → <strong>« Ajouter des ressources »</strong> et attribuez avec accès <strong>Contrôle total</strong> :
                <ul className="list-disc pl-5 mt-1">
                  <li>Votre <strong>Catalogue</strong></li>
                  <li>Votre <strong>Compte publicitaire</strong></li>
                  <li>Votre <strong>Page Facebook</strong></li>
                  <li>Votre <strong>Pixel</strong></li>
                </ul>
              </li>
              <li>Cliquez <strong>« Générer un nouveau jeton »</strong>.</li>
              <li>Sélectionnez votre App (étape 2). Expiration : <strong>« Jamais »</strong>.</li>
              <li>Cochez ces permissions :
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {["catalog_management","ads_management","ads_read","business_management","pages_show_list","pages_read_engagement","instagram_basic","read_insights"].map(p => (
                    <code key={p} className="bg-muted px-1.5 py-0.5 rounded text-[11px]">{p}</code>
                  ))}
                </div>
              </li>
              <li><strong>Copiez immédiatement le jeton</strong> (commence par <code>EAA...</code>) — il ne sera plus affiché ensuite.</li>
            </ol>
          </div>

          {/* 7 */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 7 — Saisir les identifiants ci-dessous</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Descendez à la section <strong>« Identifiants Meta »</strong>.</li>
              <li>Collez : App ID, ID Catalogue, ID Compte publicitaire (<code>act_...</code>), ID Page, ID Pixel, devise (<strong>TND</strong>), URL du site, et le <strong>jeton d'accès</strong>.</li>
              <li>Cliquez sur <strong>« Enregistrer »</strong> (les données sont stockées sur votre serveur, chiffrées dans la BDD).</li>
              <li>Cliquez sur <strong>« Tester la connexion »</strong> — un message vert doit confirmer la connexion + lister vos comptes publicitaires.</li>
            </ol>
          </div>

          {/* 8 */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 8 — Synchroniser le catalogue produits</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Section <strong>« Synchronisation du catalogue »</strong> → cliquez <strong>« Synchroniser vers Meta »</strong>.</li>
              <li>Tous vos produits sont envoyés au catalogue Meta (création ou mise à jour automatique).</li>
              <li>Vérifiez sur <a href="https://business.facebook.com/commerce/" target="_blank" rel="noreferrer" className="text-[#1877F2] underline">Commerce Manager → Articles</a> que les produits apparaissent (cela peut prendre 5–10 min).</li>
              <li>Refaites cette synchronisation à chaque mise à jour importante (nouveaux produits, changements de prix/stock).</li>
            </ol>
          </div>

          {/* 9 */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 9 — Activer Facebook Shop & Instagram Shopping</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Commerce Manager → <em>Boutiques</em> → <strong>Créer une boutique</strong>.</li>
              <li>Sélectionnez votre Catalogue + Page Facebook + Instagram.</li>
              <li>Configuration de paiement : <strong>« Sur un autre site web »</strong> (le client est renvoyé vers HamaElectroSat).</li>
              <li>Soumettez pour validation Meta (24–48h).</li>
            </ol>
          </div>

          {/* 10 */}
          <div>
            <h3 className="font-bold text-base mb-2">Étape 10 — Lancer une publicité Advantage+ Catalog</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Cliquez <strong>« Ouvrir le Gestionnaire de publicités »</strong> ci-dessous.</li>
              <li><strong>Créer une campagne</strong> → objectif <strong>« Ventes »</strong> → activez <em>Advantage+ Shopping Campaign</em>.</li>
              <li>Sélectionnez votre Catalogue HamaElectroSat + Pixel.</li>
              <li>Définissez budget journalier (ex. 20 TND), ciblage géographique (Tunisie), créatifs (images, vidéos).</li>
              <li>Publiez. Meta diffuse automatiquement les meilleurs produits à la meilleure audience.</li>
            </ol>
          </div>

          {/* Passage en production */}
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-1">Passage en production (obligatoire après tests)</p>
              <p className="text-xs">
                Dans le tableau de bord de votre Meta App : basculez le mode <strong>« Développement » → « Live »</strong>.
                Soumettez à <strong>App Review</strong> les permissions <code>catalog_management</code> et <code>ads_management</code>
                (Meta demande une vidéo de démo de 1–2 min montrant comment vous utilisez l'intégration).
                Tant que l'App n'est pas en Live, seuls les admins du Business Manager peuvent l'utiliser — mais c'est suffisant pour vous.
              </p>
            </div>
          </div>

          {/* Dépannage */}
          <div className="p-3 rounded-lg bg-muted/50 border border-border">
            <p className="font-semibold mb-2">🛠️ Dépannage des erreurs courantes</p>
            <ul className="text-xs space-y-1.5 text-muted-foreground">
              <li><strong>« Invalid OAuth access token »</strong> → le jeton est expiré ou mal copié. Régénérez un jeton Utilisateur Système.</li>
              <li><strong>« (#100) Tried accessing nonexisting field »</strong> → l'ID Catalogue / Compte publicitaire est incorrect. Vérifiez le format (<code>act_</code> pour le compte pub).</li>
              <li><strong>« (#200) Requires catalog_management permission »</strong> → la permission n'a pas été cochée à la génération du jeton, ou l'utilisateur système n'a pas accès au catalogue. Réattribuez les ressources puis régénérez.</li>
              <li><strong>Produits non visibles dans Commerce Manager</strong> → patientez 5–10 min, puis vérifiez l'onglet « Problèmes » du catalogue (images manquantes, prix invalides, etc.).</li>
              <li><strong>« Application request limit reached »</strong> → trop de requêtes, attendez 1h ou réduisez la fréquence de synchronisation.</li>
            </ul>
          </div>

          {/* Sécurité */}
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
            <p className="font-semibold mb-1">🔒 Sécurité</p>
            Ne partagez <strong>jamais</strong> votre jeton d'accès. Si vous pensez qu'il est compromis :
            Business Manager → Utilisateurs Système → <em>hamasat-api</em> → <strong>Révoquer le jeton</strong>, puis générez-en un nouveau et mettez-le à jour ici.
          </div>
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
          Envoie tous les produits ({products.length} produit(s))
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