import { Link } from "@tanstack/react-router";
import { BookOpen, ExternalLink, MessageSquareText } from "lucide-react";
import type { Supplier } from "@/data/catalog";
import { supplierQuoteUrl } from "@/lib/supplier-tools";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SupplierActions({
  supplier,
  detail = false,
  className,
}: {
  supplier: Supplier;
  detail?: boolean;
  className?: string;
}) {
  const quoteUrl = supplierQuoteUrl(supplier);
  const quoteOpensTab = quoteUrl.startsWith("http");
  const catalog = supplier.catalogUrl ? (
    <a
      href={supplier.catalogUrl}
      target="_blank"
      rel="noreferrer"
      aria-label={`Ver catálogo de ${supplier.name} (abre em nova aba)`}
    >
      <BookOpen />
      Ver catálogo
    </a>
  ) : detail ? (
    <a href="#produtos" aria-label={`Ver catálogo de ${supplier.name} nesta página`}>
      <BookOpen />
      Ver catálogo
    </a>
  ) : (
    <Link
      to="/fornecedores/$id"
      params={{ id: supplier.id }}
      hash="produtos"
      aria-label={`Ver catálogo de ${supplier.name}`}
    >
      <BookOpen />
      Ver catálogo
    </Link>
  );

  return (
    <div className={cn("grid gap-2", className)}>
      <Button asChild variant="outline" size="auto" className="w-full px-3 py-2.5">
        <a
          href={supplier.site}
          target="_blank"
          rel="noreferrer"
          aria-label={`Visitar site de ${supplier.name} (abre em nova aba)`}
        >
          <ExternalLink />
          Visitar site
        </a>
      </Button>
      <Button asChild variant="outline" size="auto" className="w-full px-3 py-2.5">
        {catalog}
      </Button>
      <Button asChild size="auto" className="w-full px-3 py-2.5">
        <a
          href={quoteUrl}
          {...(quoteOpensTab ? { target: "_blank", rel: "noreferrer" } : {})}
          aria-label={`Solicitar orçamento com ${supplier.name}${quoteOpensTab ? " (abre em nova aba)" : ""}`}
        >
          <MessageSquareText />
          Solicitar orçamento
        </a>
      </Button>
    </div>
  );
}
