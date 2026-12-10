import { Link } from "@tanstack/react-router";
import { Cog, ArrowUpRight } from "lucide-react";

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-2xl font-extrabold text-foreground">
      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent">
        <Cog className="h-5 w-5 text-accent-foreground" />
      </span>
      Peça<span className="text-accent">Tem</span>
    </span>
  );
}

export function SiteHeader() {
  const link = "flex items-center gap-1 border-b-2 border-transparent px-2 py-3 text-sm font-medium text-muted-foreground hover:text-accent sm:px-4";
  const active = { className: "border-accent text-foreground" };
  return (
    <header className="border-b bg-card">
      <div className="border-b bg-secondary px-4 py-2 text-center text-xs text-muted-foreground">PeçaTem · O seu catálogo de peças automotivas</div>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-6">
        <Link to="/"><Logo /></Link>
        <nav className="flex gap-1">
          <Link to="/" className={link} activeProps={active} activeOptions={{ exact: true }}>Catálogo</Link>
          <Link to="/admin" className={link} activeProps={active}>Administração <ArrowUpRight className="hidden h-4 w-4 sm:block" /></Link>
        </nav>
      </div>
    </header>
  );
}
