import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    void supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setIsAdmin(null); return; }
    setIsAdmin(null);
    void supabase.from("user_roles").select("role").eq("user_id", session.user.id).eq("role", "admin")
      .then(({ data }) => setIsAdmin(!!data?.length));
  }, [session]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    const { error } = modo === "entrar"
      ? await supabase.auth.signInWithPassword({ email, password: senha })
      : await supabase.auth.signUp({ email, password: senha, options: { emailRedirectTo: `${window.location.origin}/admin` } });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    if (modo === "criar") toast.success("Conta criada. Confirme pelo e-mail enviado e depois entre.");
  };

  if (!ready) return null;
  if (!session) return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <form onSubmit={onSubmit} className="rounded-lg border bg-card p-6 shadow-sm">
        <h1 className="mb-4 text-xl font-bold text-primary">{modo === "entrar" ? "Entrar na administração" : "Criar conta"}</h1>
        <div className="space-y-3">
          <div><Label htmlFor="email">E-mail</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><Label htmlFor="senha">Senha</Label><Input id="senha" type="password" required minLength={6} value={senha} onChange={(e) => setSenha(e.target.value)} /></div>
        </div>
        <Button type="submit" disabled={busy} className="mt-4 w-full bg-accent text-accent-foreground hover:bg-accent/90">{modo === "entrar" ? "Entrar" : "Criar conta"}</Button>
        <button type="button" className="mt-3 w-full text-sm text-muted-foreground underline" onClick={() => setModo(modo === "entrar" ? "criar" : "entrar")}>
          {modo === "entrar" ? "Não tem conta? Criar conta" : "Já tem conta? Entrar"}
        </button>
      </form>
    </main>
  );
  if (isAdmin === null) return null;
  if (!isAdmin) return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <p>Sua conta não tem acesso de administrador.</p>
      <Button variant="outline" onClick={() => void supabase.auth.signOut()}>Sair</Button>
    </main>
  );
  return <>
    <div className="mx-auto flex max-w-6xl justify-end px-4 pt-4"><Button size="sm" variant="outline" onClick={() => void supabase.auth.signOut()}>Sair</Button></div>
    {children}
  </>;
}
