import { useMemo } from "react";
import type { DailyReport, Location } from "../types";
import { buildReportText } from "../utils/reportText";

interface ReportTextPreviewProps {
  report: DailyReport | null;
  location: Location | null;
}

export const ReportTextPreview = ({
  report,
  location,
}: ReportTextPreviewProps) => {
  const reportText = useMemo(() => {
    if (!report || !location) {
      return "";
    }
    return buildReportText(report, location);
  }, [location, report]);

  const handleCopy = async () => {
    if (!reportText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(reportText);
      window.alert(
        "Текст скопирован. Вставьте его в Telegram/WhatsApp вручную."
      );
    } catch (error) {
      console.error(error);
      window.alert("Не удалось скопировать текст.");
    }
  };

  return (
    <section className="card">
      <h3 className="form__section-title">Текст отчёта</h3>
      {!reportText ? (
        <p className="report-placeholder">
          Здесь появится текст после сохранения отчёта.
        </p>
      ) : (
        <>
          <textarea className="report-textarea" value={reportText} readOnly />
          <div className="actions" style={{ marginTop: 12 }}>
            <button
              className="button button--secondary"
              type="button"
              onClick={handleCopy}
            >
              Скопировать текст
            </button>
          </div>
        </>
      )}
    </section>
  );
};
