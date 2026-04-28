import { createBrowserRouter } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import DashboardPage from "./pages/Dashboard";
import AnalyticsPage from "./pages/Analytics";
import WorkersPage from "./pages/Workers";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "analytics", element: <AnalyticsPage /> },
      { path: "workers", element: <WorkersPage /> },
    ],
  },
]);

export default router;
