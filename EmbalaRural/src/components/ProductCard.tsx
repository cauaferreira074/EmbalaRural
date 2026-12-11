import { assetUrl } from "@/lib/asset-url";
import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { favorites } from "@/lib/store";
import { prototype } from "@/lib/prototype-store";
import { type Product } from "@/data/catalog";
import { Button } from "@/components/ui/button";

export function ProductCard({ p, masonry }: { p: Product; masonry?: boolean }) {
  const favs = favorites.use();
  const { suppliers } = prototype.use();
  const supplier = suppliers.find((item) => item.id === p.supplierId);
  const fav = favs.includes(p.id);
  return (
    <div className="group relative break-inside-avoid overflow-hidden rounded-2xl bg-card shadow-soft transition-shadow hover:shadow-lift">
      <Link to="/produto/$id" params={{ id: p.id }} className="block">
        <div className="overflow-hidden">
          <img src={assetUrl(p.image)} alt={p.name} loading="lazy"
            className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${masonry && p.tall ? "aspect-[3/4]" : "aspect-square"}`} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
        </div>
        {p.imageIllustrative && <p className="px-3 pt-1 text-[10px] font-medium text-muted-foreground">Imagem ilustrativa — não representa foto oficial do fornecedor</p>}
        <div className="px-3 pb-3 pt-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-leaf-deep">{p.category}</p>
          <p className="mt-0.5 text-sm font-bold leading-snug text-bark">{p.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{supplier?.name}</p>
          <p className="mt-2 text-sm font-bold text-forest">{p.price}</p>
          {p.packQuantity && p.unitPrice !== undefined && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {p.packQuantity.toLocaleString("pt-BR")} un. · R$ {p.unitPrice.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/un.
            </p>
          )}
        </div>
      </Link>
      <Button variant="unstyled" size="icon" onClick={() => favorites.toggle(p.id)} aria-label={`${fav ? "Remover dos salvos" : "Salvar"}: ${p.name}`} aria-pressed={fav}
        className="absolute right-2 top-2 rounded-full bg-cream text-forest transition-transform active:scale-90">
        <Heart className={`h-4 w-4 ${fav ? "fill-current text-heart" : ""}`} />
      </Button>
    </div>
  );
}
