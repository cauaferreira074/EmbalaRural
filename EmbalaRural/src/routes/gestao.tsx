import { assetUrl } from "@/lib/asset-url";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Plus, Pencil, Trash2, Download, LogOut, Bell, Package, Users, Heart } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ProductEditor } from "@/components/ProductEditor";
import { ConfirmAction } from "@/components/ConfirmAction";
import { prototype, normalize, type DemoRole } from "@/lib/prototype-store";
import { downloadCatalog } from "@/lib/catalog-tools";
import { compare, favorites } from "@/lib/store";
import { suppliers, categories } from "@/data/catalog";

export const Route = createFileRoute("/gestao")({
  head: () => ({
    meta: [
      { title: "Gestão demonstrativa — Embala Rural" },
      {
        name: "description",
        content: "Gestão demonstrativa de embalagens, relatórios e atividades do Embala Rural.",
      },
      { property: "og:title", content: "Gestão demonstrativa — Embala Rural" },
      {
        property: "og:description",
        content: "Catálogo, relatórios e atividades em um ambiente demonstrativo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Gestao,
});

function Gestao() {
  const { products, session, activity } = prototype.use();
  const saved = favorites.use();
  const [name, setName] = useState("Equipe Embala Rural");
  const [role, setRole] = useState<DemoRole>("gestor");
  const [query, setQuery] = useState("");
  const list = products.filter((p) => normalize(p.name).includes(normalize(query)));
  const unread = activity.filter((item) => !item.read).length;
  const canManage = session?.role === "gestor";
  const enter = (event: FormEvent) => {
    event.preventDefault();
    if (prototype.enter(name, role)) toast.success("Acesso demonstrativo iniciado");
  };
  const exportList = () => {
    downloadCatalog(list, "embala-rural-catalogo.csv");
    toast.success("Relatório exportado");
  };
  return (
    <AppShell wide>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-5 py-6">
        <div>
          <p className="text-sm font-semibold text-leaf-deep">Embala Rural</p>
          <h1 className="font-display text-3xl text-bark">Gestão do catálogo</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Demonstração · alterações temporárias
          </p>
        </div>
        {session && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">
              {session.name} · {session.role === "gestor" ? "Gestor" : "Visitante"}
            </span>
            <Button
              variant="outline"
              onClick={() => {
                prototype.exit();
                toast.success("Acesso encerrado");
              }}
            >
              <LogOut />
              Sair
            </Button>
          </div>
        )}
      </header>
      <dl className="grid grid-cols-1 gap-5 border-b border-border px-5 py-6 sm:grid-cols-3">
        {[
          { icon: Package, label: "Produtos", count: products.length },
          { icon: Users, label: "Fornecedores", count: suppliers.length },
          {
            icon: Heart,
            label: "Salvos",
            count: saved.filter((id) => products.some((p) => p.id === id)).length,
          },
        ].map(({ icon: Icon, label, count }) => (
          <div key={label}>
            <dt className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon className="h-4 w-4" />
              {label}
            </dt>
            <dd className="mt-1 font-display text-3xl text-bark">{count}</dd>
          </div>
        ))}
      </dl>
      {!session ? (
        <section className="px-5 py-6">
          <h2 className="font-display text-xl text-bark">Acesso demonstrativo</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Nenhuma conta real será criada. Use um nome fictício; as alterações são descartadas ao
            recarregar a página.
          </p>
          <form onSubmit={enter} className="mt-5 max-w-lg space-y-4">
            <div>
              <Label htmlFor="demo-nome">Nome de exibição *</Label>
              <Input
                id="demo-nome"
                required
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="demo-perfil">Perfil da demonstração</Label>
              <select
                id="demo-perfil"
                className="form-select"
                value={role}
                onChange={(e) => setRole(e.target.value === "gestor" ? "gestor" : "visitante")}
              >
                <option value="gestor">Gestor — gerenciar catálogo</option>
                <option value="visitante">Visitante — somente consulta</option>
              </select>
            </div>
            <Button type="submit">Entrar na demonstração</Button>
          </form>
        </section>
      ) : (
        <div className="px-5 py-6">
          <Tabs defaultValue="catalogo">
            <TabsList className="h-auto flex-wrap">
              <TabsTrigger className="min-h-11 whitespace-normal" value="catalogo">
                Catálogo
              </TabsTrigger>
              <TabsTrigger className="min-h-11 whitespace-normal" value="atividade">
                <Bell className="mr-2 h-4 w-4" />
                Atividade{unread > 0 ? ` (${unread} não lidas)` : ""}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="catalogo" className="pt-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="w-full sm:w-72">
                  <Label htmlFor="gestao-busca">Pesquisar no catálogo</Label>
                  <Input
                    id="gestao-busca"
                    type="search"
                    maxLength={100}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" disabled={list.length === 0} onClick={exportList}>
                    <Download />
                    Exportar CSV
                  </Button>
                  {canManage && (
                    <ProductEditor>
                      <Button>
                        <Plus />
                        Novo produto
                      </Button>
                    </ProductEditor>
                  )}
                </div>
              </div>
              {!canManage && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Perfil visitante · somente consulta
                </p>
              )}
              <p role="status" className="my-3 text-sm text-muted-foreground">
                {list.length} {list.length === 1 ? "produto" : "produtos"}
              </p>
              {list.length === 0 ? (
                <div className="border-y border-border py-8 text-center">
                  <h2 className="font-display text-xl text-bark">Nenhum produto encontrado</h2>
                  <Button variant="link" onClick={() => setQuery("")}>
                    Limpar pesquisa
                  </Button>
                </div>
              ) : (
                <div
                  role="region"
                  tabIndex={0}
                  aria-label="Catálogo de produtos"
                  className="overflow-x-auto rounded-lg border border-border"
                >
                  <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
                    <caption className="sr-only">Produtos do catálogo demonstrativo</caption>
                    <thead className="bg-secondary">
                      <tr>
                        <th scope="col" className="min-w-56 p-3">
                          Produto
                        </th>
                        <th scope="col" className="min-w-28 p-3">
                          Categoria
                        </th>
                        <th scope="col" className="min-w-40 p-3">
                          Fornecedor
                        </th>
                        <th scope="col" className="min-w-24 p-3">
                          Preço
                        </th>
                        {canManage && (
                          <th scope="col" className="min-w-28 p-3">
                            Ações
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((p) => (
                        <tr key={p.id} className="border-t border-border bg-card">
                          <th scope="row" className="min-w-48 p-3">
                            <Link
                              to="/produto/$id"
                              params={{ id: p.id }}
                              className="flex min-h-11 items-center gap-3 font-semibold"
                            >
                              <img
                                src={assetUrl(p.image)}
                                alt=""
                                className="h-12 w-12 shrink-0 rounded-lg object-cover" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
                              <span>{p.name}{p.imageIllustrative && <span className="block text-[10px] font-medium text-muted-foreground">Imagem ilustrativa</span>}</span>
                            </Link>
                          </th>
                          <td className="p-3">{p.category}</td>
                          <td className="p-3">
                            {suppliers.find((s) => s.id === p.supplierId)?.name}
                          </td>
                          <td className="min-w-24 p-3">{p.price}</td>
                          {canManage && (
                            <td className="p-3">
                              <div className="flex gap-1">
                                <ProductEditor product={p}>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Editar: ${p.name}`}
                                    title="Editar produto"
                                  >
                                    <Pencil />
                                  </Button>
                                </ProductEditor>
                                <ConfirmAction
                                  title="Excluir produto?"
                                  description={`“${p.name}” será removido do catálogo, dos salvos e da comparação nesta demonstração.`}
                                  action="Excluir"
                                  onConfirm={() => {
                                    if (prototype.remove(p.id)) {
                                      favorites.remove(p.id);
                                      compare.remove(p.id);
                                      toast.success("Produto excluído");
                                    }
                                  }}
                                >
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Excluir: ${p.name}`}
                                    title="Excluir produto"
                                    className="text-destructive"
                                  >
                                    <Trash2 />
                                  </Button>
                                </ConfirmAction>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <section className="mt-7 border-t border-border pt-5">
                <h2 className="font-display text-xl text-bark">Produtos por categoria</h2>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {categories.map((category) => {
                    const count = products.filter((p) => p.category === category).length;
                    return (
                      <li key={category}>
                        <div className="mb-1 flex justify-between text-sm">
                          <label htmlFor={`categoria-${category}`}>{category}</label>
                          <span>{count}</span>
                        </div>
                        <meter
                          id={`categoria-${category}`}
                          className="w-full"
                          min={0}
                          max={Math.max(products.length, 1)}
                          value={count}
                        >
                          {count}
                        </meter>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </TabsContent>
            <TabsContent value="atividade" className="pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl text-bark">Atividade recente</h2>
                <Button variant="outline" disabled={unread === 0} onClick={prototype.markRead}>
                  Marcar todas como lidas
                </Button>
              </div>
              <ul className="mt-4 divide-y divide-border">
                {activity.map((item) => (
                  <li key={item.id} className="flex flex-wrap justify-between gap-2 py-4">
                    <div>
                      <p className="text-sm font-semibold text-bark">{item.text}</p>
                      <time dateTime={item.time} className="text-xs text-muted-foreground">
                        {new Date(item.time).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                    </div>
                    <span className="text-xs font-semibold text-leaf-deep">
                      {item.read ? "Lida" : "Não lida"}
                    </span>
                  </li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>
        </div>
      )}
      <aside className="mx-5 mb-6 border-t border-border pt-5">
        <h2 className="font-display text-xl text-bark">Dados da demonstração</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Os perfis e as alterações no catálogo são temporários. Salvos e comparação ficam neste
          navegador. Não informe dados pessoais sensíveis.
        </p>
        <ConfirmAction
          title="Reiniciar demonstração?"
          description="As alterações do catálogo serão descartadas, o acesso demonstrativo encerrado e as listas de salvos e comparação apagadas deste navegador."
          action="Reiniciar"
          onConfirm={() => {
            prototype.reset();
            favorites.clear();
            compare.clear();
            toast.success("Demonstração reiniciada");
          }}
        >
          <Button variant="outline" className="mt-3">
            Reiniciar demonstração
          </Button>
        </ConfirmAction>
      </aside>
    </AppShell>
  );
}
