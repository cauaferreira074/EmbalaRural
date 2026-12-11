import { Link } from "@tanstack/react-router";
import { Home, Search, Heart, Store, Scale, X, LayoutDashboard } from "lucide-react";
import type { ReactNode } from "react";
import { compare, favorites } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ConfirmAction";
import { toast } from "sonner";

const tabs = [
  { to: "/", icon: Home, label: "Início" },
  { to: "/buscar", icon: Search, label: "Buscar" },
  { to: "/salvos", icon: Heart, label: "Salvos" },
  { to: "/fornecedores", icon: Store, label: "Fornecedores" },
  { to: "/gestao", icon: LayoutDashboard, label: "Gestão" },
] as const;

export function AppShell({
  children,
  tone = "light",
  hideCompare,
  wide = false,
}: {
  children: ReactNode;
  tone?: "light" | "dark";
  hideCompare?: boolean;
  wide?: boolean;
}) {
  const dark = tone === "dark";
  const cmp = compare.use();
  const favCount = favorites.use().length;
  return (
    <div className="min-h-dvh bg-muted">
      <div
        className={`app-shell mx-auto flex min-h-dvh flex-col ${wide ? "max-w-6xl" : "max-w-md"} ${dark ? "bg-forest text-cream" : "bg-cream text-foreground"}`}
      >
        <div className="app-content flex-1 pb-44">{children}</div>
        <p role="status" aria-atomic="true" className="sr-only">
          {favCount} produtos salvos. {cmp.length} de 3 produtos na comparação.
        </p>
        <div
          className={`app-bottom-bar fixed bottom-0 left-1/2 z-20 w-full -translate-x-1/2 ${wide ? "max-w-6xl" : "max-w-md"}`}
        >
          {!hideCompare && cmp.length > 0 && (
            <div className="mx-4 mb-2 flex flex-wrap items-center gap-2 rounded-2xl bg-bark p-3 text-cream shadow-lift">
              <span className="flex w-full items-center gap-2 text-sm font-semibold">
                <Scale className="h-4 w-4 shrink-0" />
                {cmp.length} de 3 para comparar
              </span>
              <ConfirmAction
                title="Limpar comparação?"
                description="Todos os produtos serão retirados da comparação."
                action="Limpar"
                onConfirm={() => {
                  compare.clear();
                  toast.success("Comparação limpa");
                }}
              >
                <Button
                  variant="unstyled"
                  size="icon"
                  aria-label="Limpar comparação"
                  className="shrink-0 rounded-xl"
                >
                  <X className="h-4 w-4" />
                </Button>
              </ConfirmAction>
              <Button
                asChild
                variant="unstyled"
                size="auto"
                className="flex-1 rounded-xl bg-cream px-3 py-2 text-sm font-bold text-bark"
              >
                <Link to="/comparar">Comparar</Link>
              </Button>
            </div>
          )}
          <nav
            id="navegacao-principal"
            aria-label="Navegação principal"
            tabIndex={-1}
            className="flex justify-around border-t border-forest/10 bg-card px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2"
          >
            {tabs.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="group relative flex min-h-11 min-w-0 flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-muted-foreground data-[status=active]:text-forest"
              >
                <span className="grid h-8 w-14 place-items-center rounded-full transition-colors group-data-[status=active]:bg-leaf/25">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="nav-label text-xs font-semibold">{label}</span>
                {to === "/salvos" && favCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-4 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-heart px-1 text-xs font-bold text-cream"
                  >
                    {favCount}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
