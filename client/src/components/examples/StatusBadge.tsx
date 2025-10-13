import { StatusBadge } from "../StatusBadge";

export default function StatusBadgeExample() {
  return (
    <div className="flex gap-3 flex-wrap p-4">
      <StatusBadge status="up" />
      <StatusBadge status="down" />
      <StatusBadge status="degraded" />
      <StatusBadge status="checking" />
    </div>
  );
}
