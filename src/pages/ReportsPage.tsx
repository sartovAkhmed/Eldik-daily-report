import { useEffect, useMemo, useState } from "react";
import type { DailyReport, Location } from "../types";
import { deleteReport, getAllReports } from "../storage/storageService";
import { formatCurrency } from "../utils/number";
import { buildReportText } from "../utils/reportText";

interface ReportsPageProps {
  locations: Location[];
}

type SortOrder = "newest" | "oldest";

export const ReportsPage = ({ locations }: ReportsPageProps) => {
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const refresh = () => {
    setReports(getAllReports());
  };

  useEffect(() => {
    refresh();
  }, []);

  const filteredReports = useMemo(() => {
    let list = [...reports];
    if (locationFilter !== "all") {
      list = list.filter((report) => report.locationId === locationFilter);
    }
    if (sortOrder === "oldest") {
      list = list.slice().sort((a, b) => a.date.localeCompare(b.date));
    }
    return list;
  }, [locationFilter, reports, sortOrder]);

  const summary = useMemo(() => {
    return filteredReports.reduce(
      (acc, report) => {
        acc.total += report.totalAmount;
        acc.net += report.netTotalAmount;
        acc.count += 1;
        return acc;
      },
      { total: 0, net: 0, count: 0 }
    );
  }, [filteredReports]);

  const handleCopy = (report: DailyReport) => {
    const location =
      locations.find((item) => item.id === report.locationId) ?? null;
    if (!location) {
      window.alert("Название точки не найдено. Сначала обновите список точек.");
      return;
    }
    const text = buildReportText(report, location);
    navigator.clipboard
      .writeText(text)
      .then(() =>
        window.alert(
          "Текст отчёта скопирован. Отправьте его вручную владельцу."
        )
      )
      .catch(() => window.alert("Не удалось скопировать текст."));
  };

  const handleDelete = (report: DailyReport) => {
    const confirmed = window.confirm(
      `Удалить отчёт за ${report.date} для точки ${
        locations.find((l) => l.id === report.locationId)?.name ??
        report.locationId
      }?`
    );
    if (!confirmed) {
      return;
    }
    deleteReport(report.id);
    refresh();
  };

  const handleExport = () => {
    const payload = JSON.stringify(reports, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `daily-reports-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card">
      <div className="reports-toolbar">
        <div>
          <h2 className="card-title">Сохранённые отчёты</h2>
          <p className="muted">
            История всех отчётов. Выберите точку, отсортируйте по дате,
            выгрузите или удалите ненужные записи.
          </p>
        </div>
        <div className="actions">
          <button
            className="button button--secondary"
            type="button"
            onClick={refresh}
          >
            Обновить список
          </button>
          <button
            className="button button--primary"
            type="button"
            onClick={handleExport}
            disabled={reports.length === 0}
          >
            Экспорт JSON
          </button>
        </div>
      </div>

      <div className="filters">
        <div className="field">
          <label htmlFor="locationFilter">Фильтр по точке</label>
          <select
            id="locationFilter"
            value={locationFilter}
            onChange={(event) => setLocationFilter(event.target.value)}
          >
            <option value="all">Все точки</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="sortOrder">Сортировка</label>
          <select
            id="sortOrder"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value as SortOrder)}
          >
            <option value="newest">Сначала новые</option>
            <option value="oldest">Сначала старые</option>
          </select>
        </div>
        <div className="summary-counters">
          <div className="summary-counter">
            <span>Отчётов</span>
            <strong>{summary.count}</strong>
          </div>
          <div className="summary-counter">
            <span>Общая выручка</span>
            <strong>{formatCurrency(summary.total)} сом</strong>
          </div>
          <div className="summary-counter">
            <span>Итого после возвратов</span>
            <strong>{formatCurrency(summary.net)} сом</strong>
          </div>
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <p className="muted">Пока нет отчётов для отображения.</p>
      ) : (
        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Точка</th>
                <th>Чеков</th>
                <th>Выручка</th>
                <th>С учётом возвратов</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((report) => {
                const location =
                  locations.find((item) => item.id === report.locationId) ??
                  null;
                return (
                  <tr key={report.id}>
                    <td>{report.date}</td>
                    <td>{location?.name ?? "—"}</td>
                    <td>{report.receiptsCount}</td>
                    <td>{formatCurrency(report.totalAmount)} сом</td>
                    <td>{formatCurrency(report.netTotalAmount)} сом</td>
                    <td className="table-actions">
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => handleCopy(report)}
                      >
                        Скопировать
                      </button>
                      <button
                        type="button"
                        className="link-button link-button--danger"
                        onClick={() => handleDelete(report)}
                      >
                        Удалить
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
