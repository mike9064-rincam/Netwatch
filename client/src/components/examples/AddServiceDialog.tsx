import { AddServiceDialog } from "../AddServiceDialog";

export default function AddServiceDialogExample() {
  return (
    <div className="p-4">
      <AddServiceDialog
        onAdd={(service) => console.log("Add service:", service)}
      />
    </div>
  );
}
