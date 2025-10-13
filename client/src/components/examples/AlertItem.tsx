import { AlertItem } from "../AlertItem";

export default function AlertItemExample() {
  return (
    <div className="p-4 max-w-2xl space-y-3">
      <AlertItem
        id="1"
        severity="critical"
        title="Service Down"
        message="Main website is not responding. Last successful check was 5 minutes ago."
        timestamp="2 minutes ago"
        serviceName="Main Website"
        onDismiss={() => console.log("Dismiss clicked")}
      />
      <AlertItem
        id="2"
        severity="warning"
        title="High Response Time"
        message="API response time is above 500ms threshold."
        timestamp="10 minutes ago"
        serviceName="REST API"
        onDismiss={() => console.log("Dismiss clicked")}
      />
      <AlertItem
        id="3"
        severity="info"
        title="Service Restored"
        message="Database connection has been restored successfully."
        timestamp="1 hour ago"
        serviceName="PostgreSQL"
      />
    </div>
  );
}
