import { Badge } from "@/components/ui/badge";
import { Circle } from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "up" | "down" | "degraded" | "checking";

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const statusConfig = {
  up: {
    label: "UP",
    className: "bg-success/10 text-success border-success/20",
    dotClassName: "fill-success text-success",
  },
  down: {
    label: "DOWN",
    className: "bg-destructive/10 text-destructive border-destructive/20",
    dotClassName: "fill-destructive text-destructive",
  },
  degraded: {
    label: "DEGRADED",
    className: "bg-warning/10 text-warning border-warning/20",
    dotClassName: "fill-warning text-warning",
  },
  checking: {
    label: "CHECKING",
    className: "bg-primary/10 text-primary border-primary/20",
    dotClassName: "fill-primary text-primary animate-pulse",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 font-mono text-xs", config.className, className)}
      data-testid={`badge-status-${status}`}
    >
      <Circle className={cn("h-2 w-2", config.dotClassName)} />
      {config.label}
    </Badge>
  );
}
