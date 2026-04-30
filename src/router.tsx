import { createBrowserRouter } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import DashboardPage from "./pages/Dashboard";
import AnalyticsPage from "./pages/Analytics";
import WorkersPage from "./pages/Workers";
import DocumentsPage from "./pages/Documents";
import AiJobsPage from "./pages/AiJobs";
import AiOpsPage from "./pages/AiOps";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "analytics", element: <AnalyticsPage /> },
      { path: "workers", element: <WorkersPage /> },
      { path: "documents", element: <DocumentsPage /> },
      { path: "ai", element: <AiJobsPage /> },
      { path: "ai-ops", element: <AiOpsPage /> },
    ],
  },
]);

export default router;
