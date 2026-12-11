import { useState, type ReactNode } from "react";
import type { Supplier } from "@/data/catalog";
import { SupplierForm } from "@/components/SupplierForm";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export function SupplierEditor({ children, supplier }: { children: ReactNode; supplier: Supplier }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar fornecedor</DialogTitle>
          <DialogDescription>
            Atualização demonstrativa e temporária. Use somente dados confirmados; campos com * são obrigatórios.
          </DialogDescription>
        </DialogHeader>
        {open && <SupplierForm supplier={supplier} onClose={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
}
