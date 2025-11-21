import { useEffect, useMemo, useState } from "react";
import type { DailyReport, Location } from "../types";
import { getAllReports } from "../storage/storageService";
import { formatCurrency } from "../utils/number";

interface AnalyticsPageProps {
  locations: Location[];
}

interface LocationTotals {
  location: Location;
  reports: DailyReport[];
  total: number;
  net: number;
  receipts: number;
}

export const AnalyticsPage = ({ locations }: AnalyticsPageProps) => {
  const [reports, setReports] = useState<DailyReport[]>([]);

  useEffect(() => {
    setReports(getAllReports());
  }, []);

  const totalsByLocation = useMemo<LocationTotals[]>(() => {
    return locations.map((location) => {
      const items = reports.filter(
        (report) => report.locationId === location.id
      );
      return {
        location,
        reports: items,
        total: items.reduce((sum, item) => sum + item.totalAmount, 0),
        net: items.reduce((sum, item) => sum + item.netTotalAmount, 0),
        receipts: items.reduce((sum, item) => sum + item.receiptsCount, 0),
      };
    });
  }, [locations, reports]);

  const topLocation = useMemo(() => {
    return totalsByLocation
      .filter((item) => item.reports.length > 0)
      .sort((a, b) => b.net - a.net)[0];
  }, [totalsByLocation]);

  const bestDay = useMemo(() => {
    if (reports.length === 0) {
      return null;
    }
    return [...reports].sort((a, b) => b.netTotalAmount - a.netTotalAmount)[0];
  }, [reports]);

  const totalRevenue = useMemo(
    () => reports.reduce((sum, report) => sum + report.netTotalAmount, 0),
    [reports]
  );

  const totalReceipts = useMemo(
    () => reports.reduce((sum, report) => sum + report.receiptsCount, 0),
    [reports]
  );

  const avgReceipt = totalReceipts
    ? Math.round((totalRevenue / totalReceipts) * 100) / 100
    : 0;

  return (
    <div className="card">
      <h2 className="card-title">Аналитика</h2>
      <p className="muted">
        Сводные данные по всем сохранённым отчётам. Анализ выполняется локально
        в браузере.
      </p>

      <div className="analytics-grid">
        <div className="analytics-card">
          <span>Общая выручка (net)</span>
          <strong>{formatCurrency(totalRevenue)} сом</strong>
        </div>
        <div className="analytics-card">
          <span>Всего чеков</span>
          <strong>{totalReceipts}</strong>
        </div>
        <div className="analytics-card">
          <span>Средний чек</span>
          <strong>{formatCurrency(avgReceipt)} сом</strong>
        </div>
        <div className="analytics-card">
          <span>Локаций с данными</span>
          <strong>
            {totalsByLocation.filter((item) => item.reports.length > 0).length}{" "}
            /{locations.length}
          </strong>
        </div>
      </div>

      {topLocation && (
        <div className="highlight-card">
          <h3>Лидер по итоговой выручке</h3>
          <p>
            <strong>{topLocation.location.name}</strong> —{" "}
            {formatCurrency(topLocation.net)} сом (после возвратов) за{" "}
            {topLocation.reports.length} отч.
          </p>
        </div>
      )}

      {bestDay && (
        <div className="highlight-card">
          <h3>Самый успешный день</h3>
          <p>
            {bestDay.date} •{" "}
            {
              locations.find((location) => location.id === bestDay.locationId)
                ?.name
            }{" "}
            — {formatCurrency(bestDay.netTotalAmount)} сом после возвратов.
          </p>
        </div>
      )}

      <h3 className="section-title">Разбивка по точкам</h3>
      {totalsByLocation.every((item) => item.reports.length === 0) ? (
        <p className="muted">Ещё нет данных для анализа.</p>
      ) : (
        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Точка</th>
                <th>Отчёты</th>
                <th>Выручка</th>
                <th>С учётом возвратов</th>
                <th>Чеков</th>
              </tr>
            </thead>
            <tbody>
              {totalsByLocation.map((item) => (
                <tr key={item.location.id}>
                  <td>{item.location.name}</td>
                  <td>{item.reports.length}</td>
                  <td>{formatCurrency(item.total)} сом</td>
                  <td>{formatCurrency(item.net)} сом</td>
                  <td>{item.receipts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
