import { DashboardStats } from "@/components/DashboardStats";
import { ServiceCard } from "@/components/ServiceCard";
import { AddServiceDialog } from "@/components/AddServiceDialog";
import { useState } from "react";

// TODO: Remove mock data when implementing backend
const mockServices = [
  {
    id: "1",
    name: "Main Website",
    type: "web" as const,
    url: "https://example.com",
    status: "up" as const,
    responseTime: 89,
    uptime: 99.9,
    lastChecked: "2 minutes ago",
  },
  {
    id: "2",
    name: "REST API",
    type: "api" as const,
    url: "https://api.example.com",
    status: "up" as const,
    responseTime: 145,
    uptime: 99.5,
    lastChecked: "1 minute ago",
  },
  {
    id: "3",
    name: "PostgreSQL",
    type: "database" as const,
    url: "192.168.1.10:5432",
    status: "down" as const,
    responseTime: undefined,
    uptime: 95.2,
    lastChecked: "5 minutes ago",
  },
  {
    id: "4",
    name: "Home Server",
    type: "server" as const,
    url: "192.168.1.100",
    status: "up" as const,
    responseTime: 12,
    uptime: 99.8,
    lastChecked: "30 seconds ago",
  },
];

export default function DashboardPage() {
  const [services] = useState(mockServices);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Monitor all your services at a glance
          </p>
        </div>
        <AddServiceDialog onAdd={(service) => console.log("Add service:", service)} />
      </div>

      <DashboardStats
        totalServices={services.length}
        servicesUp={services.filter((s) => s.status === "up").length}
        avgResponseTime={120}
        activeAlerts={1}
      />

      <div>
        <h2 className="text-xl font-semibold mb-4">Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              {...service}
              onEdit={() => console.log("Edit", service.id)}
              onDelete={() => console.log("Delete", service.id)}
              onViewDetails={() => console.log("View details", service.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
