import { AppSidebar } from "../AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AppSidebarExample() {
  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-[600px] w-full">
        <AppSidebar />
        <div className="flex-1 p-4">
          <h3 className="text-lg font-semibold">Main Content Area</h3>
          <p className="text-sm text-muted-foreground mt-2">
            The sidebar navigation is on the left.
          </p>
        </div>
      </div>
    </SidebarProvider>
  );
}
