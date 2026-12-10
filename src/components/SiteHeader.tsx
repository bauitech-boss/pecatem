import { Link } from "@tanstack/react-router";
import { Cog } from "lucide-react";

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-primary-foreground">
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent">
        <Cog className="h-5 w-5 text-accent-foreground" />
      </span>
      Peça<span className="text-accent">Tem</span>
    </span>
  );
}

export function SiteHeader() {
  const link = "rounded-md px-3 py-2 text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground";
  const active = { className: "rounded-md px-3 py-2 text-sm font-medium bg-primary-foreground/10 text-primary-foreground" };
  return (
    <header className="border-b-4 border-accent bg-primary">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/"><Logo /></Link>
        <nav className="flex gap-1">
          <Link to="/" className={link} activeProps={active} activeOptions={{ exact: true }}>Buscar</Link>
          <Link to="/admin" className={link} activeProps={active}>Administração</Link>
        </nav>
      </div>
    </header>
  );
}
