import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Leaf, LogIn, ShieldCheck } from "lucide-react";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Embala Rural" },
      { name: "description", content: "Acesse sua carteira de Eco Selos, pedidos e benefícios da Embala Rural." },
      { property: "og:title", content: "Entrar — Embala Rural" },
      { property: "og:description", content: "Acesse sua conta Embala Rural." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/conta", replace: true });
    });
  }, [navigate]);

  const signIn = async (provider: "google" | "lovable") => {
    setLoading(provider);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth/callback` });
    if (result.error) {
      toast.error("Não foi possível iniciar o acesso. Tente novamente.");
      setLoading(null);
    }
  };

  return (
    <AppShell hideCompare>
      <div className="flex min-h-[75dvh] flex-col justify-center px-6 py-10">
        <Logo />
        <div className="mt-8 rounded-3xl bg-hero p-6 text-cream shadow-lift">
          <Leaf className="h-8 w-8" aria-hidden="true" />
          <h1 className="mt-4 font-display text-3xl leading-tight">Seu negócio mais consciente, seus benefícios em um só lugar</h1>
          <p className="mt-3 text-sm opacity-90">Entre para acompanhar pedidos, enviar compras validadas e guardar seus Eco Selos.</p>
        </div>
        <div className="mt-6 space-y-3" aria-label="Opções de acesso">
          <Button className="w-full" size="lg" disabled={loading !== null} onClick={() => void signIn("google")}>
            <LogIn aria-hidden="true" /> {loading === "google" ? "Abrindo Google…" : "Continuar com Google"}
          </Button>
          <Button className="w-full" size="lg" variant="outline" disabled={loading !== null} onClick={() => void signIn("lovable")}>
            <LogIn aria-hidden="true" /> {loading === "lovable" ? "Abrindo Lovable…" : "Entrar com Lovable"}
          </Button>
        </div>
        <p className="mt-6 flex gap-2 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck className="h-5 w-5 shrink-0 text-leaf-deep" aria-hidden="true" />
          Seu saldo não pode ser alterado pela conta. Selos dependem de comprovação e validação da compra.
        </p>
      </div>
    </AppShell>
  );
}
