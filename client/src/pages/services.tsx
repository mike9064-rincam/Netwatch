import { ServiceCard } from "@/components/ServiceCard";
import { AddServiceDialog } from "@/components/AddServiceDialog";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  {
    id: "5",
    name: "Media Server",
    type: "server" as const,
    url: "192.168.1.101",
    status: "degraded" as const,
    responseTime: 450,
    uptime: 98.1,
    lastChecked: "1 minute ago",
  },
  {
    id: "6",
    name: "Backup Service",
    type: "api" as const,
    url: "https://backup.example.com",
    status: "checking" as const,
    responseTime: undefined,
    uptime: 99.2,
    lastChecked: "Just now",
  },
];

export default function ServicesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredServices = mockServices.filter((service) => {
    const matchesSearch =
      service.name.toLowerCase().includes(search.toLowerCase()) ||
      service.url.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || service.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Services</h1>
          <p className="text-muted-foreground mt-1">
            Manage and monitor all your services
          </p>
        </div>
        <AddServiceDialog onAdd={(service) => console.log("Add service:", service)} />
      </div>

      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-services"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]" data-testid="select-filter-status">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="up">Up</SelectItem>
            <SelectItem value="down">Down</SelectItem>
            <SelectItem value="degraded">Degraded</SelectItem>
            <SelectItem value="checking">Checking</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredServices.map((service) => (
          <ServiceCard
            key={service.id}
            {...service}
            onEdit={() => console.log("Edit", service.id)}
            onDelete={() => console.log("Delete", service.id)}
            onViewDetails={() => console.log("View details", service.id)}
          />
        ))}
      </div>

      {filteredServices.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No services found</p>
        </div>
      )}
    </div>
  );
}
