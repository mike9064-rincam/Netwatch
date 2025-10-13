import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Severity = "critical" | "warning" | "info";

interface AlertItemProps {
  id: string;
  severity: Severity;
  title: string;
  message: string;
  timestamp: string;
  serviceName?: string;
  onDismiss?: () => void;
  className?: string;
}

const severityConfig = {
  critical: {
    icon: AlertCircle,
    className: "border-l-4 border-l-destructive",
    badgeClassName: "bg-destructive/10 text-destructive",
    iconClassName: "text-destructive",
  },
  warning: {
    icon: AlertTriangle,
    className: "border-l-4 border-l-warning",
    badgeClassName: "bg-warning/10 text-warning",
    iconClassName: "text-warning",
  },
  info: {
    icon: Info,
    className: "border-l-4 border-l-primary",
    badgeClassName: "bg-primary/10 text-primary",
    iconClassName: "text-primary",
  },
};

export function AlertItem({
  id,
  severity,
  title,
  message,
  timestamp,
  serviceName,
  onDismiss,
  className,
}: AlertItemProps) {
  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <Card className={cn("p-4", config.className, className)} data-testid={`alert-${id}`}>
      <div className="flex items-start gap-3">
        <div className={cn("p-1", config.iconClassName)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="font-semibold text-sm" data-testid={`text-alert-title-${id}`}>{title}</h4>
            {onDismiss && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 -mt-1"
                onClick={onDismiss}
                data-testid={`button-dismiss-${id}`}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-2">{message}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={config.badgeClassName}>
              {severity.toUpperCase()}
            </Badge>
            {serviceName && (
              <span className="text-xs text-muted-foreground">{serviceName}</span>
            )}
            <span className="text-xs text-muted-foreground">{timestamp}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
