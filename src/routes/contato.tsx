import { createFileRoute } from "@tanstack/react-router";
import { Mail, Instagram, Phone } from "lucide-react";
import { EMAIL_CONTATO, INSTAGRAM_URL, TELEFONE_CONTATO, TELEFONE_LINK } from "@/components/SiteHeader";

export const Route = createFileRoute("/contato")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Contato — PeçaTem" },
    { name: "description", content: "Fale com o PeçaTem: sugestões de peças, correções de código e parcerias." },
  ] }),
  component: Contato,
});

function Contato() {
  const box = "flex items-center gap-3 rounded-md border bg-card p-5 hover:border-accent";
  return <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
    <h1 className="text-4xl font-semibold">Contato<span className="text-accent">.</span></h1>
    <p className="mt-3 text-muted-foreground">Encontrou um código errado, quer sugerir uma peça ou falar de parceria? Escreva para nós.</p>
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      <a href={`mailto:${EMAIL_CONTATO}`} className={box}><Mail className="h-5 w-5 text-accent" /><span><b className="block text-sm">E-mail</b><span className="text-sm text-muted-foreground">{EMAIL_CONTATO}</span></span></a>
      <a href={TELEFONE_LINK} className={box}><Phone className="h-5 w-5 text-accent" /><span><b className="block text-sm">Telefone</b><span className="text-sm text-muted-foreground">{TELEFONE_CONTATO}</span></span></a>
      <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={box}><Instagram className="h-5 w-5 text-accent" /><span><b className="block text-sm">Instagram</b><span className="text-sm text-muted-foreground">@pecatem3</span></span></a>
    </div>
  </main>;
}
