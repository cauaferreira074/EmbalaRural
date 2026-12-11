import { assetUrl } from "@/lib/asset-url";
import { useState, type FormEvent } from "react";
import { products, categories, PRICE_ON_REQUEST, type Product } from "@/data/catalog";
import { prototype } from "@/lib/prototype-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function ProductForm({ product, onClose }: { product?: Product; onClose: () => void }) {
  const { suppliers } = prototype.use();
  const [draft, setDraft] = useState<Product>(
    product ?? {
      id: "",
      name: "",
      category: "Refeições",
      material: "",
      use: "",
      price: PRICE_ON_REQUEST,
      supplierId: "azevedo",
      image: products[0]?.image ?? "",
      tags: [],
    },
  );
  const [tags, setTags] = useState(product?.tags.join(", ") ?? "");
  const [error, setError] = useState("");
  const update = <K extends keyof Product>(key: K, value: Product[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setError("");
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const message = prototype.save(
      {
        ...draft,
        tags: [
          ...new Set(
            tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
          ),
        ],
      },
      product?.id,
    );
    if (message) {
      setError(message);
      return;
    }
    toast.success(product ? "Produto atualizado" : "Produto cadastrado");
    onClose();
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="produto-nome">Nome *</Label>
        <Input
          id="produto-nome"
          required
          maxLength={100}
          value={draft.name}
          onChange={(e) => update("name", e.target.value)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="produto-categoria">Categoria *</Label>
          <select
            id="produto-categoria"
            className="form-select"
            value={draft.category}
            onChange={(e) => {
              const category = categories.find((c) => c === e.target.value);
              if (category) update("category", category);
            }}
          >
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="produto-fornecedor">Fornecedor *</Label>
          <select
            id="produto-fornecedor"
            className="form-select"
            value={draft.supplierId}
            onChange={(e) => update("supplierId", e.target.value)}
          >
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <Label htmlFor="produto-material">Material *</Label>
        <Input
          id="produto-material"
          required
          maxLength={80}
          value={draft.material}
          onChange={(e) => update("material", e.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="produto-uso">Uso *</Label>
        <Input
          id="produto-uso"
          required
          maxLength={120}
          value={draft.use}
          onChange={(e) => update("use", e.target.value)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="produto-preco">Preço *</Label>
          <Input
            id="produto-preco"
            required
            maxLength={30}
            value={draft.price}
            onChange={(e) => update("price", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="produto-tags">Características</Label>
          <Input
            id="produto-tags"
            maxLength={100}
            placeholder="Com tampa, Delivery"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="produto-imagem">Foto de referência *</Label>
        <select
          id="produto-imagem"
          className="form-select"
          value={draft.image}
          onChange={(e) => update("image", e.target.value)}
        >
          {products.map((item) => (
            <option key={item.id} value={item.image}>
              {item.name}
            </option>
          ))}
        </select>
        <img
          src={assetUrl(draft.image)}
          alt="Foto de referência selecionada"
          className="mt-3 h-24 w-24 rounded-lg object-cover" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit">Salvar produto</Button>
      </div>
    </form>
  );
}
