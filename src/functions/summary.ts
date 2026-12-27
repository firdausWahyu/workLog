import { dateToKey, toDateKey } from "@/functions/calendar";
import { calcEarning, totalMinutes } from "@/functions/worklogs";
import type { WorkLog } from "@/types";

export interface Totals {
  days: number;
  minutes: number;
  earning: number;
  bonus: number;
  penalty: number;
}

export function inRange(logs: WorkLog[], startKey: string, endKey: string): WorkLog[] {
  return logs.filter(
    (log) => log.deletedAt === null && log.date >= startKey && log.date <= endKey
  );
}

export function summarize(logs: WorkLog[]): Totals {
  return {
    days: new Set(logs.map((log) => log.date)).size,
    minutes: logs.reduce((sum, log) => sum + totalMinutes(log), 0),
    earning: logs.reduce((sum, log) => sum + calcEarning(log), 0),
    bonus: logs.reduce((sum, log) => sum + log.bonus, 0),
    penalty: logs.reduce((sum, log) => sum + log.penalty, 0),
  };
}

export function calcTax(earning: number, percent: number): number {
  return Math.max(0, Math.round((earning * percent) / 100));
}

export function monthRange(year: number, month: number): [string, string] {
  const last = new Date(year, month + 1, 0).getDate();
  return [toDateKey(year, month, 1), toDateKey(year, month, last)];
}

export function yearRange(year: number): [string, string] {
  return [`${year}-01-01`, `${year}-12-31`];
}

export function weekRange(offsetWeeks: number): [string, string] {
  const now = new Date();
  const sinceMonday = (now.getDay() + 6) % 7;
  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - sinceMonday + offsetWeeks * 7
  );
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  return [dateToKey(monday), dateToKey(sunday)];
}