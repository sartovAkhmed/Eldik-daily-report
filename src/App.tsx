import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { getLocations } from "./storage/storageService";
import type { DailyReport, Location } from "./types";
import { AppLayout } from "./components/AppLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { ReportsPage } from "./pages/ReportsPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { SplitBillPage } from "./pages/SplitBillPage";
import { HelpPage } from "./pages/HelpPage";

const App = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [currentReport, setCurrentReport] = useState<DailyReport | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);

  useEffect(() => {
    setLocations(getLocations());
  }, []);

  const handleReportSaved = (report: DailyReport) => {
    setCurrentReport(report);
    const location =
      locations.find((item) => item.id === report.locationId) ??
      getLocations().find((item) => item.id === report.locationId) ??
      null;
    setCurrentLocation(location);
  };

  const handleLocationsChange = (next: Location[]) => {
    setLocations(next);
  };

  return (
    <AppLayout>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              locations={locations}
              onLocationsChange={handleLocationsChange}
              onReportSaved={handleReportSaved}
              currentReport={currentReport}
              currentLocation={currentLocation}
            />
          }
        />
        <Route
          path="/reports"
          element={<ReportsPage locations={locations} />}
        />
        <Route
          path="/analytics"
          element={<AnalyticsPage locations={locations} />}
        />
        <Route path="/split" element={<SplitBillPage />} />
        <Route path="/help" element={<HelpPage />} />
      </Routes>
    </AppLayout>
  );
};

export default App;
