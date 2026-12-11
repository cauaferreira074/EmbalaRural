import { beforeEach, describe, expect, it } from "vitest";
import { products, type Product } from "@/data/catalog";
import { prototype, validateProduct } from "@/lib/prototype-store";
import { defaultFilters, filterProducts, readFilters, catalogCsv } from "@/lib/catalog-tools";
import { parseStoredIds } from "@/lib/store";

const first = products[0];
if (!first) throw new Error("Catalog fixture missing");
const fixture: Product = first;
beforeEach(() => prototype.reset());

describe("Demonstrative platform", () => {
  it("rejects duplicate names even with different accents and whitespace", () => {
    expect(
      validateProduct({ ...fixture, name: `  ${fixture.name.toUpperCase()}  ` }, products),
    ).toBe("Já existe um produto com esse nome.");
  });
  it("requires a product name", () => {
    expect(validateProduct({ ...fixture, name: " " }, products)).toBe(
      "Informe um nome de até 100 caracteres.",
    );
  });
  it("does not change products in the visitor demonstration", () => {
    prototype.enter("Visitante teste", "visitante");
    expect(prototype.save({ ...fixture, name: "Novo item" })).toBe(
      "O perfil visitante não pode alterar produtos.",
    );
    expect(prototype.remove(fixture.id)).toBe(false);
    expect(prototype.getSnapshot().products).toHaveLength(products.length);
  });
  it("creates, edits and removes a temporary product in the manager demonstration", () => {
    prototype.enter("Gestor teste", "gestor");
    expect(prototype.save({ ...fixture, name: "Produto de teste" })).toBe(null);
    const created = prototype.getSnapshot().products.find((p) => p.name === "Produto de teste");
    if (!created) throw new Error("Product not created");
    expect(prototype.save({ ...created, name: "Produto revisado" }, created.id)).toBe(null);
    expect(prototype.getSnapshot().products.find((p) => p.id === created.id)?.name).toBe(
      "Produto revisado",
    );
    expect(prototype.remove(created.id)).toBe(true);
    expect(prototype.getSnapshot().products.some((p) => p.id === created.id)).toBe(false);
  });
  it("ends the demo profile on exit", () => {
    prototype.enter("Gestor teste", "gestor");
    prototype.exit();
    expect(prototype.getSnapshot().session).toBe(null);
    expect(prototype.remove(fixture.id)).toBe(false);
  });
  it("combines supplier and characteristic filters", () => {
    const result = filterProducts(products, {
      ...defaultFilters,
      supplier: "azevedo",
      tag: "Com tampa",
    });
    expect(result.map((p) => p.id).sort()).toEqual([
      "bandeja-3div",
      "marmita-refeicao",
      "pote-sopa",
    ]);
  });
  it("searches characteristics and ignores accents", () => {
    expect(
      filterProducts(products, { ...defaultFilters, q: "biodegradavel" })
        .map((p) => p.id)
        .sort(),
    ).toEqual(["canudo-papel", "copo-mandioca", "pote-bambu", "pote-sopa"]);
  });
  it("validates incoming filter parameters", () => {
    expect(
      readFilters({
        category: "inexistente",
        supplier: "inexistente",
        order: "inexistente",
        q: 123,
      }),
    ).toEqual(defaultFilters);
  });
  it("neutralizes formulas in exported CSV and preserves quotes", () => {
    expect(catalogCsv([{ ...fixture, name: '=SUM(1;2) "teste"' }])).toContain(
      '"\'=SUM(1;2) ""teste"""',
    );
  });
  it("recovers malformed browser data and removes duplicate ids", () => {
    expect(parseStoredIds('{"bad":true}')).toEqual([]);
    expect(parseStoredIds('["a","a",null,2,"b","c"]', 2)).toEqual(["a", "b"]);
  });
});
