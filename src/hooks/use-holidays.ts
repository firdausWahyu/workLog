import { useEffect, useState } from "react";
import { checkYear, getHolidays, toHolidayMap } from "@/functions/holidays";
import type { HolidayMap } from "@/types";

export function useHolidays(year: number) {
  const [holidays, setHolidays] = useState<HolidayMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    checkYear(year)
      .then((validYear) => getHolidays(validYear))
      .then((list) => setHolidays(toHolidayMap(list)))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [year]);

  return { holidays, loading, error };
}