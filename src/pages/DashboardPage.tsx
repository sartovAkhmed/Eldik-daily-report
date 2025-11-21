import type { DailyReport, Location } from "../types";
import { DailyReportForm } from "../components/DailyReportForm";
import { ReportTextPreview } from "../components/ReportTextPreview";

interface DashboardPageProps {
  locations: Location[];
  onLocationsChange: (next: Location[]) => void;
  onReportSaved: (report: DailyReport) => void;
  currentReport: DailyReport | null;
  currentLocation: Location | null;
}

export const DashboardPage = ({
  locations,
  onLocationsChange,
  onReportSaved,
  currentReport,
  currentLocation,
}: DashboardPageProps) => {
  return (
    <div className="layout">
      <div className="layout__column">
        <section className="card">
          <DailyReportForm
            locations={locations}
            onLocationsChange={onLocationsChange}
            onReportSaved={onReportSaved}
          />
        </section>
      </div>
      <div className="layout__column">
        <ReportTextPreview report={currentReport} location={currentLocation} />
      </div>
    </div>
  );
};
