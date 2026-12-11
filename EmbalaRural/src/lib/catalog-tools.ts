import {
  type Category,
  type Product,
  type Supplier,
  suppliers,
  categories,
  PRICE_ON_REQUEST,
} from "@/data/catalog";
import { normalize } from "@/lib/prototype-store";

export type SearchFilters = {
  q: string;
  category: Category | "all";
  supplier: string;
  material: string;
  tag: string;
  order: "az" | "za";
};
export const defaultFilters: SearchFilters = {
  q: "",
  category: "all",
  supplier: "all",
  material: "all",
  tag: "all",
  order: "az",
};
export const readFilters = (input: Record<string, unknown>): SearchFilters => ({
  q: typeof input["q"] === "string" ? input["q"].slice(0, 100) : "",
  category: categories.find((category) => category === input["category"]) ?? "all",
  supplier:
    suppliers.some((supplier) => supplier.id === input["supplier"]) && typeof input["supplier"] === "string"
      ? input["supplier"]
      : "all",
  material: typeof input["material"] === "string" ? input["material"].slice(0, 80) : "all",
  tag: typeof input["tag"] === "string" ? input["tag"].slice(0, 80) : "all",
  order: input["order"] === "za" ? "za" : "az",
});
export function filterProducts(items: Product[], filters: SearchFilters, supplierList: Supplier[] = suppliers) {
  const query = normalize(filters.q);
  return items
    .filter(
      (p) =>
        (filters.category === "all" || filters.category === p.category) &&
        (filters.supplier === "all" || filters.supplier === p.supplierId) &&
        (filters.material === "all" || filters.material === p.material) &&
        (filters.tag === "all" || p.tags.includes(filters.tag)) &&
        (!query ||
          normalize([
            p.name,
            p.material,
            p.use,
            p.category,
            ...p.tags,
            supplierList.find((s) => s.id === p.supplierId)?.name ?? "",
          ].join(" ")).includes(query)),
    )
    .sort((a, b) => (filters.order === "az" ? 1 : -1) * a.name.localeCompare(b.name, "pt-BR"));
}

export function displayPrice(value: string) {
  const price = value.trim();
  return !price || price === "R$ —" ? PRICE_ON_REQUEST : price;
}

const escapeCell = (value: string) =>
  `"${(/^(\s*[=+\-@]|[\t\r])/.test(value) ? "'" : "") + value.replaceAll('"', '""')}"`;
export function catalogCsv(items: Product[], supplierList: Supplier[] = suppliers) {
  return (
    "\uFEFF" +
    [
      ["Produto", "Categoria", "Material", "Uso", "Preço", "Fornecedor", "Características"],
      ...items.map((p) => [
        p.name,
        p.category,
        p.material,
        p.use,
        displayPrice(p.price),
        supplierList.find((s) => s.id === p.supplierId)?.name ?? "",
        p.tags.join(", "),
      ]),
    ]
      .map((row) => row.map(escapeCell).join(";"))
      .join("\r\n")
  );
}
export function downloadCatalog(items: Product[], filename: string, supplierList: Supplier[] = suppliers) {
  const url = URL.createObjectURL(
    new Blob([catalogCsv(items, supplierList)], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
