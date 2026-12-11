import { createFileRoute, type SearchSchemaInput } from "@tanstack/react-router";
import { FilterX, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Logo } from "@/components/Logo";
import { SupplierCard } from "@/components/SupplierCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { prototype } from "@/lib/prototype-store";
import {
  defaultSupplierFilters,
  filterSuppliers,
  readSupplierFilters,
  type SupplierFilters,
} from "@/lib/supplier-tools";

export const Route = createFileRoute("/fornecedores/")({
  validateSearch: (input: SearchSchemaInput & Partial<SupplierFilters>) =>
    readSupplierFilters(input),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Fornecedores — Embala Rural" },
      { name: "description", content: "Fornecedores de embalagens sustentáveis, contatos, catálogos e materiais." },
      { property: "og:title", content: "Fornecedores — Embala Rural" },
      { property: "og:description", content: "Encontre fornecedores por material e localização." },
    ],
  }),
  component: Fornecedores,
});

function Fornecedores() {
  const { products, suppliers } = prototype.use();
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const list = filterSuppliers(suppliers, filters);
  const materials = [...new Set(suppliers.flatMap((item) => item.materials))].sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );
  const locations = [...new Set(suppliers.flatMap((item) => (item.location ? [item.location] : [])))].sort(
    (a, b) => a.localeCompare(b, "pt-BR"),
  );
  const change = (patch: Partial<SupplierFilters>) => {
    void navigate({ search: (previous) => ({ ...previous, ...patch }), replace: true, resetScroll: false });
  };
  const activeCount = [filters.material, filters.location].filter((value) => value !== "all").length;

  return (
    <AppShell wide>
      <header className="px-5 pt-6">
        <Logo />
        <h1 className="pt-6 font-display text-3xl text-bark">Fornecedores</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Contatos e condições informados pelas empresas. Solicite um orçamento para confirmar valores e disponibilidade.
        </p>
      </header>
      <section aria-labelledby="titulo-filtros-fornecedores" className="mx-5 mt-5 rounded-2xl bg-card p-4 shadow-soft">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-forest" aria-hidden="true" />
          <h2 id="titulo-filtros-fornecedores" className="font-display text-xl text-bark">
            Filtrar fornecedores {activeCount > 0 ? `(${activeCount})` : ""}
          </h2>
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="fornecedor-material">Tipo de material</Label>
            <select
              id="fornecedor-material"
              className="form-select"
              value={filters.material}
              onChange={(event) => change({ material: event.target.value })}
            >
              <option value="all">Todos os materiais</option>
              {materials.map((material) => (
                <option key={material}>{material}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="fornecedor-localizacao">Localização</Label>
            <select
              id="fornecedor-localizacao"
              className="form-select"
              value={filters.location}
              onChange={(event) => change({ location: event.target.value })}
            >
              <option value="all">Todas as localizações</option>
              {locations.map((location) => (
                <option key={location}>{location}</option>
              ))}
            </select>
          </div>
        </div>
        {activeCount > 0 && (
          <Button variant="outline" className="mt-4" onClick={() => change(defaultSupplierFilters)}>
            <FilterX />
            Limpar filtros
          </Button>
        )}
      </section>
      <p role="status" aria-atomic="true" className="px-5 pb-3 pt-5 text-sm text-muted-foreground">
        <b className="text-bark">{list.length}</b> {list.length === 1 ? "fornecedor encontrado" : "fornecedores encontrados"}
      </p>
      {list.length === 0 ? (
        <div className="mx-5 rounded-2xl border-y border-border px-5 py-10 text-center">
          <h2 className="font-display text-xl text-bark">Nenhum fornecedor encontrado</h2>
          <p className="mt-2 text-sm text-muted-foreground">Remova os filtros para ver todas as empresas.</p>
          <Button variant="outline" className="mt-4" onClick={() => change(defaultSupplierFilters)}>
            Limpar filtros
          </Button>
        </div>
      ) : (
        <ul className="grid items-stretch gap-4 px-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((supplier) => (
            <li key={supplier.id}>
              <SupplierCard
                supplier={supplier}
                productCount={products.filter((product) => product.supplierId === supplier.id).length}
              />
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
