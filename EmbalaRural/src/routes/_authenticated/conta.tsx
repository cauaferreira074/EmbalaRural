import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Award, Building2, LogOut, ShieldCheck, ShoppingBag, Store } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAccount, updateProfile } from "@/lib/eco.functions";
import { supabase } from "@/integrations/supabase/client";

const accountQuery = queryOptions({ queryKey: ["account"], queryFn: () => getAccount() });

export const Route = createFileRoute("/_authenticated/conta")({
  loader: ({ context }) => context.queryClient.ensureQueryData(accountQuery),
  head: () => ({
    meta: [
      { title: "Minha conta — Embala Rural" },
      { name: "description", content: "Gerencie seu perfil comercial e acesse sua carteira e pedidos." },
      { property: "og:title", content: "Minha conta — Embala Rural" },
      { property: "og:description", content: "Perfil, carteira e pedidos da Embala Rural." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { data } = useSuspenseQuery(accountQuery);
  const [fullName, setFullName] = useState(data.profile.full_name);
  const [businessName, setBusinessName] = useState(data.profile.business_name);
  const [saving, setSaving] = useState(false);
  const saveProfile = useServerFn(updateProfile);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await saveProfile({ data: { fullName, businessName } });
      await queryClient.invalidateQueries({ queryKey: ["account"] });
      toast.success("Perfil salvo");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  };

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  return (
    <AppShell hideCompare>
      <header className="bg-forest px-5 pb-8 pt-7 text-cream">
        <p className="text-sm font-semibold opacity-80">Embala Rural</p>
        <h1 className="mt-1 font-display text-3xl">Minha conta</h1>
        <p className="mt-2 text-sm opacity-90">{data.profile.business_name || "Complete os dados do seu negócio"}</p>
      </header>
      <nav aria-label="Atalhos da conta" className="grid gap-3 px-5 py-6 sm:grid-cols-2">
        <Link to="/meus-eco-selos" className="rounded-2xl bg-card p-4 shadow-soft transition-transform hover:-translate-y-0.5">
          <Award className="h-6 w-6 text-leaf-deep" aria-hidden="true" />
          <span className="mt-3 block font-display text-xl text-bark">Meus Eco Selos</span>
          <span className="mt-1 block text-sm text-muted-foreground">Saldo, cupons, compras e pedidos</span>
        </Link>
        <Link to="/carrinho" className="rounded-2xl bg-card p-4 shadow-soft transition-transform hover:-translate-y-0.5">
          <ShoppingBag className="h-6 w-6 text-leaf-deep" aria-hidden="true" />
          <span className="mt-3 block font-display text-xl text-bark">Carrinho e orçamento</span>
          <span className="mt-1 block text-sm text-muted-foreground">Revise e envie seus produtos</span>
        </Link>
        {data.memberships.length > 0 && (
          <Link to="/painel-fornecedor" className="rounded-2xl bg-card p-4 shadow-soft">
            <Store className="h-6 w-6 text-leaf-deep" aria-hidden="true" />
            <span className="mt-3 block font-display text-xl text-bark">Painel do fornecedor</span>
            <span className="mt-1 block text-sm text-muted-foreground">Compras, campanhas e resgates</span>
          </Link>
        )}
        {data.roles.includes("admin") && (
          <Link to="/admin" className="rounded-2xl bg-card p-4 shadow-soft">
            <ShieldCheck className="h-6 w-6 text-leaf-deep" aria-hidden="true" />
            <span className="mt-3 block font-display text-xl text-bark">Administração</span>
            <span className="mt-1 block text-sm text-muted-foreground">Aprovações, regras e auditoria</span>
          </Link>
        )}
      </nav>
      <section className="mx-5 rounded-2xl bg-card p-5 shadow-soft" aria-labelledby="dados-perfil">
        <h2 id="dados-perfil" className="flex items-center gap-2 font-display text-2xl text-bark"><Building2 aria-hidden="true" /> Dados do negócio</h2>
        <p className="mt-1 text-sm text-muted-foreground">Essas informações identificam seus comprovantes e pedidos.</p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <Label htmlFor="profile-name">Nome do responsável *</Label>
            <Input id="profile-name" value={fullName} onChange={(event) => setFullName(event.target.value)} minLength={2} maxLength={100} required autoComplete="name" />
          </div>
          <div>
            <Label htmlFor="profile-business">Nome do negócio *</Label>
            <Input id="profile-business" value={businessName} onChange={(event) => setBusinessName(event.target.value)} minLength={2} maxLength={120} required autoComplete="organization" />
          </div>
          <Button type="submit" disabled={saving}>{saving ? "Salvando…" : "Salvar perfil"}</Button>
        </form>
      </section>
      <div className="px-5 py-6">
        <Button variant="outline" onClick={() => void signOut}><LogOut aria-hidden="true" /> Sair da conta</Button>
      </div>
    </AppShell>
  );
}
