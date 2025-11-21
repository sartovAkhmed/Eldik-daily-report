import type { DailyReport, DailyReportInput, Location } from "../types";

const LOCATIONS_KEY = "locations";
const REPORTS_KEY = "dailyReports";

const safeJsonParse = <T>(value: string | null, fallback: T): T => {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch (error) {
    console.warn("Ошибка чтения данных из localStorage:", error);
    return fallback;
  }
};

const persist = <T>(key: string, payload: T) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch (error) {
    console.error("Не удалось сохранить данные в localStorage:", error);
    throw error;
  }
};

const generateId = (prefix: string) => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

export const getLocations = (): Location[] => {
  const list = safeJsonParse<Location[]>(
    localStorage.getItem(LOCATIONS_KEY),
    []
  );
  return list.sort((a, b) => a.name.localeCompare(b.name));
};

export const addLocation = (name: string): Location => {
  const trimmed = name.trim();
  if (!trimmed) {
    throw new Error("Название точки не может быть пустым");
  }

  const locations = safeJsonParse<Location[]>(
    localStorage.getItem(LOCATIONS_KEY),
    []
  );

  const newLocation: Location = {
    id: generateId("loc"),
    name: trimmed,
    createdAt: new Date().toISOString(),
  };

  const updated = [...locations, newLocation];
  persist(LOCATIONS_KEY, updated);
  return newLocation;
};

const readReports = (): DailyReport[] => {
  return safeJsonParse<DailyReport[]>(localStorage.getItem(REPORTS_KEY), []);
};

const writeReports = (reports: DailyReport[]) => {
  persist(REPORTS_KEY, reports);
};

export const getAllReports = (): DailyReport[] => {
  return readReports().sort((a, b) => b.date.localeCompare(a.date));
};

export const getDailyReport = (
  locationId: string,
  date: string
): DailyReport | null => {
  const reports = readReports();
  return (
    reports.find(
      (report) => report.locationId === locationId && report.date === date
    ) ?? null
  );
};

export const saveDailyReport = (payload: DailyReportInput): DailyReport => {
  const now = new Date().toISOString();
  const totalAmount =
    payload.cashAmount + payload.cardAmount + payload.qrAmount;
  const netTotalAmount = totalAmount - payload.refundsAmount;

  const reports = readReports();
  const existingIndex = reports.findIndex(
    (report) =>
      report.locationId === payload.locationId && report.date === payload.date
  );

  if (existingIndex >= 0) {
    const updatedReport: DailyReport = {
      ...reports[existingIndex],
      ...payload,
      totalAmount,
      netTotalAmount,
      updatedAt: now,
    };
    reports[existingIndex] = updatedReport;
    writeReports(reports);
    return updatedReport;
  }

  const newReport: DailyReport = {
    id: generateId("report"),
    createdAt: now,
    updatedAt: now,
    ...payload,
    totalAmount,
    netTotalAmount,
  };

  reports.push(newReport);
  writeReports(reports);
  return newReport;
};

export const deleteReport = (reportId: string) => {
  const reports = readReports();
  const filtered = reports.filter((report) => report.id !== reportId);
  writeReports(filtered);
};
