import { useSyncExternalStore } from "react";
import {
  products,
  suppliers,
  categories,
  PRICE_ON_REQUEST,
  type Product,
  type Supplier,
} from "@/data/catalog";

export type DemoRole = "gestor" | "visitante";
type DemoSession = { name: string; role: DemoRole };
type Activity = { id: number; text: string; read: boolean; time: string };
type Snapshot = {
  products: Product[];
  suppliers: Supplier[];
  session: DemoSession | null;
  activity: Activity[];
};
const initial: Snapshot = { products, suppliers, session: null, activity: [] };
let state = initial;
const listeners = new Set<() => void>();
let sequence = 0;
const publish = (next: Snapshot) => {
  state = next;
  listeners.forEach((listener) => listener());
};
const record = (text: string): Activity[] =>
  [{ id: ++sequence, text, read: false, time: new Date().toISOString() }, ...state.activity].slice(0, 50);
export const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();

export function validateProduct(product: Product, existing: Product[], editingId?: string) {
  if (!product.name.trim() || product.name.trim().length > 100)
    return "Informe um nome de até 100 caracteres.";
  if (!product.material.trim() || product.material.length > 80)
    return "Informe um material de até 80 caracteres.";
  if (!product.use.trim() || product.use.length > 120)
    return "Informe um uso de até 120 caracteres.";
  if (!suppliers.some((supplier) => supplier.id === product.supplierId))
    return "Selecione um fornecedor válido.";
  if (!product.price.trim() || product.price.length > 30)
    return `Informe um preço confirmado ou mantenha ${PRICE_ON_REQUEST}.`;
  if (!categories.includes(product.category)) return "Selecione uma categoria válida.";
  if (!products.some((item) => item.image === product.image))
    return "Selecione uma foto de referência válida.";
  if (product.tags.join(", ").length > 100) return "Use até 100 caracteres nas características.";
  if (existing.some((item) => item.id !== editingId && normalize(item.name) === normalize(product.name)))
    return "Já existe um produto com esse nome.";
  return null;
}

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

export function validateSupplier(supplier: Supplier, existing: Supplier[]) {
  if (!supplier.name.trim() || supplier.name.trim().length > 100)
    return "Informe um nome de fornecedor de até 100 caracteres.";
  if (existing.some((item) => item.id !== supplier.id && normalize(item.name) === normalize(supplier.name)))
    return "Já existe um fornecedor com esse nome.";
  if (!isHttpUrl(supplier.site)) return "Informe um site completo, começando com https://.";
  if (supplier.catalogUrl && !isHttpUrl(supplier.catalogUrl))
    return "Informe um endereço de catálogo completo, começando com https://.";
  if (supplier.contactUrl && !isHttpUrl(supplier.contactUrl))
    return "Informe um endereço de contato completo, começando com https://.";
  if ((supplier.location?.length ?? 0) > 80) return "Use até 80 caracteres na localização.";
  if ((supplier.phone?.length ?? 0) > 30 || (supplier.whatsapp?.length ?? 0) > 30)
    return "Use até 30 caracteres nos números de contato.";
  if (supplier.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supplier.email))
    return "Informe um e-mail válido ou deixe o campo em branco.";
  if (!supplier.about.trim() || supplier.about.length > 240)
    return "Informe uma apresentação de até 240 caracteres.";
  if (supplier.materials.length === 0 || supplier.materials.join(", ").length > 160)
    return "Informe materiais separados por vírgula, em até 160 caracteres.";
  if (supplier.productTypes.join(", ").length > 160)
    return "Use até 160 caracteres nos tipos de produtos.";
  if ([supplier.delivery, supplier.payment, supplier.shipping].some((value) => (value?.length ?? 0) > 160))
    return "Use até 160 caracteres em cada condição comercial.";
  return null;
}

export const prototype = {
  getSnapshot: () => state,
  use: () =>
    useSyncExternalStore(
      (listener) => {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
      () => state,
      () => initial,
    ),
  enter(name: string, role: DemoRole) {
    if (!name.trim() || name.trim().length > 60) return false;
    publish({ ...state, session: { name: name.trim(), role }, activity: record("Acesso demonstrativo iniciado") });
    return true;
  },
  exit() {
    publish({ ...state, session: null, activity: record("Acesso demonstrativo encerrado") });
  },
  save(product: Product, editingId?: string) {
    if (state.session?.role !== "gestor") return "O perfil visitante não pode alterar produtos.";
    if (editingId && !state.products.some((item) => item.id === editingId))
      return "Este produto não está mais disponível.";
    const error = validateProduct(product, state.products, editingId);
    if (error) return error;
    const item = {
      ...product,
      id: editingId ?? crypto.randomUUID(),
      name: product.name.trim(),
      material: product.material.trim(),
      use: product.use.trim(),
      price: product.price.trim(),
    };
    publish({
      ...state,
      products: editingId ? state.products.map((p) => (p.id === editingId ? item : p)) : [...state.products, item],
      activity: record(`${editingId ? "Produto atualizado" : "Produto cadastrado"}: ${item.name}`),
    });
    return null;
  },
  saveSupplier(supplier: Supplier) {
    if (state.session?.role !== "gestor") return "O perfil visitante não pode alterar fornecedores.";
    if (!state.suppliers.some((item) => item.id === supplier.id))
      return "Este fornecedor não está mais disponível.";
    const error = validateSupplier(supplier, state.suppliers);
    if (error) return error;
    const item: Supplier = {
      ...supplier,
      name: supplier.name.trim(),
      site: supplier.site.trim(),
      about: supplier.about.trim(),
      materials: supplier.materials.map((value) => value.trim()).filter(Boolean),
      productTypes: supplier.productTypes.map((value) => value.trim()).filter(Boolean),
    };
    publish({
      ...state,
      suppliers: state.suppliers.map((current) => (current.id === item.id ? item : current)),
      activity: record(`Fornecedor atualizado: ${item.name}`),
    });
    return null;
  },
  remove(id: string) {
    if (state.session?.role !== "gestor") return false;
    const item = state.products.find((p) => p.id === id);
    if (!item) return false;
    publish({
      ...state,
      products: state.products.filter((p) => p.id !== id),
      activity: record(`Produto excluído: ${item.name}`),
    });
    return true;
  },
  markRead() {
    publish({ ...state, activity: state.activity.map((item) => ({ ...item, read: true })) });
  },
  reset() {
    publish(initial);
  },
};
