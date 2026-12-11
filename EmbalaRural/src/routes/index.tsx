import { assetUrl } from "@/lib/asset-url";
import { prototype } from "@/lib/prototype-store";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Leaf, ArrowRight } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Logo } from "@/components/Logo";
import { Chips } from "@/components/Chips";
import { ProductCard } from "@/components/ProductCard";
import { categories, type Category } from "@/data/catalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Embala Rural — Catálogo de embalagens sustentáveis" },
      {
        name: "description",
        content:
          "Encontre embalagens sustentáveis, fornecedores e materiais para o comércio de alimentos do entorno da UFRPE.",
      },
      { property: "og:title", content: "Embala Rural — Catálogo de embalagens sustentáveis" },
      {
        property: "og:description",
        content: "Compare embalagens sustentáveis e fale com fornecedores.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { products, suppliers } = prototype.use();
  const [cat, setCat] = useState<Category | null>(null);
  const list = cat ? products.filter((p) => p.category === cat) : products;
  return (
    <AppShell>
      <header className="flex items-center justify-between px-5 pb-3 pt-5">
        <Logo />
      </header>

      <div className="px-5">
        <Link
          to="/buscar"
          className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3.5 text-muted-foreground shadow-soft"
        >
          <Search className="h-5 w-5 text-forest" />
          <span className="text-sm">Buscar marmita, copo, bambu…</span>
        </Link>
      </div>

      <section className="mx-5 mt-5 overflow-hidden rounded-3xl bg-hero p-5 text-cream shadow-lift">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/15 px-3 py-1 text-xs font-semibold">
          <Leaf className="h-3.5 w-3.5" />
          Comércio consciente
        </span>
        <h1 className="mt-3 font-display text-3xl leading-tight">
          Embalagens que cuidam do planeta e do seu negócio
        </h1>
        <div className="mt-4 flex gap-6 text-sm">
          <div>
            <p className="font-display text-2xl">{products.length}</p>
            <p className="opacity-80">produtos</p>
          </div>
          <div>
            <p className="font-display text-2xl">{suppliers.length}</p>
            <p className="opacity-80">fornecedores</p>
          </div>
        </div>
        <Link
          to="/buscar"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cream px-4 py-2.5 text-sm font-bold text-forest"
        >
          Explorar catálogo <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <div className="mt-6 flex items-end justify-between px-5 pb-3">
        <h2 className="font-display text-xl text-bark">Categorias</h2>
      </div>
      <Chips items={categories} value={cat} onChange={setCat} />

      <div className="mt-6 flex items-end justify-between px-5 pb-3">
        <h2 className="font-display text-xl text-bark">{cat ?? "Em destaque"}</h2>
        <span role="status" aria-atomic="true" className="text-sm text-muted-foreground">
          {list.length} itens
        </span>
      </div>
      <div className="product-grid gap-3 px-4">
        {list.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>

      <div className="mt-4 flex items-end justify-between px-5 pb-3">
        <h2 className="font-display text-xl text-bark">Fornecedores</h2>
        <Link
          to="/fornecedores"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-leaf-deep"
          aria-label="Ver todos os fornecedores"
        >
          Ver todos
        </Link>
      </div>
      <div className="flex gap-3 overflow-x-auto px-5 py-2">
        {suppliers.map((s) => (
          <Link
            key={s.id}
            to="/fornecedores/$id"
            params={{ id: s.id }}
            className="w-32 shrink-0 rounded-2xl bg-card p-3 shadow-soft"
          >
            <img src={assetUrl(s.logo)} alt="" className="aspect-square w-full object-contain" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
            <p className="mt-2 text-sm font-semibold text-bark">{s.name}</p>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
