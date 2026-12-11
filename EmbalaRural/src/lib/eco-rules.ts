export const INITIAL_POINTS_PER_VALIDATED_PURCHASE = 10;
export const INITIAL_RECURRENCE_BONUS = 0;

export type RewardThreshold = {
  id: string;
  title: string;
  seals_required: number;
};

export function calculateBalance(amounts: number[]) {
  return amounts.reduce((total, amount) => total + amount, 0);
}

export function nextReward(balance: number, rewards: RewardThreshold[]) {
  return rewards
    .filter((reward) => reward.seals_required > balance)
    .sort((a, b) => a.seals_required - b.seals_required)[0] ?? null;
}

export function calculateUnitCost(packagePrice: number | null, packageQuantity: number | null) {
  if (packagePrice === null || packageQuantity === null || packageQuantity <= 0) return null;
  return packagePrice / packageQuantity;
}

export function formatSeals(value: number) {
  return `${new Intl.NumberFormat("pt-BR").format(value)} Eco Selos`;
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}
