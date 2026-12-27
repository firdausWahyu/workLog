import type { ApiHoliday, Holiday, HolidayMap } from "@/types";

//API Holidays: https://date.nager.at/swagger/index.html
const BASE_URL = "https://date.nager.at/api/v3/PublicHolidays";
const COUNTRY_CODE = "ID";

export function checkYear(year: number): Promise<number> {
  return new Promise((resolve, reject) => {
    if (Number.isInteger(year) && year >= 2000 && year <= 2100) {
      resolve(year);
    } else {
      reject(new Error("Tahun tidak valid"));
    }
  });
}

export async function getHolidays(year: number): Promise<Holiday[]> {
  const response = await fetch(`${BASE_URL}/${year}/${COUNTRY_CODE}`);

  if (!response.ok) {
    return Promise.reject(
      new Error(`Gagal memuat hari libur (${response.status})`),
    );
  }

  const data: ApiHoliday[] = await response.json();

  return data.map((item) => ({
    date: item.date,
    name: item.localName,
    englishName: item.name,
  }));
}

export function toHolidayMap(holidays: Holiday[]): HolidayMap {
  const map: HolidayMap = {};
  holidays.forEach((holiday) => {
    map[holiday.date] = holiday;
  });
  return map;
}
