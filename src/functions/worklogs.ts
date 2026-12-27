import AsyncStorage from "@react-native-async-storage/async-storage";
import "react-native-get-random-values";
import { toDateKey } from "@/functions/calendar";
import type { AddLogForm, WorkJob, WorkLog } from "@/types";

const MAX_RANGE_DAYS = 31;
const storageKey = (userId: string) => `worklogs:${userId}`;

export async function loadLogs(userId: string): Promise<WorkLog[]> {
  const raw = await AsyncStorage.getItem(storageKey(userId));
  return raw ? (JSON.parse(raw) as WorkLog[]) : [];
}

export async function saveLogs(userId: string, logs: WorkLog[]): Promise<void> {
  await AsyncStorage.setItem(storageKey(userId), JSON.stringify(logs));
}

export function formatDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${date.getFullYear()}`;
}

export function parseDate(text: string): Date | null {
  const match = text.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);

  const valid =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  return valid ? date : null;
}

export function parseDuration(text: string): number | null {
  const clean = text.replace(/\s/g, "");

  const match = clean.match(/^(\d{1,2}):(\d{1,2})$/);
  if (match) {
    const minutes = Number(match[2]);
    const total = Number(match[1]) * 60 + minutes;
    return minutes < 60 && total <= 1440 ? total : null;
  }

  if (/^\d{1,2}$/.test(clean)) {
    const total = Number(clean) * 60;
    return total <= 1440 ? total : null;
  }
  return null;
}

export function parseMoney(text: string): number {
  return Number(text.replace(/\D/g, "")) || 0;
}

export function parseDecimal(text: string): number | null {
  const normalized = text.trim().replace(",", ".");
  if (!/^(?:\d+|\d*\.\d+)$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function eachDay(start: Date, end: Date): Date[] {
  const days: Date[] = [];
  for (
    let d = new Date(start);
    d <= end;
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)
  ) {
    days.push(d);
  }
  return days;
}

function generateId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function buildLogs(form: AddLogForm): WorkLog[] {
  const start = parseDate(form.startDate);
  if (!start) throw new Error("Tanggal tidak valid. Gunakan format DD/MM/YYYY");

  let end = start;
  if (form.multiDay) {
    const parsedEnd = parseDate(form.endDate);
    if (!parsedEnd) throw new Error("Tanggal akhir tidak valid. Gunakan format DD/MM/YYYY");
    if (parsedEnd < start) throw new Error("Tanggal akhir tidak boleh sebelum tanggal awal");
    end = parsedEnd;
  }

  const span = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  if (span > MAX_RANGE_DAYS) throw new Error(`Maksimal ${MAX_RANGE_DAYS} hari sekaligus`);

  const jobs: WorkJob[] = [];
  form.jobs.forEach((job, index) => {
    const method = job.calculationMethod ?? "time";
    if (
      (method === "time" && job.duration.trim() === "" && job.rate.trim() === "") ||
      (method === "quantity" && job.quantity.trim() === "" && job.rate.trim() === "")
    ) return;

    const name = job.name.trim() || `Pekerjaan ${index + 1}`;
    const rate = parseMoney(job.rate);
    if (method === "time") {
      const unit = job.unit === "menit" ? "menit" : "jam";
      const minutes =
        unit === "menit"
          ? parseDecimal(job.duration)
          : parseDuration(job.duration);
      if (
        minutes === null ||
        minutes <= 0 ||
        (unit === "jam" && minutes > 1440)
      ) {
        throw new Error(
          unit === "menit"
            ? `Durasi ${name} tidak valid`
            : `Durasi ${name} tidak valid (contoh: 08:30)`,
        );
      }
      const normalizedMinutes = unit === "menit" ? Math.round(minutes) : minutes;
      const quantity = unit === "menit" ? normalizedMinutes : normalizedMinutes / 60;
      jobs.push({
        name,
        minutes: normalizedMinutes,
        rate,
        calculationMethod: "time",
        unit,
        quantity,
        earning: quantity * rate,
      });
    } else {
      const quantity = parseDecimal(job.quantity);
      const unit = job.unit?.trim();
      if (quantity === null || quantity <= 0) {
        throw new Error(`Kuantitas ${name} tidak valid`);
      }
      if (!unit) throw new Error(`Satuan ${name} belum dipilih`);
      jobs.push({
        name,
        minutes: 0,
        rate,
        calculationMethod: "quantity",
        unit,
        quantity,
        earning: quantity * rate,
      });
    }
  });
  if (jobs.length === 0) throw new Error("Isi minimal satu pekerjaan");

  const now = new Date().toISOString();
  return eachDay(start, end).map((day) => ({
    id: generateId(),
    date: toDateKey(day.getFullYear(), day.getMonth(), day.getDate()),
    jobs,
    bonus: parseMoney(form.bonus),
    penalty: parseMoney(form.penalty),
    note: form.note.trim(),
    color: form.color,
    location: form.location,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  }));
}
  export function keyToDisplay(key: string): string {
  const [year, month, day] = key.split("-");
  return `${day}/${month}/${year}`;
}

export function minutesToHHMM(minutes: number): string {
  const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mm = String(minutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function totalMinutes(log: WorkLog): number {
  return log.jobs.reduce((sum, job) => sum + job.minutes, 0);
}

export function calcEarning(log: WorkLog): number {
  const work = log.jobs.reduce(
    (sum, job) => {
      if (job.calculationMethod === "quantity") {
        return sum + (job.quantity ?? 0) * job.rate;
      }
      if (job.unit === "menit") {
        return sum + job.minutes * job.rate;
      }
      // Legacy jobs and older time entries are interpreted as hours.
      return sum + (job.minutes / 60) * job.rate;
    },
    0
  );
  return Math.round(work + log.bonus - log.penalty);
}

export function formatRupiah(value: number): string {
  const sign = value < 0 ? "-" : "";
  const digits = String(Math.abs(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}Rp ${digits}`;
}