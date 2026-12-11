import { Button } from "@/components/ui/button";

export function Chips<T extends string>({ items = [], value, onChange, dark }: { items?: T[]; value: T | null; onChange: (v: T | null) => void; dark?: boolean }) {
  const base = "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors";
  const off = dark ? "bg-cream/10 text-cream" : "bg-card text-bark shadow-soft";
  const on = dark ? "bg-cream text-forest" : "bg-forest text-cream";
  return (
    <div role="group" aria-label="Filtrar por categoria" className="flex gap-2 overflow-x-auto px-5 py-2">
      <Button variant="unstyled" size="auto" aria-pressed={value === null} className={`${base} ${value === null ? on : off}`} onClick={() => onChange(null)}>Todos</Button>
      {items.map((i) => (
        <Button variant="unstyled" size="auto" key={i} aria-pressed={value === i} className={`${base} ${value === i ? on : off}`} onClick={() => onChange(value === i ? null : i)}>{i}</Button>
      ))}
    </div>
  );
}
