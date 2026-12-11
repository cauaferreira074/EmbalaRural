import { suppliers, type Supplier } from "@/data/catalog";
import { normalize } from "@/lib/prototype-store";

export type SupplierFilters = { material: string; location: string };
export const defaultSupplierFilters: SupplierFilters = { material: "all", location: "all" };

export function readSupplierFilters(
  input: Record<string, unknown>,
  items: Supplier[] = suppliers,
): SupplierFilters {
  const material = typeof input["material"] === "string" ? input["material"] : "all";
  const location = typeof input["location"] === "string" ? input["location"] : "all";
  return {
    material: items.some((item) => item.materials.includes(material)) ? material : "all",
    location: items.some((item) => item.location === location) ? location : "all",
  };
}

export function filterSuppliers(items: Supplier[], filters: SupplierFilters) {
  return items.filter(
    (item) =>
      (filters.material === "all" ||
        item.materials.some((material) => normalize(material) === normalize(filters.material))) &&
      (filters.location === "all" ||
        normalize(item.location ?? "") === normalize(filters.location)),
  );
}

export function supplierHost(site: string) {
  try {
    return new URL(site).hostname.replace(/^www\./, "");
  } catch {
    return site;
  }
}

export function supplierPhoneUrl(phone: string) {
  return `tel:+55${phone.replace(/\D/g, "")}`;
}

export function supplierQuoteUrl(supplier: Supplier) {
  if (supplier.contactUrl) return supplier.contactUrl;
  if (supplier.whatsapp) {
    const message = encodeURIComponent(
      `Olá! Conheci a ${supplier.name} pelo Embala Rural e gostaria de solicitar um orçamento.`,
    );
    return `https://wa.me/55${supplier.whatsapp.replace(/\D/g, "")}?text=${message}`;
  }
  if (supplier.email) {
    const subject = encodeURIComponent(`Solicitação de orçamento — ${supplier.name}`);
    return `mailto:${supplier.email}?subject=${subject}`;
  }
  return supplier.site;
}
