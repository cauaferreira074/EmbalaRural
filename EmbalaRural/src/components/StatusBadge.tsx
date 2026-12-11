import { CheckCircle2, Clock3, XCircle, PauseCircle } from "lucide-react";

const labels: Record<string, string> = {
  pending: "Em análise",
  approved: "Aprovado",
  rejected: "Rejeitado",
  draft: "Aguardando aprovação",
  suspended: "Suspenso",
  active: "Ativo",
  used: "Utilizado",
  expired: "Expirado",
  cancelled: "Cancelado",
  submitted: "Enviado",
  in_review: "Em análise",
  confirmed: "Confirmado",
  completed: "Concluído",
  not_participating: "Não participa",
};

export function StatusBadge({ status }: { status: string }) {
  const Icon = status === "approved" || status === "active" || status === "completed"
    ? CheckCircle2
    : status === "rejected" || status === "cancelled"
      ? XCircle
      : status === "suspended" || status === "expired"
        ? PauseCircle
        : Clock3;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground">
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {labels[status] ?? status}
    </span>
  );
}
