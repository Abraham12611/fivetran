import { cn } from "@/lib/utils";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  delta?: number;
  icon: PhosphorIcon;
}

export default function MetricCard({
  label,
  value,
  subtext,
  delta,
  icon: Icon,
}: MetricCardProps) {
  const isPositive = delta !== undefined && delta >= 0;

  return (
    <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5 flex-1 min-w-0">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[12px] text-text-tertiary">{label}</span>
        <Icon size={20} weight="regular" className="text-text-tertiary" />
      </div>
      <div className="text-[22px] font-semibold text-text-primary leading-tight tracking-[-0.01em]">
        {value}
      </div>
      {(delta !== undefined || subtext) && (
        <div className="mt-1 text-[12px] text-text-tertiary">
          {delta !== undefined && (
            <span className={cn(isPositive ? "text-green-600" : "text-red-500")}>
              {isPositive ? "↑" : "↓"} {Math.abs(delta)}
            </span>
          )}
          {subtext && <span> {subtext}</span>}
        </div>
      )}
    </div>
  );
}
