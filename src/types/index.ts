import type { Ionicons } from "@expo/vector-icons";

export type IconName = keyof typeof Ionicons.glyphMap;

export type MenuItem = {
  id: string;
  label: string;
  icon: IconName;
  color: string;
};

export type StatItem = {
  id: string;
  label: string;
  value: string;
  icon: IconName;
  color: string;
  fullWidth?: boolean;
};

// Report
export type Report = {

}

export interface ApiHoliday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  fixed: boolean;
  global: boolean;
  counties: string[] | null;
  launchYear: number | null;
  types: string[];
}

export interface Holiday {
  date: string;
  name: string;
  englishName: string;
}

export interface HolidayMap {
  [date: string]: Holiday;
}

export interface users {

}

export interface WorkJob {
  name: string;
  minutes: number;
  rate: number;
  calculationMethod?: "time" | "quantity";
  unit?: string;
  quantity?: number;
  earning?: number;
}

export interface WorkLog {
  id: string;
  date: string;
  jobs: WorkJob[];
  bonus: number;
  penalty: number;
  note: string;
  color: string;
  location: { latitude: number; longitude: number } | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface JobForm {
  key: string;
  name: string;
  duration: string;
  rate: string;
  calculationMethod: "time" | "quantity";
  unit: string;
  quantity: string;
}

export interface AddLogForm {
  multiDay: boolean;
  startDate: string;
  endDate: string;
  jobs: JobForm[];
  bonus: string;
  penalty: string;
  note: string;
  color: string;
  location: { latitude: number; longitude: number } | null;
}

export interface AppSettings {
  taxPercent: number;
  reminderHour: number;
  reminderMinute: number;
}
