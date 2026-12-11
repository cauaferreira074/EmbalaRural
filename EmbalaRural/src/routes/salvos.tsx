import { prototype } from "@/lib/prototype-store";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Download } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProductCard } from "@/components/ProductCard";
import { favorites } from "@/lib/store";
import { ConfirmAction } from "@/components/ConfirmAction";
import { downloadCatalog } from "@/lib/catalog-tools";
import { toast } from "sonner";

export const Route = createFileRoute("/salvos")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Salvos — Embala Rural" },
      { name: "description", content: "Suas embalagens sustentáveis favoritas." },
      { property: "og:title", content: "Salvos — Embala Rural" },
      { property: "og:description", content: "Suas embalagens favoritas." },
    ],
  }),
  component: Salvos,
});

function Salvos() {
  const { products, suppliers } = prototype.use();
  const ids = favorites.use();
  const list = products.filter((p) => ids.includes(p.id));
  return (
    <AppShell>
      <header className="flex flex-wrap items-end justify-between gap-2 px-5 pb-4 pt-6">
        <div>
          <h1 className="font-display text-3xl text-bark">Salvos</h1>
          <p className="text-sm text-muted-foreground">{list.length} embalagens</p>
        </div>
        {list.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Exportar produtos salvos"
              title="Exportar CSV"
              onClick={() => {
                downloadCatalog(list, "embala-rural-salvos.csv", suppliers);
                toast.success("Relatório exportado");
              }}
            >
              <Download />
            </Button>
            <ConfirmAction
              title="Limpar produtos salvos?"
              description="Todos os produtos serão removidos da sua lista de salvos."
              action="Limpar"
              onConfirm={() => {
                favorites.clear();
                toast.success("Lista de salvos limpa");
              }}
            >
              <Button variant="outline">Limpar</Button>
            </ConfirmAction>
          </div>
        )}
      </header>
      {list.length === 0 ? (
        <div className="mx-5 flex flex-col items-center rounded-3xl bg-card px-6 py-12 text-center shadow-soft">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-leaf/20 text-forest">
            <Heart className="h-7 w-7" />
          </span>
          <p className="mt-4 font-display text-xl text-bark">Nada salvo ainda</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Toque no coração dos produtos para guardá-los aqui.
          </p>
          <Link
            to="/"
            className="mt-5 rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-cream"
          >
            Ver produtos
          </Link>
        </div>
      ) : (
        <div className="product-grid gap-3 px-4">
          {list.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
