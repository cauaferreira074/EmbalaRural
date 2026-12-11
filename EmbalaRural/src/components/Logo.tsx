import { assetUrl } from "@/lib/asset-url";

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <img src={assetUrl("/images/logo-embala-rural.svg")} alt="" className="h-11 w-auto shrink-0" />
      <span className="font-display text-xl leading-tight text-bark">EMBALA RURAL</span>
    </div>
  );
}
