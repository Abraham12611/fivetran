import { cn } from "@/lib/utils";

type Status = "completed" | "processing" | "failed" | "issue_detected" | "active" | "inactive";

const statusConfig: Record<Status, { text: string; label: string }> = {
  completed: { text: "text-green-600", label: "Completed" },
  processing: { text: "text-text-tertiary", label: "Processing" },
  failed: { text: "text-red-600", label: "Failed" },
  issue_detected: { text: "text-red-600", label: "Issue Detected" },
  active: { text: "text-green-600", label: "Active" },
  inactive: { text: "text-text-tertiary", label: "Inactive" },
};

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span className={cn("text-[12px] font-medium", config.text, className)}>
      {config.label}
    </span>
  );
}
