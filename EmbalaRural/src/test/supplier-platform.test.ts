import { beforeEach, describe, expect, it } from "vitest";
import { PRICE_ON_REQUEST, products, suppliers } from "@/data/catalog";
import { prototype, validateSupplier } from "@/lib/prototype-store";
import { displayPrice } from "@/lib/catalog-tools";
import { filterSuppliers, supplierQuoteUrl } from "@/lib/supplier-tools";

const azevedo = suppliers.find((item) => item.id === "azevedo");
const packbio = suppliers.find((item) => item.id === "packbio");
const mope = suppliers.find((item) => item.id === "mope");
if (!azevedo || !packbio || !mope) throw new Error("Supplier fixtures missing");

beforeEach(() => prototype.reset());

describe("Confirmed supplier data", () => {
  it("keeps the confirmed contacts without placeholders", () => {
    expect(azevedo).toMatchObject({
      site: "https://azevedobiodegradaveis.com.br/",
      location: "São Paulo - SP",
      phone: "(11) 2093-6821",
      email: "contato@azevedobiodegradaveis.com.br",
      delivery: "Entrega para todo o Brasil.",
    });
    expect(packbio).toMatchObject({
      catalogUrl: "https://packbio.com.br/produtos/",
      contactUrl: "https://packbio.com.br/contato/",
      payment: "PIX ou boleto faturado, sujeito à análise de crédito.",
      shipping: "Envio em até 1 dia útil após a compra.",
    });
    expect(mope).toMatchObject({
      site: "https://mope.eco.br/",
      location: "Paulista - PE",
      whatsapp: "(81) 98716-4222",
      email: "comercial@mope.eco.br",
    });
  });

  it("filters suppliers by material and location", () => {
    expect(filterSuppliers(suppliers, { material: "PLA", location: "all" }).map((item) => item.id)).toEqual([
      "azevedo",
      "packbio",
    ]);
    expect(
      filterSuppliers(suppliers, { material: "all", location: "São Paulo - SP" }).map((item) => item.id),
    ).toEqual(["azevedo"]);
  });

  it("uses the confirmed Mope WhatsApp for quote requests", () => {
    expect(supplierQuoteUrl(mope)).toContain("https://wa.me/5581987164222");
    expect(supplierQuoteUrl(packbio)).toBe("https://packbio.com.br/contato/");
  });

  it("shows price on request unless a confirmed price exists", () => {
    expect(displayPrice("R$ —")).toBe(PRICE_ON_REQUEST);
    expect(displayPrice(" ")).toBe(PRICE_ON_REQUEST);
    expect(displayPrice("R$ 10,00")).toBe("R$ 10,00");
    expect(products.every((product) => displayPrice(product.price) === PRICE_ON_REQUEST)).toBe(true);
  });

  it("lets only the manager update supplier data temporarily", () => {
    prototype.enter("Visitante teste", "visitante");
    expect(prototype.saveSupplier({ ...azevedo, location: "Campinas - SP" })).toBe(
      "O perfil visitante não pode alterar fornecedores.",
    );
    prototype.exit();
    prototype.enter("Gestor teste", "gestor");
    expect(prototype.saveSupplier({ ...azevedo, location: "Campinas - SP" })).toBe(null);
    expect(prototype.getSnapshot().suppliers.find((item) => item.id === "azevedo")?.location).toBe(
      "Campinas - SP",
    );
    prototype.reset();
    expect(prototype.getSnapshot().suppliers.find((item) => item.id === "azevedo")?.location).toBe(
      "São Paulo - SP",
    );
  });

  it("rejects unconfirmed or malformed website addresses", () => {
    expect(validateSupplier({ ...azevedo, site: "site-incompleto" }, suppliers)).toBe(
      "Informe um site completo, começando com https://.",
    );
  });
});
