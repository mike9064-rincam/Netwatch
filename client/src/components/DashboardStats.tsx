import { Card } from "@/components/ui/card";
import { Activity, Clock, AlertTriangle, Server } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  iconClassName?: string;
}

function StatCard({ title, value, subtitle, icon: Icon, iconClassName }: StatCardProps) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <h3 className="text-2xl font-bold mt-1" data-testid={`stat-${title.toLowerCase().replace(/\s/g, '-')}`}>{value}</h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        <div className={cn("p-2 rounded-md", iconClassName)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

interface DashboardStatsProps {
  totalServices?: number;
  servicesUp?: number;
  avgResponseTime?: number;
  activeAlerts?: number;
}

export function DashboardStats({
  totalServices = 12,
  servicesUp = 10,
  avgResponseTime = 145,
  activeAlerts = 2,
}: DashboardStatsProps) {
  const upPercentage = Math.round((servicesUp / totalServices) * 100);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Services"
        value={totalServices}
        subtitle={`${servicesUp} online`}
        icon={Server}
        iconClassName="bg-primary/10 text-primary"
      />
      <StatCard
        title="Uptime"
        value={`${upPercentage}%`}
        subtitle="Last 24 hours"
        icon={Activity}
        iconClassName="bg-success/10 text-success"
      />
      <StatCard
        title="Avg Response"
        value={`${avgResponseTime}ms`}
        subtitle="Across all services"
        icon={Clock}
        iconClassName="bg-muted text-muted-foreground"
      />
      <StatCard
        title="Active Alerts"
        value={activeAlerts}
        subtitle={activeAlerts > 0 ? "Requires attention" : "All clear"}
        icon={AlertTriangle}
        iconClassName={activeAlerts > 0 ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}
      />
    </div>
  );
}
