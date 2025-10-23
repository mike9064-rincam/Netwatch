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
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

export default function AlertsPage() {
  const { toast } = useToast();
  const [severityFilter, setSeverityFilter] = useState("all");

  const { data: alerts = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/alerts"],
  });

  const dismissMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest(`/api/alerts/${id}/dismiss`, "POST");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to dismiss alert",
        variant: "destructive",
      });
    },
  });

  const dismissAllMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/alerts/dismiss-all", "POST");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      toast({
        title: "Success",
        description: "All alerts dismissed",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to dismiss alerts",
        variant: "destructive",
      });
    },
  });

  const filteredAlerts = alerts.filter(
    (alert) => severityFilter === "all" || alert.severity === severityFilter
  );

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
          onClick={() => dismissAllMutation.mutate()}
          disabled={alerts.length === 0 || dismissAllMutation.isPending}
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

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded animate-pulse"></div>
          ))}
        </div>
      ) : filteredAlerts.length > 0 ? (
        <div className="space-y-3">
          {filteredAlerts.map((alert) => (
            <AlertItem
              key={alert.id}
              id={alert.id}
              severity={alert.severity}
              title={alert.title}
              message={alert.message}
              timestamp={
                alert.createdAt
                  ? formatDistanceToNow(new Date(alert.createdAt), {
                      addSuffix: true,
                    })
                  : ""
              }
              serviceName={alert.serviceName}
              onDismiss={() => dismissMutation.mutate(alert.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No alerts to display</p>
        </div>
      )}
    </div>
  );
}
