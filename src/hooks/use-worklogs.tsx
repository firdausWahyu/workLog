import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loadLogs, saveLogs } from "@/functions/worklogs";
import { useAuth } from "@/hooks/use-auth";
import type { WorkLog } from "@/types";

type LogChanges = Partial<Omit<WorkLog, "id" | "createdAt">>;

interface WorkLogContextValue {
  logs: WorkLog[];
  loading: boolean;
  colorByDate: Record<string, string>;
  getLogsForDate: (dateKey: string) => WorkLog[];
  getLogById: (id: string) => WorkLog | undefined;
  addLogs: (newLogs: WorkLog[]) => Promise<void>;
  updateLog: (id: string, changes: LogChanges) => Promise<void>;
  deleteLog: (id: string) => Promise<void>;
  deleteLogs: (ids: string[]) => Promise<void>;
}

const WorkLogContext = createContext<WorkLogContextValue | null>(null);

export function WorkLogProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLogs([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    loadLogs(user.id)
      .then(setLogs)
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, [user?.id]);

  async function persist(next: WorkLog[]) {
    if (!user) throw new Error("Belum masuk");
    await saveLogs(user.id, next);
    setLogs(next);
  }

  async function addLogs(newLogs: WorkLog[]) {
    await persist([...logs, ...newLogs]);
  }

  async function updateLog(id: string, changes: LogChanges) {
    const now = new Date().toISOString();
    await persist(
      logs.map((log) =>
        log.id === id ? { ...log, ...changes, updatedAt: now } : log
      )
    );
  }

  async function deleteLog(id: string) {
    const now = new Date().toISOString();
    await persist(
      logs.map((log) =>
        log.id === id ? { ...log, deletedAt: now, updatedAt: now } : log
      )
    );
  }

  async function deleteLogs(ids: string[]) {
    const now = new Date().toISOString();
    const idSet = new Set(ids);
    await persist(
      logs.map((log) =>
        idSet.has(log.id)
          ? { ...log, deletedAt: now, updatedAt: now }
          : log
      )
    );
  }

  function getLogById(id: string) {
    return logs.find((log) => log.id === id && log.deletedAt === null);
  }

  function getLogsForDate(dateKey: string) {
    return logs
      .filter((log) => log.date === dateKey && log.deletedAt === null)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  const colorByDate = useMemo(() => {
    const map: Record<string, string> = {};
    logs
      .filter((log) => log.deletedAt === null)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .forEach((log) => {
        map[log.date] = log.color;
      });
    return map;
  }, [logs]);

  return (
    <WorkLogContext.Provider
      value={{
        logs,
        loading,
        colorByDate,
        getLogsForDate,
        getLogById,
        addLogs,
        updateLog,
        deleteLog,
        deleteLogs,
      }}
    >
      {children}
    </WorkLogContext.Provider>
  );
}

export function useWorkLogs() {
  const ctx = useContext(WorkLogContext);
  if (!ctx) throw new Error("useWorkLogs harus di dalam WorkLogProvider");
  return ctx;
}