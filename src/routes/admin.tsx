import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { AdminGate } from "@/components/AdminGate";
import { Logo } from "@/components/SiteHeader";

export const Route = createFileRoute("/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Administração — PeçaTem" },
      { name: "robots", content: "noindex" },
      { name: "description", content: "Painel de administração do portal PeçaTem." },
    ],
  }),
  component: AdminLayout,
});

const abas = [
  { to: "/admin", label: "Início", exato: true },
  { to: "/admin/pecas", label: "Peças" },
  { to: "/admin/qualidade", label: "Qualidade do catálogo" },
  { to: "/admin/instagram", label: "Instagram" },
  { to: "/admin/sistema", label: "Sistema" },
] as const;

function AdminLayout() {
  return <AdminGate>
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link to="/"><Logo /></Link>
          <Link to="/" className="text-sm text-muted-foreground hover:text-accent">Ver o site</Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <nav aria-label="Você está em" className="flex items-center gap-1 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-accent">Início</Link><ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">Administração</span>
        </nav>
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Administração</p>
        <nav aria-label="Seções da administração" className="mt-3 flex gap-1 overflow-x-auto border-b">
          {abas.map((aba) => <Link key={aba.to} to={aba.to} activeOptions={{ exact: "exato" in aba }}
            className="-mb-px whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-sm font-medium uppercase tracking-wide text-muted-foreground hover:text-accent"
            activeProps={{ className: "border-accent text-foreground" }}>{aba.label}</Link>)}
        </nav>
        <div className="mt-6"><Outlet /></div>
      </main>
    </div>
  </AdminGate>;
}
