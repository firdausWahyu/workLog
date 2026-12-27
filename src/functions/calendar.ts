import { MONTH_NAMES } from "@/constants/calendar";

export function getMonthCells(year: number, month: number): (number | null)[] {
  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7;

  const totalDays = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [];

  for (let i = 0; i < firstDayIndex; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day++) {
    cells.push(day);
  }

  return cells;
}

export function toDateKey(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

export function formatKeyLong(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  return `${day} ${MONTH_NAMES[month - 1]} ${year}`;
}

export function dateToKey(date: Date): string {
  return toDateKey(date.getFullYear(), date.getMonth(), date.getDate());
}