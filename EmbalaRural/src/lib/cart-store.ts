import { useSyncExternalStore } from "react";
import { toast } from "sonner";

export type CartItem = { productId: string; quantity: number };

let items: CartItem[] = [];
let loaded = false;
const listeners = new Set<() => void>();
const empty: CartItem[] = [];

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw: unknown = JSON.parse(localStorage.getItem("er:carrinho") ?? "[]");
    if (Array.isArray(raw)) {
      items = raw
        .filter((item): item is CartItem => {
          if (!item || typeof item !== "object") return false;
          const candidate = item as Record<string, unknown>;
          return typeof candidate.productId === "string" && typeof candidate.quantity === "number";
        })
        .map((item) => ({ productId: item.productId, quantity: Math.max(1, Math.min(100000, Math.floor(item.quantity))) }));
    }
  } catch {
    items = [];
  }
}

function publish(next: CartItem[]) {
  items = next;
  try {
    localStorage.setItem("er:carrinho", JSON.stringify(next));
  } catch {
    toast.warning("O carrinho ficará disponível apenas nesta sessão.");
  }
  listeners.forEach((listener) => listener());
}

export const cart = {
  use() {
    return useSyncExternalStore(
      (listener) => {
        load();
        listeners.add(listener);
        listener();
        return () => listeners.delete(listener);
      },
      () => {
        load();
        return items;
      },
      () => empty,
    );
  },
  add(productId: string, quantity = 1) {
    load();
    const existing = items.find((item) => item.productId === productId);
    if (existing) {
      publish(items.map((item) => item.productId === productId ? { ...item, quantity: Math.min(100000, item.quantity + quantity) } : item));
    } else {
      publish([...items, { productId, quantity: Math.max(1, Math.min(100000, quantity)) }]);
    }
  },
  setQuantity(productId: string, quantity: number) {
    load();
    if (quantity <= 0) {
      publish(items.filter((item) => item.productId !== productId));
      return;
    }
    publish(items.map((item) => item.productId === productId ? { ...item, quantity: Math.min(100000, Math.floor(quantity)) } : item));
  },
  remove(productId: string) {
    load();
    publish(items.filter((item) => item.productId !== productId));
  },
  clear() {
    publish([]);
  },
};
