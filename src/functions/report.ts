import { keyToDisplay, formatRupiah, minutesToHHMM, calcEarning, totalMinutes } from "@/functions/worklogs";
import { calcTax, inRange, monthRange, summarize, weekRange, yearRange, type Totals } from "@/functions/summary";
import type { WorkLog } from "@/types";

export interface ReportRow {
  date: string;
  minutes: number;
  earning: number;
  bonus: number;
  penalty: number;
}

export interface ReportData {
  rangeLabel: string;
  rows: ReportRow[];
  totals: Totals;
  tax: number;
  taxPercent: number;
}

interface Column {
  label: string;
  text: (row: ReportRow) => string;
  cell: (row: ReportRow) => string | number;
}

const COLUMN_ORDER = ["Jam", "Pendapatan", "Bonus", "Denda"];
const COLUMNS: Record<string, Column> = {
  Jam: { label: "Jam", text: (r) => minutesToHHMM(r.minutes), cell: (r) => minutesToHHMM(r.minutes) },
  Pendapatan: { label: "Pendapatan", text: (r) => formatRupiah(r.earning), cell: (r) => r.earning },
  Bonus: { label: "Bonus", text: (r) => formatRupiah(r.bonus), cell: (r) => r.bonus },
  Denda: { label: "Denda", text: (r) => formatRupiah(r.penalty), cell: (r) => r.penalty },
};

export function rangeForLabel(
  label: string,
  custom: [string, string] | null
): [string, string] | null {
  const now = new Date();
  switch (label) {
    case "Minggu ini":
      return weekRange(0);
    case "Minggu lalu":
      return weekRange(-1);
    case "Bulan ini":
      return monthRange(now.getFullYear(), now.getMonth());
    case "Bulan lalu": {
      const ref = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return monthRange(ref.getFullYear(), ref.getMonth());
    }
    case "Tahun ini":
      return yearRange(now.getFullYear());
    case "Custom":
      return custom;
    default:
      return null;
  }
}

export function buildReportData(
  logs: WorkLog[],
  range: [string, string],
  taxPercent: number
): ReportData {
  const inside = inRange(logs, range[0], range[1]);
  const byDate = new Map<string, ReportRow>();

  inside.forEach((log) => {
    const row = byDate.get(log.date) ?? {
      date: log.date,
      minutes: 0,
      earning: 0,
      bonus: 0,
      penalty: 0,
    };
    row.minutes += totalMinutes(log);
    row.earning += calcEarning(log);
    row.bonus += log.bonus;
    row.penalty += log.penalty;
    byDate.set(log.date, row);
  });

  const totals = summarize(inside);
  return {
    rangeLabel: `${keyToDisplay(range[0])} - ${keyToDisplay(range[1])}`,
    rows: Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date)),
    totals,
    tax: calcTax(totals.earning, taxPercent),
    taxPercent,
  };
}

function totalLines(data: ReportData, checked: string[]) {
  const lines: { label: string; text: string; value: string | number }[] = [];
  const add = (label: string, text: string, value: string | number) =>
    lines.push({ label, text, value });

  if (checked.includes("Total jam")) {
    add("Total jam", minutesToHHMM(data.totals.minutes), minutesToHHMM(data.totals.minutes));
  }
  if (checked.includes("Total pendapatan")) {
    add("Total pendapatan", formatRupiah(data.totals.earning), data.totals.earning);
  }
  if (checked.includes("Pajak")) {
    add(`Pajak (${data.taxPercent}%)`, formatRupiah(data.tax), data.tax);
  }
  if (checked.includes("Bonus")) {
    add("Total bonus", formatRupiah(data.totals.bonus), data.totals.bonus);
  }
  if (checked.includes("Denda")) {
    add("Total denda", formatRupiah(data.totals.penalty), data.totals.penalty);
  }
  return lines;
}

function selectedColumns(checked: string[]): Column[] {
  return COLUMN_ORDER.filter((name) => checked.includes(name)).map((name) => COLUMNS[name]);
}

export function buildReportText(title: string, data: ReportData, checked: string[]): string {
  const lines = [`LAPORAN KERJA - ${title}`, data.rangeLabel, ""];

  if (data.rows.length === 0) {
    lines.push("Tidak ada log pada rentang ini.");
    return lines.join("\n");
  }

  const cols = selectedColumns(checked);
  lines.push(["Tanggal", ...cols.map((c) => c.label)].join(" | "));
  data.rows.forEach((row) => {
    lines.push([keyToDisplay(row.date), ...cols.map((c) => c.text(row))].join(" | "));
  });

  const totals = totalLines(data, checked);
  if (totals.length > 0) {
    lines.push("");
    totals.forEach((t) => lines.push(`${t.label}: ${t.text}`));
  }
  return lines.join("\n");
}

export function buildReportRows(data: ReportData, checked: string[]): (string | number)[][] {
  const cols = selectedColumns(checked);
  const rows: (string | number)[][] = [["Tanggal", ...cols.map((c) => c.label)]];

  data.rows.forEach((row) => {
    rows.push([keyToDisplay(row.date), ...cols.map((c) => c.cell(row))]);
  });

  const totals = totalLines(data, checked);
  if (totals.length > 0) {
    rows.push([]);
    totals.forEach((t) => rows.push([t.label, t.value]));
  }
  return rows;
}