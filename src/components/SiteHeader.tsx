import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Instagram, Moon, Sun, Menu, X } from "lucide-react";

export const INSTAGRAM_URL = "https://www.instagram.com/pecatem3/";
export const TELEFONE_CONTATO = "+55 (11) 95195-2000";
export const TELEFONE_LINK = "tel:+5511951952000";
export const EMAIL_CONTATO = "arthuraraujo.bauiservicos@gmail.com";

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-foreground">
      <img src="/favicon.svg" alt="" width={32} height={32} className="h-8 w-8 shrink-0" />
      <span>peça<span className="text-accent">tem</span></span>
    </span>
  );
}

function useTema() {
  const [escuro, setEscuro] = useState(false);
  useEffect(() => {
    try { const salvo = localStorage.getItem("tema"); const e = salvo === "dark"; setEscuro(e); document.documentElement.classList.toggle("dark", e); } catch { /* sem storage */ }
  }, []);
  const alternar = () => {
    const e = !escuro; setEscuro(e); document.documentElement.classList.toggle("dark", e);
    try { localStorage.setItem("tema", e ? "dark" : "light"); } catch { /* sem storage */ }
  };
  return { escuro, alternar };
}

export function SiteHeader() {
  const { escuro, alternar } = useTema();
  const [aberto, setAberto] = useState(false);
  const link = "border-b-2 border-transparent py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
  const active = { className: "!border-accent !text-foreground" };
  const fechar = () => setAberto(false);
  const itens = (
    <>
      <Link to="/" onClick={fechar} className={link} activeProps={active} activeOptions={{ exact: true }}>Início</Link>
      <Link to="/" hash="catalogo" onClick={fechar} className={link}>Catálogo</Link>
      <Link to="/" hash="modelos" onClick={fechar} className={link}>Por modelo</Link>
      <Link to="/contato" onClick={fechar} className={link} activeProps={active}>Contato</Link>
      <Link to="/sobre" onClick={fechar} className={link} activeProps={active}>Sobre</Link>
    </>
  );
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" aria-label="PeçaTem, início"><Logo /></Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Principal">{itens}</nav>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={alternar} aria-label={escuro ? "Tema claro" : "Tema escuro"} className="flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground">{escuro ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram do PeçaTem (abre em nova aba)" className="flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"><Instagram className="h-4 w-4" /></a>
          <button type="button" onClick={() => setAberto(!aberto)} aria-label="Menu" aria-expanded={aberto} aria-controls="menu-movel" className="flex h-10 w-10 items-center justify-center rounded-md text-foreground md:hidden">{aberto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {aberto && <nav id="menu-movel" className="flex flex-col gap-1 border-t bg-background px-4 py-3 md:hidden" aria-label="Menu móvel">{itens}</nav>}
    </header>
  );
}

export function SiteFooter() {
  const col = "text-sm text-muted-foreground hover:text-foreground hover:underline underline-offset-4";
  return (
    <footer className="mt-8 border-t bg-secondary">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">Catálogo independente de peças automotivas. Não vendemos peças e não temos vínculo com montadoras ou fabricantes.</p>
        </div>
        <nav aria-label="Rodapé" className="flex flex-col gap-2"><p className="mb-1 text-sm font-semibold">Navegar</p>
          <Link to="/" hash="catalogo" className={col}>Catálogo</Link><Link to="/" hash="modelos" className={col}>Por modelo</Link><Link to="/sobre" className={col}>Sobre</Link><Link to="/contato" className={col}>Contato</Link>
        </nav>
        <div className="flex flex-col gap-2"><p className="mb-1 text-sm font-semibold">Fale com a gente</p>
          <a href={`mailto:${EMAIL_CONTATO}`} className={`${col} break-all`}>{EMAIL_CONTATO}</a>
          <a href={TELEFONE_LINK} className={col}>{TELEFONE_CONTATO}</a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={col}>@pecatem3 no Instagram<span className="sr-only"> (abre em nova aba)</span></a>
        </div>
      </div>
      <div className="border-t px-4 py-4 text-xs text-muted-foreground"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 sm:px-6"><p>© {new Date().getFullYear()} PeçaTem. Marcas e códigos citados pertencem aos respectivos titulares. Preços são apenas de referência.</p><Link to="/admin" className="hover:text-foreground hover:underline">Administração</Link></div></div>
    </footer>
  );
}
