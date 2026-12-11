import { assetUrl } from "@/lib/asset-url";
import { prototype } from "@/lib/prototype-store";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Phone, Globe, Heart, Share2, Scale, Check, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ProductCard } from "@/components/ProductCard";
import { compare, favorites } from "@/lib/store";
import { getSupplier } from "@/data/catalog";

export const Route = createFileRoute("/produto/$id")({
  loader: ({ params }) => {
    const product = prototype.getSnapshot().products.find((p) => p.id === params.id);
    if (!product) throw notFound();
    const supplier = getSupplier(product.supplierId);
    if (!supplier) throw notFound();
    return { product, supplier };
  },
  head: ({ loaderData }) => ({
    meta: [
      ...(loaderData?.product.image.startsWith("https://")
        ? [
            { property: "og:image", content: loaderData.product.image },
            { name: "twitter:image", content: loaderData.product.image },
          ]
        : []),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: `${loaderData?.product.name ?? "Produto"} — Embala Rural` },
      { name: "description", content: `${loaderData?.product.name}: material, uso e fornecedor.` },
      { property: "og:title", content: `${loaderData?.product.name ?? "Produto"} — Embala Rural` },
      {
        property: "og:description",
        content: "Detalhes da embalagem sustentável e contato do fornecedor.",
      },
    ],
  }),
  component: Produto,
});

function Produto() {
  const { product: loadedProduct, supplier: s } = Route.useLoaderData();
  const { products } = prototype.use();
  const p = products.find((item) => item.id === loadedProduct.id) ?? loadedProduct;
  const router = useRouter();
  const fav = favorites.use().includes(p.id);
  const inCmp = compare.use().includes(p.id);
  const related = products
    .filter((x) => x.id !== p.id && (x.category === p.category || x.supplierId === p.supplierId))
    .slice(0, 4);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: p.name, url }).catch(() => {});
    else {
      await navigator.clipboard.writeText(url);
      toast.success("Link copiado");
    }
  };
  const toggleCmp = () => {
    if (!compare.toggle(p.id)) toast.error("Você já tem 3 produtos na comparação");
    else toast.success(inCmp ? "Removido da comparação" : "Adicionado à comparação");
  };
  const iconBtn =
    "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream text-forest backdrop-blur active:scale-90 transition-transform";

  return (
    <AppShell>
      <div className="relative">
        <img src={assetUrl(p.image)} alt={p.name} className="aspect-square w-full bg-card object-cover" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
        <div className="absolute inset-x-4 top-4 flex justify-between">
          <Button
            variant="unstyled"
            size="auto"
            onClick={() => router.history.back()}
            aria-label="Voltar"
            className={iconBtn}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex gap-2">
            <Button
              variant="unstyled"
              size="auto"
              onClick={share}
              aria-label="Compartilhar"
              className={iconBtn}
            >
              <Share2 className="h-4 w-4" />
            </Button>
            <Button
              variant="unstyled"
              size="auto"
              onClick={() => favorites.toggle(p.id)}
              aria-label={fav ? "Remover dos salvos" : "Salvar produto"}
              aria-pressed={fav}
              className={iconBtn}
            >
              <Heart className={`h-5 w-5 ${fav ? "fill-current text-heart" : ""}`} />
            </Button>
          </div>
        </div>
      </div>
      <div className="relative -mt-6 rounded-t-3xl bg-cream px-5 pt-6">
        {p.imageIllustrative && <p className="mb-2 text-xs font-medium text-muted-foreground">Imagem ilustrativa — não representa foto oficial do fornecedor.</p>}
        <p className="text-xs font-semibold uppercase tracking-wide text-leaf-deep">{p.category}</p>
        <h1 className="mt-1 font-display text-2xl leading-tight text-bark">{p.name}</h1>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-leaf/20 px-3 py-1 text-xs font-semibold text-forest"
            >
              {t}
            </span>
          ))}
        </div>
        <dl className="mt-5 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
          {[
            ["Material", p.material],
            ["Uso", p.use],
            ["Preço", p.price],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-card p-3 shadow-soft">
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="mt-1 font-semibold leading-snug">{v}</dd>
            </div>
          ))}
        </dl>
        {(p.packQuantity || p.unitPrice !== undefined) && (
          <div className="mt-3 rounded-xl border border-leaf/30 bg-card p-4 text-sm shadow-soft">
            {p.packQuantity && <p><b>Quantidade por pacote:</b> {p.packQuantity.toLocaleString("pt-BR")} unidades</p>}
            {p.unitPrice !== undefined && <p className="mt-1"><b>Custo por unidade:</b> R$ {p.unitPrice.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>}
            {p.priceCheckedAt && <p className="mt-1 text-xs text-muted-foreground">Preço consultado em {p.priceCheckedAt}. Frete não incluído; confirme o valor no site.</p>}
            {p.productUrl && <a href={p.productUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-10 items-center font-bold text-forest underline">Ver preço e disponibilidade no fornecedor</a>}
          </div>
        )}

        <Button
          variant="unstyled"
          size="auto"
          aria-pressed={inCmp}
          onClick={toggleCmp}
          className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-bold transition-colors ${inCmp ? "border-forest bg-forest text-cream" : "border-forest/25 text-forest"}`}
        >
          {inCmp ? <Check className="h-4 w-4" /> : <Scale className="h-4 w-4" />}
          {inCmp ? "Na comparação" : "Comparar"}
        </Button>

        <h2 className="mt-7 font-display text-xl text-bark">Fornecedor</h2>
        <Link
          to="/fornecedores/$id"
          params={{ id: s.id }}
          className="mt-3 flex items-center gap-3 rounded-2xl bg-card p-3 shadow-soft"
        >
          <img src={assetUrl(s.logo)} alt="" className="h-14 w-14 rounded-xl object-contain" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
          <div className="flex-1 text-sm">
            <p className="font-bold text-bark">{s.name}</p>
            <p className="text-muted-foreground">{s.phone}</p>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </Link>
        <div className="mt-3 product-grid gap-2">
          <Button
            variant="unstyled"
            size="auto"
            disabled
            className="rounded-xl bg-forest px-2 py-3 text-sm font-bold text-cream"
          >
            <Phone />
            Ligar
          </Button>
          <Button
            variant="unstyled"
            size="auto"
            disabled
            className="rounded-xl bg-card px-2 py-3 text-sm font-bold text-forest shadow-soft"
          >
            <Globe />
            Visitar site
          </Button>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">Contato indisponível neste protótipo.</p>

        {related.length > 0 && (
          <>
            <h2 className="mt-8 pb-3 font-display text-xl text-bark">Você também pode gostar</h2>
            <div className="product-grid gap-3">
              {related.map((r) => (
                <ProductCard key={r.id} p={r} />
              ))}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
