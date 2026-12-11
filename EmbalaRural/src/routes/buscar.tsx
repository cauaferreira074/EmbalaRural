import { assetUrl } from "@/lib/asset-url";
import { createFileRoute, Link, type SearchSchemaInput } from "@tanstack/react-router";
import { Search, X, SearchX, Download, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Chips } from "@/components/Chips";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { categories, suppliers } from "@/data/catalog";
import { prototype, normalize } from "@/lib/prototype-store";
import {
  defaultFilters,
  readFilters,
  filterProducts,
  downloadCatalog,
  type SearchFilters,
} from "@/lib/catalog-tools";

export const Route = createFileRoute("/buscar")({
  validateSearch: (input: SearchSchemaInput & Partial<SearchFilters>) => readFilters(input),
  head: () => ({
    meta: [
      { title: "Buscar embalagens — Embala Rural" },
      {
        name: "description",
        content: "Busque produtos por nome, material, categoria, característica ou fornecedor.",
      },
      { property: "og:title", content: "Buscar embalagens — Embala Rural" },
      {
        property: "og:description",
        content: "Encontre embalagens sustentáveis com filtros de material e fornecedor.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Buscar,
});
const suggestions = ["Bambu", "Kraft", "Marmita", "Mandioca", "Com tampa"];
function Buscar() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const { products } = prototype.use();
  const prods = filterProducts(products, filters);
  const materials = [...new Set(products.map((p) => p.material))].sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );
  const tags = [...new Set(products.flatMap((p) => p.tags))].sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );
  const matchedSuppliers = suppliers.filter(
    (s) =>
      (!filters.q || normalize(s.name).includes(normalize(filters.q))) &&
      (filters.supplier === "all" || filters.supplier === s.id),
  );
  const change = (patch: Partial<SearchFilters>) => {
    void navigate({
      search: (previous) => ({ ...previous, ...patch }),
      replace: true,
      resetScroll: false,
    });
  };
  const reset = () => change(defaultFilters);
  const filterCount = [filters.category, filters.supplier, filters.material, filters.tag].filter(
    (value) => value !== "all",
  ).length;
  return (
    <AppShell>
      <header className="bg-forest px-5 pb-4 pt-5 text-cream">
        <h1 className="font-display text-2xl">Buscar</h1>
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-cream px-4 py-2 text-foreground">
          <Label htmlFor="busca-catalogo" className="sr-only">
            Buscar por nome, material ou uso
          </Label>
          <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-forest" />
          <input
            id="busca-catalogo"
            type="search"
            maxLength={100}
            value={filters.q}
            onChange={(e) => change({ q: e.target.value })}
            placeholder="Nome, material ou uso"
            className="min-h-11 min-w-0 w-full bg-transparent placeholder:text-muted-foreground"
          />
          {filters.q && (
            <Button
              variant="unstyled"
              size="icon"
              onClick={() => change({ q: "" })}
              aria-label="Limpar busca"
              className="shrink-0"
            >
              <X />
            </Button>
          )}
        </div>
        {!filters.q && (
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <Button
                variant="unstyled"
                size="auto"
                key={s}
                onClick={() => change({ q: s })}
                className="rounded-full border border-cream/30 px-3 py-1 text-xs"
              >
                {s}
              </Button>
            ))}
          </div>
        )}
      </header>
      <div className="pt-4">
        <Chips
          items={categories}
          value={filters.category === "all" ? null : filters.category}
          onChange={(category) => change({ category: category ?? "all" })}
        />
      </div>
      <details className="mx-5 mt-3 border-y border-border py-2">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-forest">
          <SlidersHorizontal className="h-4 w-4" />
          Filtros {filterCount > 0 ? `(${filterCount} ativos)` : ""}
        </summary>
        <div className="grid gap-4 pb-4 pt-2">
          <div>
            <Label htmlFor="filtro-fornecedor">Fornecedor</Label>
            <select
              id="filtro-fornecedor"
              className="form-select"
              value={filters.supplier}
              onChange={(e) => change({ supplier: e.target.value })}
            >
              <option value="all">Todos os fornecedores</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="filtro-material">Material</Label>
            <select
              id="filtro-material"
              className="form-select"
              value={filters.material}
              onChange={(e) => change({ material: e.target.value })}
            >
              <option value="all">Todos os materiais</option>
              {materials.map((material) => (
                <option key={material}>{material}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="filtro-tag">Característica</Label>
            <select
              id="filtro-tag"
              className="form-select"
              value={filters.tag}
              onChange={(e) => change({ tag: e.target.value })}
            >
              <option value="all">Todas as características</option>
              {tags.map((tag) => (
                <option key={tag}>{tag}</option>
              ))}
            </select>
          </div>
          <Button variant="outline" onClick={reset}>
            <X />
            Limpar pesquisa e filtros
          </Button>
        </div>
      </details>
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-3 pt-5">
        <p role="status" aria-atomic="true" className="text-sm text-muted-foreground">
          <b className="text-bark">{prods.length}</b> {prods.length === 1 ? "produto" : "produtos"}
        </p>
        <div className="flex items-center gap-2">
          <select
            aria-label="Ordenar produtos"
            value={filters.order}
            onChange={(e) => change({ order: e.target.value === "za" ? "za" : "az" })}
            className="min-h-11 rounded-lg bg-card px-2 py-1 text-sm text-bark"
          >
            <option value="az">A → Z</option>
            <option value="za">Z → A</option>
          </select>
          <Button
            variant="outline"
            size="icon"
            aria-label="Exportar resultados"
            title="Exportar CSV"
            disabled={prods.length === 0}
            onClick={() => {
              downloadCatalog(prods, "embala-rural-busca.csv");
              toast.success("Resultados exportados");
            }}
          >
            <Download />
          </Button>
        </div>
      </div>
      {prods.length === 0 ? (
        <div className="flex flex-col items-center px-8 py-12 text-center text-muted-foreground">
          <SearchX className="h-10 w-10" />
          <h2 className="mt-3 font-display text-xl text-bark">Nada encontrado</h2>
          <p className="mt-1 text-sm">Tente outro termo ou remova os filtros.</p>
          <Button variant="outline" className="mt-4" onClick={reset}>
            Limpar pesquisa e filtros
          </Button>
        </div>
      ) : (
        <div className="product-grid gap-3 px-4">
          {prods.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
      {matchedSuppliers.length > 0 && (
        <section>
          <h2 className="px-5 pb-3 pt-7 font-display text-xl text-bark">Fornecedores</h2>
          <ul className="space-y-2 px-5">
            {matchedSuppliers.map((s) => (
              <li key={s.id}>
                <Link
                  to="/fornecedores/$id"
                  params={{ id: s.id }}
                  className="flex items-center gap-3 rounded-2xl bg-card p-2.5 shadow-soft"
                >
                  <img src={assetUrl(s.logo)} alt="" className="h-12 w-12 rounded-xl object-contain" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
                  <span className="text-sm font-semibold text-bark">{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </AppShell>
  );
}
