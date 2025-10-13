import { Card } from "@/components/ui/card";
import { StatusBadge } from "./StatusBadge";
import { Button } from "@/components/ui/button";
import { MoreVertical, Server, Globe, Database, Activity } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type ServiceType = "web" | "server" | "database" | "api";
type Status = "up" | "down" | "degraded" | "checking";

interface ServiceCardProps {
  id: string;
  name: string;
  type: ServiceType;
  url: string;
  status: Status;
  responseTime?: number;
  uptime?: number;
  lastChecked?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onViewDetails?: () => void;
  className?: string;
}

const typeIcons: Record<ServiceType, any> = {
  web: Globe,
  server: Server,
  database: Database,
  api: Activity,
};

export function ServiceCard({
  id,
  name,
  type,
  url,
  status,
  responseTime,
  uptime,
  lastChecked,
  onEdit,
  onDelete,
  onViewDetails,
  className,
}: ServiceCardProps) {
  const Icon = typeIcons[type];

  return (
    <Card
      className={cn("p-4 hover-elevate cursor-pointer", className)}
      onClick={onViewDetails}
      data-testid={`card-service-${id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="p-2 rounded-md bg-muted">
            <Icon className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base truncate" data-testid={`text-service-name-${id}`}>
              {name}
            </h3>
            <p className="text-sm text-muted-foreground truncate font-mono">{url}</p>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <StatusBadge status={status} />
              {responseTime !== undefined && (
                <span className="text-xs text-muted-foreground font-mono">
                  {responseTime}ms
                </span>
              )}
              {uptime !== undefined && (
                <span className="text-xs text-muted-foreground">
                  {uptime}% uptime
                </span>
              )}
            </div>
            {lastChecked && (
              <p className="text-xs text-muted-foreground mt-1">
                Last checked: {lastChecked}
              </p>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" data-testid={`button-service-menu-${id}`}>
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit?.(); }} data-testid={`button-edit-${id}`}>
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDelete?.(); }} className="text-destructive" data-testid={`button-delete-${id}`}>
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}
