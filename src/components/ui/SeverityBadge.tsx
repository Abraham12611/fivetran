import { cn } from "@/lib/utils";
import type { AlertSeverity } from "@/types";

const severityConfig: Record<
  AlertSeverity,
  { bg: string; text: string; dot: string; label: string }
> = {
  critical: {
    bg: "bg-red-50",
    text: "text-red-700",
    dot: "bg-red-500",
    label: "CRITICAL",
  },
  high: {
    bg: "bg-orange-50",
    text: "text-orange-700",
    dot: "bg-orange-500",
    label: "HIGH",
  },
  medium: {
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    dot: "bg-yellow-500",
    label: "MEDIUM",
  },
  low: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    dot: "bg-blue-500",
    label: "LOW",
  },
};

interface SeverityBadgeProps {
  severity: AlertSeverity;
  showDot?: boolean;
  className?: string;
}

export default function SeverityBadge({
  severity,
  showDot = true,
  className,
}: SeverityBadgeProps) {
  const config = severityConfig[severity];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[5px] text-[11px] font-medium",
        config.bg,
        config.text,
        className
      )}
    >
      {showDot && (
        <span className={cn("w-1.5 h-1.5 rounded-full", config.dot)} />
      )}
      {config.label}
    </span>
  );
}
