import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { AdminLayout, ADMIN_SESSION_KEY } from "./admin/AdminLayout";
import { AdminDashboard } from "./admin/AdminDashboard";
import { AdminOrders } from "./admin/AdminOrders";
import { AdminProducts } from "./admin/AdminProducts";
import { AdminCategories } from "./admin/AdminCategories";
import { AdminMeta } from "./admin/AdminMeta";
import { AdminSettings } from "./admin/AdminSettings";
import { LockKeyhole, Loader2 } from "lucide-react";
import { api, getAdminToken, setAdminToken } from "@/lib/api";

type Section = "dashboard" | "orders" | "products" | "categories" | "meta" | "settings";

const Admin = () => {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as Section) || "dashboard";
  const [section, setSection] = useState<Section>(tab);

  useEffect(() => {
    // Auto-login if a valid token is already stored
    if (getAdminToken()) {
      api.verify().then((r) => {
        if (r.success) { setAuthed(true); sessionStorage.setItem(ADMIN_SESSION_KEY, "1"); }
        else setAdminToken(null);
      }).catch(() => setAdminToken(null));
    }
  }, []);

  useEffect(() => {
    if (tab !== section) setSection(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const goTo = (s: Section) => {
    setSection(s);
    setParams({ tab: s }, { replace: true });
  };

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const r = await api.login(pw);
      if (r.success && r.token) {
        setAdminToken(r.token);
        sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
        setAuthed(true);
      } else {
        setError("Mot de passe incorrect");
      }
    } catch (err) {
      setError((err as Error).message || "Connexion impossible");
    } finally { setLoading(false); }
  };

  const logout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setAdminToken(null);
    setAuthed(false); setPw("");
  };

  if (!authed) {
    return (
      <>
        <SEO title="Admin — HamaElectroSat" description="Backoffice" />
        <div className="admin-theme min-h-screen flex items-center justify-center bg-muted/30 p-4">
          <div className="w-full max-w-sm bg-background rounded-2xl border border-border p-8 shadow-sm">
            <div className="text-center mb-6">
              <div className="inline-flex p-3 rounded-2xl bg-foreground text-background mb-4">
                <LockKeyhole className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold">Connexion administrateur</h1>
              <p className="text-xs text-muted-foreground mt-1">HamaElectroSat Backoffice</p>
            </div>
            <form onSubmit={login} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Mot de passe</label>
                <input type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-foreground" />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full h-11 rounded-lg bg-foreground text-background font-semibold hover:bg-foreground/90 disabled:opacity-60 inline-flex items-center justify-center gap-2">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "Connexion…" : "Entrer"}
              </button>
            </form>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO title="Backoffice — HamaElectroSat" description="Admin" />
      <AdminLayout section={section} setSection={goTo} onLogout={logout}>
        {section === "dashboard" && <AdminDashboard />}
        {section === "orders" && <AdminOrders />}
        {section === "products" && <AdminProducts />}
        {section === "categories" && <AdminCategories />}
        {section === "meta" && <AdminMeta />}
        {section === "settings" && <AdminSettings />}
      </AdminLayout>
    </>
  );
};
export default Admin;
