import { DashboardStats } from "@/components/DashboardStats";
import { ServiceCard } from "@/components/ServiceCard";
import { AddServiceDialog } from "@/components/AddServiceDialog";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import type { Service } from "@shared/schema";

export default function DashboardPage() {
  const { toast } = useToast();

  const { data: services = [], isLoading } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  const { data: alerts = [] } = useQuery({
    queryKey: ["/api/alerts"],
  });

  const addServiceMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("/api/services", "POST", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({
        title: "Success",
        description: "Service added successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add service",
        variant: "destructive",
      });
    },
  });

  const deleteServiceMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest(`/api/services/${id}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({
        title: "Success",
        description: "Service deleted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete service",
        variant: "destructive",
      });
    },
  });

  const servicesUp = services.filter((s) => s.status === "up").length;
  const avgResponseTime = services.length > 0
    ? Math.round(
        services.reduce((sum, s) => sum + (s.responseTime || 0), 0) / services.length
      )
    : 0;

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-48"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Monitor all your services at a glance
          </p>
        </div>
        <AddServiceDialog
          onAdd={(service) => addServiceMutation.mutate(service)}
        />
      </div>

      <DashboardStats
        totalServices={services.length}
        servicesUp={servicesUp}
        avgResponseTime={avgResponseTime}
        activeAlerts={alerts.length}
      />

      <div>
        <h2 className="text-xl font-semibold mb-4">Services</h2>
        {services.length === 0 ? (
          <div className="text-center py-12 border border-dashed rounded-lg">
            <p className="text-muted-foreground mb-4">
              No services configured yet
            </p>
            <AddServiceDialog
              onAdd={(service) => addServiceMutation.mutate(service)}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((service) => (
              <ServiceCard
                key={service.id}
                id={service.id}
                name={service.name}
                type={service.type as any}
                url={service.url}
                status={service.status as any}
                responseTime={service.responseTime || undefined}
                lastChecked={
                  service.lastChecked
                    ? formatDistanceToNow(new Date(service.lastChecked), {
                        addSuffix: true,
                      })
                    : undefined
                }
                onEdit={() => {
                  toast({ title: "Edit functionality coming soon" });
                }}
                onDelete={() => deleteServiceMutation.mutate(service.id)}
                onViewDetails={() => {
                  toast({ title: "Details view coming soon" });
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
