import { AlertItem } from "@/components/AlertItem";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CheckCheck } from "lucide-react";

// TODO: Remove mock data when implementing backend
const mockAlerts = [
  {
    id: "1",
    severity: "critical" as const,
    title: "Service Down",
    message: "PostgreSQL database is not responding. Last successful check was 5 minutes ago.",
    timestamp: "2 minutes ago",
    serviceName: "PostgreSQL",
  },
  {
    id: "2",
    severity: "warning" as const,
    title: "High Response Time",
    message: "Media Server response time is above 400ms threshold.",
    timestamp: "10 minutes ago",
    serviceName: "Media Server",
  },
  {
    id: "3",
    severity: "info" as const,
    title: "Service Restored",
    message: "Main Website connection has been restored successfully.",
    timestamp: "1 hour ago",
    serviceName: "Main Website",
  },
  {
    id: "4",
    severity: "warning" as const,
    title: "Certificate Expiring Soon",
    message: "SSL certificate for REST API will expire in 14 days.",
    timestamp: "2 hours ago",
    serviceName: "REST API",
  },
  {
    id: "5",
    severity: "info" as const,
    title: "Scheduled Maintenance",
    message: "Backup Service maintenance completed successfully.",
    timestamp: "3 hours ago",
    serviceName: "Backup Service",
  },
];

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(mockAlerts);
  const [severityFilter, setSeverityFilter] = useState("all");

  const filteredAlerts = alerts.filter(
    (alert) => severityFilter === "all" || alert.severity === severityFilter
  );

  const handleDismiss = (id: string) => {
    setAlerts(alerts.filter((alert) => alert.id !== id));
  };

  const handleDismissAll = () => {
    setAlerts([]);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Alerts</h1>
          <p className="text-muted-foreground mt-1">
            {alerts.length} {alerts.length === 1 ? 'alert' : 'alerts'} requiring attention
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleDismissAll}
          disabled={alerts.length === 0}
          data-testid="button-dismiss-all"
        >
          <CheckCheck className="h-4 w-4 mr-2" />
          Dismiss All
        </Button>
      </div>

      <div className="flex gap-4 items-center">
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-[180px]" data-testid="select-filter-severity">
            <SelectValue placeholder="Filter by severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severity</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="warning">Warning</SelectItem>
            <SelectItem value="info">Info</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {filteredAlerts.map((alert) => (
          <AlertItem
            key={alert.id}
            {...alert}
            onDismiss={() => handleDismiss(alert.id)}
          />
        ))}
      </div>

      {filteredAlerts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No alerts to display</p>
        </div>
      )}
    </div>
  );
}
