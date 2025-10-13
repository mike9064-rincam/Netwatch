import { DashboardStats } from "../DashboardStats";

export default function DashboardStatsExample() {
  return (
    <div className="p-4">
      <DashboardStats
        totalServices={12}
        servicesUp={10}
        avgResponseTime={145}
        activeAlerts={2}
      />
    </div>
  );
}
