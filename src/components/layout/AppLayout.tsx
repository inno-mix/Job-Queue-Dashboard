import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import { ToastContainer } from "@/components/ui/Toast";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useUiStore } from "@/store/ui.store";

export default function AppLayout() {
  useWebSocket();
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <BottomNav />

      <main className="lg:pl-60 pb-16 lg:pb-0">
        <div className="px-4 py-6 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
