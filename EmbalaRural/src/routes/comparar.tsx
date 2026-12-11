import { assetUrl } from "@/lib/asset-url";
import { prototype } from "@/lib/prototype-store";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, X, Scale, Download } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { compare } from "@/lib/store";
import { getSupplier } from "@/data/catalog";
import { downloadCatalog } from "@/lib/catalog-tools";
import { toast } from "sonner";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Leaf, Calculator, Wallet, Truck, Recycle } from "lucide-react";

export const Route = createFileRoute("/comparar")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Comparar embalagens — Embala Rural" },
      { name: "description", content: "Compare material, uso, preço e fornecedor lado a lado." },
      { property: "og:title", content: "Comparar embalagens — Embala Rural" },
      { property: "og:description", content: "Compare embalagens lado a lado." },
    ],
  }),
  component: Comparar,
});

function Comparar() {
  const [traditionalUnit, setTraditionalUnit] = useState("0.40");
  const [sustainableUnit, setSustainableUnit] = useState("0.35");
  const [monthlyQuantity, setMonthlyQuantity] = useState("1000");
  const [freight, setFreight] = useState("0");
  const [discount, setDiscount] = useState("0");
  const calculation = useMemo(() => {
    const traditional = Math.max(0, Number(traditionalUnit) || 0);
    const sustainable = Math.max(0, Number(sustainableUnit) || 0);
    const quantity = Math.max(0, Number(monthlyQuantity) || 0);
    const shipping = Math.max(0, Number(freight) || 0);
    const discountRate = Math.min(100, Math.max(0, Number(discount) || 0)) / 100;
    const currentTotal = traditional * quantity;
    const sustainableSubtotal = sustainable * quantity;
    const sustainableTotal = sustainableSubtotal * (1 - discountRate) + shipping;
    const difference = currentTotal - sustainableTotal;
    const percentage = currentTotal > 0 ? (difference / currentTotal) * 100 : 0;
    return { currentTotal, sustainableTotal, difference, percentage, currentUnit: traditional, sustainableUnit: sustainable };
  }, [traditionalUnit, sustainableUnit, monthlyQuantity, freight, discount]);
  const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const { products } = prototype.use();
  const ids = compare.use();
  const list = products.filter((p) => ids.includes(p.id));
  const rows: [string, (p: (typeof list)[number]) => string][] = [
    ["Categoria", (p) => p.category],
    ["Material", (p) => p.material],
    ["Uso", (p) => p.use],
    ["Detalhes", (p) => p.tags.join(", ")],
    ["Preço", (p) => p.price],
    ["Fornecedor", (p) => getSupplier(p.supplierId)?.name ?? ""],
  ];
  return (
    <AppShell hideCompare>
      <header className="flex items-center gap-3 px-5 pb-4 pt-5">
        <Link
          to="/"
          aria-label="Voltar"
          className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1
          id="titulo-comparacao"
          tabIndex={-1}
          className="min-w-0 flex-1 font-display text-2xl text-bark"
        >
          Comparar
        </h1>
        {list.length > 0 && (
          <Button
            variant="outline"
            size="icon"
            aria-label="Exportar comparação"
            title="Exportar CSV"
            onClick={() => {
              downloadCatalog(list, "embala-rural-comparacao.csv");
              toast.success("Comparação exportada");
            }}
          >
            <Download />
          </Button>
        )}
      </header>
      <section className="mx-5 mb-6 rounded-3xl border border-forest/15 bg-card p-5 shadow-soft" aria-labelledby="titulo-calculadora">
        <div className="flex items-center gap-2 text-forest"><Calculator className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-wide">Ferramenta financeira</span></div>
        <h2 id="titulo-calculadora" className="mt-2 font-display text-xl text-bark">Comparador de economia e sustentabilidade</h2>
        <p className="mt-1 text-sm text-muted-foreground">Compare o custo mensal da embalagem tradicional com uma alternativa sustentável. Informe os preços reais das cotações para obter um resultado confiável.</p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold text-bark">Preço tradicional por unidade (R$)<Input className="mt-1" type="number" min="0" step="0.01" value={traditionalUnit} onChange={(e) => setTraditionalUnit(e.target.value)} /></label>
          <label className="text-sm font-semibold text-bark">Preço sustentável por unidade (R$)<Input className="mt-1" type="number" min="0" step="0.01" value={sustainableUnit} onChange={(e) => setSustainableUnit(e.target.value)} /></label>
          <label className="text-sm font-semibold text-bark">Quantidade utilizada por mês<Input className="mt-1" type="number" min="0" step="1" value={monthlyQuantity} onChange={(e) => setMonthlyQuantity(e.target.value)} /></label>
          <label className="text-sm font-semibold text-bark">Frete da opção sustentável (R$)<Input className="mt-1" type="number" min="0" step="0.01" value={freight} onChange={(e) => setFreight(e.target.value)} /></label>
          <label className="text-sm font-semibold text-bark sm:col-span-2">Desconto confirmado pelo fornecedor (%)<Input className="mt-1" type="number" min="0" max="100" step="0.1" value={discount} onChange={(e) => setDiscount(e.target.value)} /></label>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-secondary p-3"><p className="text-xs text-muted-foreground">Custo tradicional/mês</p><p className="mt-1 text-xl font-bold text-bark">{money(calculation.currentTotal)}</p></div>
          <div className="rounded-2xl bg-secondary p-3"><p className="text-xs text-muted-foreground">Custo sustentável/mês</p><p className="mt-1 text-xl font-bold text-bark">{money(calculation.sustainableTotal)}</p></div>
          <div className="rounded-2xl bg-leaf/20 p-3"><p className="text-xs text-forest">{calculation.difference >= 0 ? "Economia estimada/mês" : "Acréscimo estimado/mês"}</p><p className="mt-1 text-xl font-bold text-forest">{money(Math.abs(calculation.difference))}</p><p className="text-xs text-forest">{Math.abs(calculation.percentage).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% {calculation.difference >= 0 ? "a menos" : "a mais"}</p></div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Simulação editável. O cálculo considera preço por unidade, quantidade mensal, frete sustentável e desconto informado. Não representa cotação nem garantia de economia.</p>
      </section>
      <section className="mx-5 mb-6 rounded-3xl bg-secondary/70 p-5" aria-labelledby="titulo-vantagens">
        <div className="flex items-center gap-2 text-forest"><Leaf className="h-5 w-5" /><h2 id="titulo-vantagens" className="font-display text-xl text-bark">Vantagens das embalagens sustentáveis</h2></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex gap-3 rounded-2xl bg-card p-3"><Wallet className="mt-1 h-5 w-5 shrink-0 text-forest"/><div><p className="font-semibold text-bark">Planejamento financeiro</p><p className="text-sm text-muted-foreground">Comparar custo por unidade, pacote, frete e volume ajuda a escolher a opção mais adequada ao orçamento.</p></div></div>
          <div className="flex gap-3 rounded-2xl bg-card p-3"><Truck className="mt-1 h-5 w-5 shrink-0 text-forest"/><div><p className="font-semibold text-bark">Compra local e logística</p><p className="text-sm text-muted-foreground">Consultar fornecedores próximos pode facilitar reposição, negociação e planejamento do frete.</p></div></div>
          <div className="flex gap-3 rounded-2xl bg-card p-3"><Recycle className="mt-1 h-5 w-5 shrink-0 text-forest"/><div><p className="font-semibold text-bark">Destinação adequada</p><p className="text-sm text-muted-foreground">Alguns materiais podem ser recicláveis ou compostáveis, dependendo da composição e da estrutura de coleta disponível.</p></div></div>
          <div className="flex gap-3 rounded-2xl bg-card p-3"><Leaf className="mt-1 h-5 w-5 shrink-0 text-forest"/><div><p className="font-semibold text-bark">Imagem e consciência ambiental</p><p className="text-sm text-muted-foreground">A escolha pode comunicar compromisso ambiental, desde que as características e o descarte sejam informados corretamente.</p></div></div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">A vantagem ambiental depende do produto específico, de sua ficha técnica e da infraestrutura local de reciclagem ou compostagem. Verifique também segurança alimentar, vedação e resistência.</p>
      </section>
      {list.length === 0 ? (
        <div className="mx-5 flex flex-col items-center rounded-3xl bg-card px-6 py-12 text-center shadow-soft">
          <Scale className="h-10 w-10 text-forest" />
          <p className="mt-3 font-display text-xl text-bark">Escolha até 3 produtos</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Na página do produto, toque em “Comparar”.
          </p>
        </div>
      ) : (
        <div className="px-5">
          <div
            role="region"
            aria-label="Tabela de comparação de produtos"
            tabIndex={0}
            className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft"
          >
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                Comparação de material, uso, detalhes, preço e fornecedor de {list.length} produtos
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="min-w-36 bg-secondary p-3 align-bottom">
                    Características
                  </th>
                  {list.map((p) => (
                    <th
                      scope="col"
                      key={p.id}
                      className="min-w-36 border-l border-border p-3 align-top"
                    >
                      <div className="relative">
                        <img
                          src={assetUrl(p.image)}
                          alt=""
                          className="aspect-square w-full rounded-xl object-cover" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
                        <Button
                          variant="unstyled"
                          size="icon"
                          onClick={() => {
                            compare.toggle(p.id);
                            requestAnimationFrame(() =>
                              document.getElementById("titulo-comparacao")?.focus(),
                            );
                          }}
                          aria-label={`Remover da comparação: ${p.name}`}
                          className="absolute right-0 top-0 rounded-full bg-cream text-forest"
                        >
                          <X />
                        </Button>
                      </div>
                      {p.imageIllustrative && <p className="mt-1 text-[10px] font-medium text-muted-foreground">Imagem ilustrativa</p>}
                      <Link
                        to="/produto/$id"
                        params={{ id: p.id }}
                        className="mt-2 inline-flex min-h-11 items-center font-bold text-bark"
                      >
                        {p.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, get]) => (
                  <tr key={label} className="border-t border-border">
                    <th scope="row" className="bg-secondary p-3 align-top font-semibold text-bark">
                      {label}
                    </th>
                    {list.map((p) => (
                      <td
                        key={p.id}
                        className="border-l border-border p-3 align-top text-foreground"
                      >
                        {get(p)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {list.length < 3 && (
            <Button
              asChild
              variant="unstyled"
              size="auto"
              className="mt-4 flex w-full rounded-xl border-2 border-dashed border-forest/30 py-3 text-center text-sm font-semibold text-forest"
            >
              <Link to="/buscar">+ Adicionar produto</Link>
            </Button>
          )}
        </div>
      )}
    </AppShell>
  );
}
