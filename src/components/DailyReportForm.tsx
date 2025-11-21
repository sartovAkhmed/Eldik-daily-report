import { FormEvent, useEffect, useMemo, useState } from "react";
import type { DailyReport, Location } from "../types";
import {
  addLocation,
  getDailyReport,
  saveDailyReport,
} from "../storage/storageService";
import { toNumber } from "../utils/number";
import { AddLocationDialog } from "./AddLocationDialog";

interface DailyReportFormProps {
  locations: Location[];
  onLocationsChange: (locations: Location[]) => void;
  onReportSaved: (report: DailyReport) => void;
}

const today = () => new Date().toISOString().slice(0, 10);

const initialFields = {
  receiptsCount: "0",
  cashAmount: "0",
  cardAmount: "0",
  qrAmount: "0",
  refundsAmount: "0",
  comment: "",
};

export const DailyReportForm = ({
  locations,
  onLocationsChange,
  onReportSaved,
}: DailyReportFormProps) => {
  const [selectedDate, setSelectedDate] = useState<string>(today());
  const [selectedLocationId, setSelectedLocationId] = useState<string>("");
  const [fields, setFields] = useState(initialFields);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [newLocationName, setNewLocationName] = useState("");
  const [isSaving, setSaving] = useState(false);

  const totalAmount = useMemo(() => {
    return (
      toNumber(fields.cashAmount) +
      toNumber(fields.cardAmount) +
      toNumber(fields.qrAmount)
    );
  }, [fields.cashAmount, fields.cardAmount, fields.qrAmount]);

  const netTotalAmount = useMemo(() => {
    return totalAmount - toNumber(fields.refundsAmount);
  }, [fields.refundsAmount, totalAmount]);

  const resetFields = () => {
    setFields(initialFields);
  };

  useEffect(() => {
    if (!selectedLocationId && locations.length > 0) {
      setSelectedLocationId(locations[0].id);
    }
  }, [locations, selectedLocationId]);

  useEffect(() => {
    if (!selectedLocationId) {
      resetFields();
      return;
    }

    const storedReport = getDailyReport(selectedLocationId, selectedDate);
    if (storedReport) {
      setFields({
        receiptsCount: storedReport.receiptsCount.toString(),
        cashAmount: storedReport.cashAmount.toString(),
        cardAmount: storedReport.cardAmount.toString(),
        qrAmount: storedReport.qrAmount.toString(),
        refundsAmount: storedReport.refundsAmount.toString(),
        comment: storedReport.comment,
      });
    } else {
      resetFields();
    }
  }, [selectedLocationId, selectedDate]);

  const handleInputChange = (name: keyof typeof fields, value: string) => {
    if (
      [
        "cashAmount",
        "cardAmount",
        "qrAmount",
        "refundsAmount",
        "receiptsCount",
      ].includes(name)
    ) {
      setFields((prev) => ({
        ...prev,
        [name]: value.replace(/[^\d.,-]/g, ""),
      }));
      return;
    }

    setFields((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedLocationId) {
      window.alert("Сначала добавьте и выберите точку.");
      return;
    }

    try {
      setSaving(true);
      const report = saveDailyReport({
        locationId: selectedLocationId,
        date: selectedDate,
        receiptsCount: toNumber(fields.receiptsCount),
        cashAmount: toNumber(fields.cashAmount),
        cardAmount: toNumber(fields.cardAmount),
        qrAmount: toNumber(fields.qrAmount),
        refundsAmount: toNumber(fields.refundsAmount),
        comment: fields.comment.trim(),
      });
      onReportSaved(report);
      window.alert("Отчёт сохранён");
    } catch (error) {
      console.error(error);
      window.alert("Не удалось сохранить отчёт. Попробуйте ещё раз.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddLocation = () => {
    setNewLocationName("");
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setNewLocationName("");
  };

  const submitLocation = () => {
    try {
      const location = addLocation(newLocationName);
      const nextLocations = [...locations, location].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
      onLocationsChange(nextLocations);
      setSelectedLocationId(location.id);
      closeDialog();
    } catch (error) {
      console.error(error);
      window.alert(
        error instanceof Error
          ? error.message
          : "Не удалось добавить точку. Попробуйте ещё раз."
      );
    }
  };

  return (
    <>
      <form className="form" onSubmit={handleSave}>
        <section className="form__section">
          <h3 className="form__section-title">Параметры отчёта</h3>
          <div className="field">
            <label htmlFor="reportDate">Дата</label>
            <input
              id="reportDate"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="locationSelect">Точка</label>
            <div className="inline-group">
              <select
                id="locationSelect"
                value={selectedLocationId}
                onChange={(event) => setSelectedLocationId(event.target.value)}
                style={{ flex: "1 1 auto" }}
              >
                {locations.length === 0 && <option value="">Нет точек</option>}
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="button button--secondary"
                onClick={handleAddLocation}
              >
                + Добавить
              </button>
            </div>
          </div>
        </section>

        <section className="form__section">
          <h3 className="form__section-title">Продажи</h3>
          <div className="field">
            <label htmlFor="receiptsCount">Количество чеков</label>
            <input
              id="receiptsCount"
              type="number"
              inputMode="numeric"
              min={0}
              value={fields.receiptsCount}
              onChange={(event) =>
                handleInputChange("receiptsCount", event.target.value)
              }
            />
          </div>
          <div className="inline-group">
            <div className="field">
              <label htmlFor="cashAmount">Наличные</label>
              <input
                id="cashAmount"
                type="number"
                inputMode="decimal"
                min={0}
                value={fields.cashAmount}
                onChange={(event) =>
                  handleInputChange("cashAmount", event.target.value)
                }
              />
            </div>
            <div className="field">
              <label htmlFor="cardAmount">Банковские карты</label>
              <input
                id="cardAmount"
                type="number"
                inputMode="decimal"
                min={0}
                value={fields.cardAmount}
                onChange={(event) =>
                  handleInputChange("cardAmount", event.target.value)
                }
              />
            </div>
            <div className="field">
              <label htmlFor="qrAmount">QR-платежи</label>
              <input
                id="qrAmount"
                type="number"
                inputMode="decimal"
                min={0}
                value={fields.qrAmount}
                onChange={(event) =>
                  handleInputChange("qrAmount", event.target.value)
                }
              />
            </div>
          </div>
        </section>

        <section className="form__section">
          <h3 className="form__section-title">Возвраты</h3>
          <div className="field">
            <label htmlFor="refundsAmount">Сумма возвратов</label>
            <input
              id="refundsAmount"
              type="number"
              inputMode="decimal"
              min={0}
              value={fields.refundsAmount}
              onChange={(event) =>
                handleInputChange("refundsAmount", event.target.value)
              }
            />
          </div>
        </section>

        <section className="form__section">
          <h3 className="form__section-title">Комментарий</h3>
          <div className="field">
            <label htmlFor="comment">Комментарий кассира</label>
            <textarea
              id="comment"
              value={fields.comment}
              onChange={(event) =>
                handleInputChange("comment", event.target.value)
              }
              placeholder="Дополнительная информация для владельца"
            />
          </div>
        </section>

        <div className="totals">
          <div className="totals__row">
            <span>Общая выручка</span>
            <span>{totalAmount.toLocaleString("ru-RU")} сом</span>
          </div>
          <div className="totals__row totals__row--net">
            <span>Итого с учётом возвратов</span>
            <span>{netTotalAmount.toLocaleString("ru-RU")} сом</span>
          </div>
        </div>

        <button
          type="submit"
          className="button button--primary"
          disabled={!selectedLocationId || isSaving}
        >
          {isSaving ? "Сохраняем..." : "Сохранить отчёт"}
        </button>
      </form>

      <AddLocationDialog
        open={isDialogOpen}
        value={newLocationName}
        onChange={setNewLocationName}
        onCancel={closeDialog}
        onSubmit={submitLocation}
      />
    </>
  );
};
