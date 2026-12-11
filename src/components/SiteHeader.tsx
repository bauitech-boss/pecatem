import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Instagram, LayoutDashboard, Moon, Sun, Menu, X, Mail, Phone, ShieldCheck, Lock } from "lucide-react";
import pzinhoAsset from "@/assets/pzinho.svg.asset.json";

export const INSTAGRAM_URL = "https://www.instagram.com/pecatem3/";
export const TELEFONE_CONTATO = "+55 (11) 95195-2000";
export const TELEFONE_LINK = "tel:+5511951952000";
export const EMAIL_CONTATO = "arthuraraujo.bauiservicos@gmail.com";

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-foreground">
      <img src={pzinhoAsset.url} alt="PZinho" className="h-9 w-9 shrink-0" />
      <span>pecatem<span className="text-accent">.</span></span>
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
  const link = "border-b-2 border-transparent py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground";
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
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
      <div className="bg-secondary px-4 py-1 text-center text-[11px] text-muted-foreground">Catálogo independente de peças, sem vínculo com montadoras ou fabricantes. Não vendemos peças.</div>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" aria-label="PeçaTem, início"><Logo /></Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Principal">{itens}</nav>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={alternar} aria-label={escuro ? "Tema claro" : "Tema escuro"} className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">{escuro ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram do PeçaTem" className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"><Instagram className="h-4 w-4" /></a>
          <Link to="/admin" className="hidden items-center gap-2 rounded-[4px] bg-accent px-3.5 py-2 text-xs font-bold text-accent-foreground hover:opacity-90 sm:flex"><LayoutDashboard className="h-3.5 w-3.5" />Meu Painel</Link>
          <button type="button" onClick={() => setAberto(!aberto)} aria-label="Menu" aria-expanded={aberto} className="rounded-md p-2 text-foreground md:hidden">{aberto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {aberto && <nav className="flex flex-col gap-3 border-t bg-card px-4 py-4 md:hidden" aria-label="Menu móvel">{itens}<Link to="/admin" onClick={fechar} className={link}>Meu Painel</Link></nav>}
    </header>
  );
}

export function SiteFooter() {
  const col = "text-sm text-muted-foreground hover:text-accent";
  return (
    <footer className="mt-8 border-t bg-secondary">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">A peça certa, pelo código certo. Catálogo independente de peças automotivas para você pesquisar com segurança.</p>
          <div className="mt-4 flex gap-2">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-md border bg-card p-2 hover:text-accent"><Instagram className="h-4 w-4" /></a>
            <a href={`mailto:${EMAIL_CONTATO}`} aria-label="E-mail" className="rounded-md border bg-card p-2 hover:text-accent"><Mail className="h-4 w-4" /></a>
            <a href={TELEFONE_LINK} aria-label="Telefone" className="rounded-md border bg-card p-2 hover:text-accent"><Phone className="h-4 w-4" /></a>
          </div>
        </div>
        <div className="flex flex-col gap-2"><p className="mb-1 text-xs font-bold uppercase tracking-widest">Navegar</p>
          <Link to="/" className={col}>Início</Link><Link to="/" hash="catalogo" className={col}>Catálogo</Link><Link to="/" hash="modelos" className={col}>Por modelo</Link><Link to="/sobre" className={col}>Sobre</Link><Link to="/contato" className={col}>Contato</Link>
        </div>
        <div className="flex flex-col gap-2"><p className="mb-1 text-xs font-bold uppercase tracking-widest">Confiança</p>
          <span className="flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="h-4 w-4 text-accent" />Só catálogo, não vendemos peças</span>
          <span className="flex items-center gap-2 text-sm text-muted-foreground"><Lock className="h-4 w-4 text-accent" />Conexão HTTPS</span>
          <Link to="/admin" className={col}>Administração</Link>
        </div>
      </div>
      <div className="border-t px-4 py-4 text-center text-[11px] text-muted-foreground">© {new Date().getFullYear()} PeçaTem. Marcas e códigos citados pertencem aos respectivos titulares. Preços são apenas de referência.</div>
    </footer>
  );
}
