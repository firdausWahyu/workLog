import { toDateKey } from "@/functions/calendar";

export const DAY_NAMES = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function dateToKey(date: Date): string {
  return toDateKey(date.getFullYear(), date.getMonth(), date.getDate());
}