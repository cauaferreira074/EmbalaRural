import { useSyncExternalStore } from "react";
import { toast } from "sonner";

export function parseStoredIds(raw: string | null, max = Infinity): string[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(value)
      ? [
          ...new Set(value.filter((id): id is string => typeof id === "string" && id.length > 0)),
        ].slice(0, max)
      : [];
  } catch {
    return [];
  }
}

function createListStore(key: string, max = Infinity) {
  let state: string[] = [];
  let loaded = false;
  const subs = new Set<() => void>();
  const load = () => {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try {
      state = parseStoredIds(localStorage.getItem(key), max);
    } catch {
      state = [];
    }
  };
  const set = (next: string[]) => {
    state = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      toast.warning(
        "Não foi possível guardar os dados neste navegador. Eles ficarão disponíveis apenas nesta sessão.",
      );
    }
    subs.forEach((f) => f());
  };
  const empty: string[] = [];
  return {
    use() {
      return useSyncExternalStore(
        (f) => {
          load();
          subs.add(f);
          f();
          return () => subs.delete(f);
        },
        () => {
          load();
          return state;
        },
        () => empty,
      );
    },
    /** Returns false when the list is full. */
    toggle(id: string) {
      load();
      if (state.includes(id)) {
        set(state.filter((x) => x !== id));
        return true;
      }
      if (state.length >= max) return false;
      set([...state, id]);
      return true;
    },
    clear() {
      set([]);
    },
    remove(id: string) {
      load();
      if (state.includes(id)) set(state.filter((item) => item !== id));
    },
  };
}

export const favorites = createListStore("er:favoritos");
export const compare = createListStore("er:comparar", 3);
