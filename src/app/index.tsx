import { SectionHeader } from "@/components/section-header";
import { DAY_NAMES, MONTH_NAMES } from "@/constants/calendar";
import { MENU_ITEMS } from "@/constants/menu";
import { formatKeyLong, getMonthCells, toDateKey } from "@/functions/calendar";
import {
  calcEarning,
  formatRupiah,
  minutesToHHMM,
} from "@/functions/worklogs";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useHolidays } from "@/hooks/use-holidays";
import { useStyles } from "@/hooks/use-styles";
import { useWorkLogs } from "@/hooks/use-worklogs";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CalendarScreen() {
  const styles = useStyles();
  const { colors } = useAppTheme();
  const router = useRouter();
  const { logs, colorByDate, getLogsForDate, deleteLogs } = useWorkLogs();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const today = now.getDate();
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const goPrevMonth = () => {
    Haptics.selectionAsync();
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const [selectedKey, setSelectedKey] = useState(
    toDateKey(now.getFullYear(), now.getMonth(), now.getDate()),
  );
  const selectedLogs = getLogsForDate(selectedKey);

  const goNextMonth = () => {
    Haptics.selectionAsync();
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const cells = getMonthCells(year, month);
  const { holidays, loading, error } = useHolidays(year);
  const monthPrefix = toDateKey(year, month, 1).slice(0, 7);
  const monthHolidays = Object.values(holidays).filter((holiday) =>
    holiday.date.startsWith(monthPrefix),
  );
  const monthLogIds = logs
    .filter(
      (log) =>
        log.deletedAt === null && log.date.startsWith(monthPrefix),
    )
    .map((log) => log.id);
  const [confirmDeleteMonth, setConfirmDeleteMonth] = useState(false);
  const [deletingMonth, setDeletingMonth] = useState(false);
  const [deleteMonthError, setDeleteMonthError] = useState<string | null>(null);

  async function handleDeleteMonth() {
    setDeletingMonth(true);
    setDeleteMonthError(null);
    try {
      await deleteLogs(monthLogIds);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setConfirmDeleteMonth(false);
    } catch (error) {
      setDeleteMonthError(
        error instanceof Error ? error.message : "Gagal menghapus log",
      );
    } finally {
      setDeletingMonth(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ flex: 10 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 80 }}
        >
          <Text style={styles.header}>workLog</Text>

          {/* Kalender bulan ini */}
          <View style={styles.card}>
            <View style={styles.monthHeader}>
              <TouchableOpacity onPress={goPrevMonth} hitSlop={10}>
                <Ionicons name="chevron-back" size={24} color={colors.text} />
              </TouchableOpacity>

              <Text style={styles.monthTitle}>
                {MONTH_NAMES[month]} {year}
              </Text>
              <TouchableOpacity onPress={goNextMonth} hitSlop={10}>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.text}
                />
              </TouchableOpacity>
            </View>

            {/* Nama hari */}
            <View style={styles.weekRow}>
              {DAY_NAMES.map((name) => (
                <Text key={name} style={styles.weekDayText}>
                  {name}
                </Text>
              ))}
            </View>

            {/* Tanggal */}
            <View style={styles.calendarGrid}>
              {cells.map((day, index) => {
                const dateKey =
                  day !== null ? toDateKey(year, month, day) : null;
                const holiday = dateKey ? holidays[dateKey] : undefined;
                const logColor = dateKey ? colorByDate[dateKey] : undefined;
                const isToday = isCurrentMonth && day === today;
                const isSelected = dateKey !== null && dateKey === selectedKey;

                return (
                  <View key={index} style={styles.dayCell}>
                    {day !== null && dateKey && (
                      <TouchableOpacity
                        onPress={() => setSelectedKey(dateKey)}
                        style={[
                          styles.dayCircle,
                          isToday && styles.dayCircleToday,
                          logColor
                            ? { backgroundColor: logColor, borderRadius: 8 }
                            : null,
                          isSelected
                            ? { borderWidth: 2, borderColor: colors.text }
                            : null,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayText,
                            holiday && { color: colors.stop },
                            isToday && styles.dayTextToday,
                            logColor
                              ? { color: colors.white, fontWeight: "700" }
                              : null,
                          ]}
                        >
                          {day}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.card}>
            <SectionHeader title={`Log ${formatKeyLong(selectedKey)}`} />

            {selectedLogs.length === 0 ? (
              <Text style={styles.label}>
                Belum ada log di tanggal ini. Tekan + untuk menambah.
              </Text>
            ) : (
              selectedLogs.map((log) => (
                <TouchableOpacity
                  key={log.id}
                  style={styles.logRow}
                  onPress={() =>
                    router.push({ pathname: "/add", params: { id: log.id } })
                  }
                >
                  <View
                    style={[styles.logColor, { backgroundColor: log.color }]}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.jobTitle}>
                      {log.jobs
                        .map((job) => {
                          if (job.calculationMethod === "quantity") {
                            return `${job.quantity ?? 0} ${job.unit ?? "unit"}`;
                          }
                          if (job.unit === "menit") {
                            return `${job.minutes} menit`;
                          }
                          return `${minutesToHHMM(job.minutes)} jam`;
                        })
                        .join(" · ")} ·{" "}
                      {formatRupiah(calcEarning(log))}
                    </Text>
                    <Text style={styles.label}>
                      {log.jobs.map((job) => job.name).join(", ")}
                    </Text>
                  </View>
                  <Ionicons
                    name="create-outline"
                    size={20}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              ))
            )}
          </View>
          <View style={styles.card}>
            <SectionHeader title="Hari libur bulan ini" />
            {loading && <ActivityIndicator />}
            {error && <Text style={styles.label}>{error}</Text>}
            {!loading && !error && monthHolidays.length === 0 && (
              <Text style={styles.label}>Tidak ada hari libur</Text>
            )}
            {monthHolidays.map((holiday) => (
              <View key={holiday.date} style={styles.holidayRow}>
                <Text style={styles.holidayDate}>{holiday.date.slice(8)}</Text>
                <Text style={styles.holidayName}>{holiday.name}</Text>
              </View>
            ))}
          </View>
          {/* Ringkasan */}
          <View style={[styles.card, styles.summaryRow]}>
            <View style={styles.summaryItem}>
              <Text style={styles.label}>Total jam</Text>
              <Text style={styles.summaryText}>00:00:00</Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <Text style={styles.label}>Total pendapatan</Text>
              <Text style={[styles.summaryText, { color: colors.play }]}>
                Rp 0
              </Text>
            </View>
          </View>
          <View style={{ height: 10 }} />

          {/* Menu Items*/}
          <View style={styles.menuRow}>
            {MENU_ITEMS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.menuCard}
                onPress={() => {
                  if (item.id === "summary") {
                    router.push("/summary");
                  }
                  if (item.id === "report") {
                    router.push("/report");
                  }
                  if (item.id === "settings") {
                    router.push("/settings");
                  }
                }}
              >
                <View
                  style={[
                    styles.menuIconCircle,
                    { backgroundColor: `${item.color}1A` },
                  ]}
                >
                  <Ionicons name={item.icon} size={22} color={item.color} />
                </View>
                <Text style={styles.menuText}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {confirmDeleteMonth ? (
            <View style={[styles.card, { marginTop: 12, borderColor: colors.stop }]}>
              <Text style={[styles.label, { color: colors.stop }]}>
                Hapus semua log {MONTH_NAMES[month]} {year}?
              </Text>
              {deleteMonthError && (
                <Text style={[styles.label, { color: colors.stop }]}>
                  {deleteMonthError}
                </Text>
              )}
              <View style={styles.fieldRow}>
                <TouchableOpacity
                  style={[styles.addJobButton, { flex: 1 }]}
                  onPress={() => setConfirmDeleteMonth(false)}
                  disabled={deletingMonth}
                >
                  <Text style={styles.addJobText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.saveButton,
                    { flex: 1, marginBottom: 0, backgroundColor: colors.stop },
                  ]}
                  onPress={handleDeleteMonth}
                  disabled={deletingMonth}
                >
                  {deletingMonth ? (
                    <ActivityIndicator color={colors.white} />
                  ) : (
                    <Text style={styles.saveText}>Ya, hapus</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={[
                styles.deleteButton,
                { marginTop: 12, marginBottom: 0 },
                monthLogIds.length === 0 && { opacity: 0.5 },
              ]}
              onPress={() => {
                setDeleteMonthError(null);
                setConfirmDeleteMonth(true);
              }}
              disabled={monthLogIds.length === 0}
            >
              <Text style={styles.deleteText}>Hapus Log Bulan Ini</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
        <TouchableOpacity
          style={styles.fab}
          onPress={() =>
            router.push({ pathname: "/add", params: { date: selectedKey } })
          }
        >
          <Ionicons name="add" size={28} color={colors.white} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
