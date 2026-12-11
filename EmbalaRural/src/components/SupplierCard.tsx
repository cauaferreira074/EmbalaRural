import { assetUrl } from "@/lib/asset-url";
import { Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Supplier } from "@/data/catalog";
import { supplierPhoneUrl } from "@/lib/supplier-tools";
import { SupplierActions } from "@/components/SupplierActions";

export function SupplierCard({ supplier: s, productCount }: { supplier: Supplier; productCount: number }) {
  return (
    <article className="flex h-full flex-col rounded-2xl bg-card p-4 shadow-soft">
      {s.coverImage && (
        <Link to="/fornecedores/$id" params={{ id: s.id }} className="mb-3 block overflow-hidden rounded-xl bg-cream">
          <img src={assetUrl(s.coverImage)} alt={`Produto ou identidade visual de ${s.name}`} loading="lazy" className="h-32 w-full object-cover" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
          {s.coverImageIllustrative && <span className="block px-2 py-1 text-[10px] text-muted-foreground">Imagem ilustrativa</span>}
        </Link>
      )}
      <Link
        to="/fornecedores/$id"
        params={{ id: s.id }}
        className="flex min-h-11 items-center gap-4"
        aria-label={`Ver detalhes de ${s.name}`}
      >
        <img src={assetUrl(s.logo)} alt="" className="h-16 w-16 shrink-0 rounded-xl object-contain" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = assetUrl("/image-placeholder.svg"); }} />
        <span>
          <span className="block font-display text-xl leading-tight text-bark">{s.name}</span>
          <span className="mt-1 block text-sm text-muted-foreground">
            {productCount} {productCount === 1 ? "produto relacionado" : "produtos relacionados"}
          </span>
        </span>
      </Link>
      <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-forest">
        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
        {s.location || "Localização não informada"}
      </p>
      <p className="mt-3 text-sm text-muted-foreground">{s.about}</p>
      <div className="mt-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-leaf-deep">Materiais</p>
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={`Materiais de ${s.name}`}>
          {s.materials.map((material) => (
            <li key={material} className="rounded-full bg-leaf/20 px-2.5 py-1 text-xs font-semibold text-forest">
              {material}
            </li>
          ))}
        </ul>
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        {s.phone && (
          <li>
            <a className="flex min-h-11 items-center gap-2 font-semibold text-forest" href={supplierPhoneUrl(s.phone)}>
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              {s.phone}
            </a>
          </li>
        )}
        {s.whatsapp && (
          <li className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
            <span>WhatsApp: {s.whatsapp}</span>
          </li>
        )}
        {s.email && (
          <li>
            <a className="flex min-h-11 items-center gap-2 break-all font-semibold text-forest" href={`mailto:${s.email}`}>
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              {s.email}
            </a>
          </li>
        )}
      </ul>
      <SupplierActions supplier={s} className="mt-auto pt-5" />
    </article>
  );
}
