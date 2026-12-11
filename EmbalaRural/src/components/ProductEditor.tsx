import { useState, type ReactNode } from "react";
import type { Product } from "@/data/catalog";
import { ProductForm } from "@/components/ProductForm";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export function ProductEditor({ children, product }: { children: ReactNode; product?: Product }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{product ? "Editar produto" : "Novo produto"}</DialogTitle>
          <DialogDescription>
            Dados de demonstração. Campos com * são obrigatórios.
          </DialogDescription>
        </DialogHeader>
        {open && <ProductForm {...(product ? { product } : {})} onClose={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
}
