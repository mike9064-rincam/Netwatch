import { ServiceCard } from "../ServiceCard";

export default function ServiceCardExample() {
  return (
    <div className="p-4 max-w-2xl">
      <ServiceCard
        id="1"
        name="Main Website"
        type="web"
        url="https://example.com"
        status="up"
        responseTime={89}
        uptime={99.9}
        lastChecked="2 minutes ago"
        onEdit={() => console.log("Edit clicked")}
        onDelete={() => console.log("Delete clicked")}
        onViewDetails={() => console.log("View details clicked")}
      />
    </div>
  );
}
