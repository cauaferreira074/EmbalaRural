import { assetUrl } from "@/lib/asset-url";
import { prototype } from "@/lib/prototype-store";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Phone, Mail, MapPin, MessageCircle, Truck, CreditCard, PackageCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProductCard } from "@/components/ProductCard";
import { SupplierActions } from "@/components/SupplierActions";
import { supplierHost, supplierPhoneUrl } from "@/lib/supplier-tools";

export const Route = createFileRoute("/fornecedores/$id")({
  loader: ({ params }) => {
    const supplier = prototype.getSnapshot().suppliers.find((item) => item.id === params.id);
    if (!supplier) throw notFound();
    return { supplier };
  },
  head: ({ loaderData }) => ({
    meta: [
      ...(loaderData?.supplier.logo.startsWith("https://")
        ? [
            { property: "og:image", content: loaderData.supplier.logo },
            { name: "twitter:image", content: loaderData.supplier.logo },
          ]
        : []),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: `${loaderData?.supplier.name ?? "Fornecedor"} — Embala Rural` },
      { name: "description", content: `Produtos, contato e condições de ${loaderData?.supplier.name}.` },
      { property: "og:title", content: `${loaderData?.supplier.name ?? "Fornecedor"} — Embala Rural` },
      { property: "og:description", content: "Produtos, contato, catálogo e orçamento do fornecedor." },
    ],
  }),
  component: Fornecedor,
});

function Fornecedor() {
  const { supplier: loadedSupplier } = Route.useLoaderData();
  const { products, suppliers } = prototype.use();
  const s = suppliers.find((item) => item.id === loadedSupplier.id) ?? loadedSupplier;
  const items = products.filter((product) => product.supplierId === s.id);

  return (
    <AppShell wide>
      <header className="bg-forest px-5 pb-8 pt-6 text-cream">
        <Link to="/fornecedores" aria-label="Voltar aos fornecedores" className="inline-flex h-11 w-11 items-center justify-center rounded-full">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <div className="mt-4 flex flex-col items-center text-center sm:flex-row sm:gap-6 sm:text-left">
          <div className="flex shrink-0 flex-col items-center gap-2">
            <img src={assetUrl(s.logo)} alt={`Logo de ${s.name}`} className="h-28 w-28 rounded-2xl bg-card object-contain p-2" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
          </div>
          <div>
            <h1 className="mt-4 font-display text-3xl sm:mt-0">{s.name}</h1>
            <p className="mt-2 text-sm opacity-90">{s.about}</p>
            <p className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold sm:justify-start">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {s.location || "Localização não informada"}
            </p>
          </div>
        </div>
      </header>
      <div className="px-5 py-5">
        <SupplierActions supplier={s} detail className="sm:grid-cols-3" />
      </div>
      <section aria-labelledby="contato-fornecedor" className="border-y border-border px-5 py-5">
        <h2 id="contato-fornecedor" className="font-display text-2xl text-bark">Contato e informações</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-card p-3 shadow-soft">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-leaf-deep"><MapPin className="h-4 w-4" />Endereço</dt>
            <dd className="mt-2 text-sm font-semibold">{s.address || s.location || "Não informada"}</dd>
          </div>
          <div className="rounded-xl bg-card p-3 shadow-soft">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-leaf-deep"><Phone className="h-4 w-4" />Telefone</dt>
            <dd className="mt-2 text-sm font-semibold">
              {s.phone ? <a className="inline-flex min-h-11 items-center" href={supplierPhoneUrl(s.phone)}>{s.phone}</a> : "Não informado"}
            </dd>
          </div>
          <div className="rounded-xl bg-card p-3 shadow-soft">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-leaf-deep"><MessageCircle className="h-4 w-4" />WhatsApp</dt>
            <dd className="mt-2 text-sm font-semibold">{s.whatsapp || "Não informado"}</dd>
          </div>
          <div className="rounded-xl bg-card p-3 shadow-soft">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-leaf-deep"><Mail className="h-4 w-4" />E-mail</dt>
            <dd className="mt-2 break-all text-sm font-semibold">
              {s.email ? <a className="inline-flex min-h-11 items-center" href={`mailto:${s.email}`}>{s.email}</a> : "Não informado"}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-muted-foreground">Site: <a className="font-semibold text-forest underline" href={s.site} target="_blank" rel="noreferrer">{supplierHost(s.site)}</a></p>
        {s.dataSource && <p className="mt-2 text-xs text-muted-foreground">Fonte dos dados: {s.dataSource}. Confirme contatos, materiais e condições antes de comprar.</p>}
      </section>
      {(s.delivery || s.payment || s.shipping) && (
        <section aria-labelledby="condicoes-fornecedor" className="border-b border-border px-5 py-5">
          <h2 id="condicoes-fornecedor" className="font-display text-2xl text-bark">Condições informadas</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {s.delivery && <li className="flex gap-3"><Truck className="h-5 w-5 shrink-0 text-forest" /><span><b>Entrega:</b> {s.delivery}</span></li>}
            {s.payment && <li className="flex gap-3"><CreditCard className="h-5 w-5 shrink-0 text-forest" /><span><b>Pagamento:</b> {s.payment}</span></li>}
            {s.shipping && <li className="flex gap-3"><PackageCheck className="h-5 w-5 shrink-0 text-forest" /><span><b>Envio:</b> {s.shipping}</span></li>}
          </ul>
        </section>
      )}
      <section aria-labelledby="produtos-fornecedor" className="px-5 py-6">
        <h2 id="produtos-fornecedor" className="scroll-mt-24 font-display text-2xl text-bark">
          <span id="produtos" tabIndex={-1} className="block scroll-mt-24">Produtos relacionados</span>
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{items.length} {items.length === 1 ? "item" : "itens"} no catálogo demonstrativo</p>
        {items.length > 0 ? (
          <div className="product-grid mt-4 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {items.map((product) => <ProductCard key={product.id} p={product} />)}
          </div>
        ) : (
          <p className="mt-4 rounded-xl bg-card p-5 text-sm text-muted-foreground shadow-soft">Nenhum produto relacionado nesta demonstração.</p>
        )}
      </section>
      <div className="px-5 pb-6">
        <Button asChild variant="outline"><Link to="/fornecedores">Ver todos os fornecedores</Link></Button>
      </div>
    </AppShell>
  );
}
