import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, Package, Settings, LogOut, Store, Layers, Share2 } from "lucide-react";

// Session key kept for backward compatibility (admin presence flag).
export const ADMIN_SESSION_KEY = "hama_admin_session_v1";

export const AdminLayout = ({
  children,
  section,
  setSection,
  onLogout,
}: {
  children: ReactNode;
  section: "dashboard" | "orders" | "products" | "categories" | "meta" | "settings";
  setSection: (s: "dashboard" | "orders" | "products" | "categories" | "meta" | "settings") => void;
  onLogout: () => void;
}) => {
  const navigate = useNavigate();
  const items = [
    { key: "dashboard" as const, icon: LayoutDashboard, label: "Dashboard" },
    { key: "orders" as const, icon: ShoppingBag, label: "Commandes" },
    { key: "products" as const, icon: Package, label: "Produits" },
    { key: "categories" as const, icon: Layers, label: "Catégories" },
    { key: "meta" as const, icon: Share2, label: "Meta / Facebook" },
    { key: "settings" as const, icon: Settings, label: "Paramètres" },
  ];

  return (
    <div className="admin-theme min-h-screen flex bg-muted/30">
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-background border-r border-border sticky top-0 h-screen">
        <div className="px-6 py-6 border-b border-border">
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-1">HamaElectroSat</div>
          <div className="text-lg font-bold">Backoffice</div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {items.map((it) => {
            const Icon = it.icon;
            const active = section === it.key;
            return (
              <button
                key={it.key}
                onClick={() => setSection(it.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active ? "bg-foreground text-background" : "text-foreground/70 hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {it.label}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border space-y-2">
          <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-foreground/70 hover:bg-muted hover:text-foreground">
            <Store className="h-4 w-4" /> Voir la boutique
          </button>
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/10">
            <LogOut className="h-4 w-4" /> Déconnexion
          </button>
        </div>
      </aside>

      <div className="md:hidden fixed top-0 inset-x-0 bg-background border-b border-border z-40">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="font-bold text-sm">Backoffice</div>
          <button onClick={onLogout} className="text-xs text-destructive flex items-center gap-1">
            <LogOut className="h-3.5 w-3.5" /> Déconnexion
          </button>
        </div>
        <div className="flex overflow-x-auto border-t border-border">
          {items.map((it) => {
            const Icon = it.icon;
            const active = section === it.key;
            return (
              <button
                key={it.key}
                onClick={() => setSection(it.key)}
                className={`flex-1 min-w-[72px] py-2 flex flex-col items-center gap-1 text-[11px] font-medium ${active ? "bg-foreground text-background" : "text-foreground/70"}`}
              >
                <Icon className="h-4 w-4" />
                {it.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className="flex-1 md:p-8 p-4 pt-28 md:pt-8 overflow-x-hidden">{children}</main>
    </div>
  );
};
