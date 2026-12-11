import { useState, type FormEvent } from "react";
import type { Supplier } from "@/data/catalog";
import { prototype } from "@/lib/prototype-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function SupplierForm({ supplier, onClose }: { supplier: Supplier; onClose: () => void }) {
  const [draft, setDraft] = useState<Supplier>({
    ...supplier,
    materials: [...supplier.materials],
    productTypes: [...supplier.productTypes],
  });
  const [materials, setMaterials] = useState(supplier.materials.join(", "));
  const [productTypes, setProductTypes] = useState(supplier.productTypes.join(", "));
  const [error, setError] = useState("");
  const update = <K extends keyof Supplier>(key: K, value: Supplier[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setError("");
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const message = prototype.saveSupplier({
      ...draft,
      materials: [...new Set(materials.split(",").map((value) => value.trim()).filter(Boolean))],
      productTypes: [...new Set(productTypes.split(",").map((value) => value.trim()).filter(Boolean))],
    });
    if (message) {
      setError(message);
      return;
    }
    toast.success("Fornecedor atualizado");
    onClose();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="fornecedor-nome">Nome *</Label>
        <Input id="fornecedor-nome" required maxLength={100} value={draft.name} onChange={(event) => update("name", event.target.value)} />
      </div>
      <div>
        <Label htmlFor="fornecedor-site">Site *</Label>
        <Input id="fornecedor-site" type="url" required maxLength={240} value={draft.site} onChange={(event) => update("site", event.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="fornecedor-catalogo">Endereço do catálogo</Label>
          <Input id="fornecedor-catalogo" type="url" maxLength={240} value={draft.catalogUrl ?? ""} onChange={(event) => update("catalogUrl", event.target.value)} />
        </div>
        <div>
          <Label htmlFor="fornecedor-contato">Página de contato</Label>
          <Input id="fornecedor-contato" type="url" maxLength={240} value={draft.contactUrl ?? ""} onChange={(event) => update("contactUrl", event.target.value)} />
        </div>
      </div>
      <div>
        <Label htmlFor="fornecedor-localizacao">Localização</Label>
        <Input id="fornecedor-localizacao" maxLength={80} value={draft.location ?? ""} onChange={(event) => update("location", event.target.value)} />
      </div>
      <div>
        <Label htmlFor="fornecedor-endereco">Endereço completo</Label>
        <Input id="fornecedor-endereco" maxLength={180} value={draft.address ?? ""} onChange={(event) => update("address", event.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="fornecedor-telefone">Telefone</Label>
          <Input id="fornecedor-telefone" type="tel" maxLength={30} value={draft.phone ?? ""} onChange={(event) => update("phone", event.target.value)} />
        </div>
        <div>
          <Label htmlFor="fornecedor-whatsapp">WhatsApp</Label>
          <Input id="fornecedor-whatsapp" type="tel" maxLength={30} value={draft.whatsapp ?? ""} onChange={(event) => update("whatsapp", event.target.value)} />
        </div>
      </div>
      <div>
        <Label htmlFor="fornecedor-email">E-mail</Label>
        <Input id="fornecedor-email" type="email" maxLength={120} value={draft.email ?? ""} onChange={(event) => update("email", event.target.value)} />
      </div>
      <div>
        <Label htmlFor="fornecedor-materiais">Materiais, separados por vírgula *</Label>
        <Input id="fornecedor-materiais" required maxLength={160} value={materials} onChange={(event) => { setMaterials(event.target.value); setError(""); }} />
      </div>
      <div>
        <Label htmlFor="fornecedor-tipos">Tipos de produtos, separados por vírgula</Label>
        <Input id="fornecedor-tipos" maxLength={160} value={productTypes} onChange={(event) => { setProductTypes(event.target.value); setError(""); }} />
      </div>
      <div>
        <Label htmlFor="fornecedor-sobre">Apresentação *</Label>
        <textarea id="fornecedor-sobre" required maxLength={240} className="form-select min-h-24" value={draft.about} onChange={(event) => update("about", event.target.value)} />
      </div>
      <div>
        <Label htmlFor="fornecedor-entrega">Entrega</Label>
        <Input id="fornecedor-entrega" maxLength={160} value={draft.delivery ?? ""} onChange={(event) => update("delivery", event.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="fornecedor-pagamento">Pagamento</Label>
          <Input id="fornecedor-pagamento" maxLength={160} value={draft.payment ?? ""} onChange={(event) => update("payment", event.target.value)} />
        </div>
        <div>
          <Label htmlFor="fornecedor-envio">Prazo de envio</Label>
          <Input id="fornecedor-envio" maxLength={160} value={draft.shipping ?? ""} onChange={(event) => update("shipping", event.target.value)} />
        </div>
      </div>
      <p className="text-sm text-muted-foreground">Preencha somente informações confirmadas. Deixe em branco o que não estiver disponível.</p>
      {error && <p role="alert" className="text-sm font-semibold text-destructive">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
        <Button type="submit">Salvar fornecedor</Button>
      </div>
    </form>
  );
}
