// Warna umum aplikasi
export const LIGHT_COLORS = {

  background: "#F8FAFC",
  card: "#FFFFFF",
  border: "#E2E8F0",
  text: "#0F172A",
  textMuted: "#64748B",
  primary: "#4F46E5",
  white: "#FFFFFF",
  play: "#10B981",
  pause: "#F59E0B",
  stop: "#EF4444",

} as const;

export type ThemeColors = { [K in keyof typeof LIGHT_COLORS]: string };

export const DARK_COLORS: ThemeColors = {
  background: "#0F172A",
  card: "#1E293B",
  border: "#334155",
  text: "#F1F5F9",
  textMuted: "#94A3B8",
  primary: "#6366F1",
  white: "#FFFFFF",
  play: "#10B981",
  pause: "#F59E0B",
  stop: "#EF4444",
};

// Warna tombol menu 
export const MENU_COLORS = {
  summary: "#0EA5E9",
  report: "#10B981",
  settings: "#64748B",
} as const;

// Pilihan warna untuk  tanggal
export const LOG_COLORS = [
  "#4F46E5",
  "#EC4899",
  "#F59E0B",
  "#10B981",
  "#0EA5E9",
  "#8B5CF6",
  "#EF4444",
];

// Warna kartu statistik
export const STAT_COLORS = {
  days: "#4F46E5",
  hours: "#0EA5E9",
  earning: "#10B981",
  yearEarning: "#8B5CF6",
  tax: "#F59E0B",
  bonus: "#14B8A6",
  penalty: "#EF4444",
} as const;

// Warna di Pengaturan
export const SETTING_COLORS = {
  user: "#0EA5E9",
  theme: "#8B5CF6",
} as const;