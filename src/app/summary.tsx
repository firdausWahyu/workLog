import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { DateField } from "@/components/date-field";
import { RadioOption } from "@/components/radio-option";
import { SectionHeader } from "@/components/section-header";
import { DETAIL_STATS, MAIN_STATS } from "@/constants/summary";
import { dateToKey } from "@/functions/calendar";
import { calcTax, inRange, monthRange, summarize, yearRange } from "@/functions/summary";
import { formatDate, formatRupiah, minutesToHHMM, parseDate } from "@/functions/worklogs";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useSettings } from "@/hooks/use-settings";
import { useStyles } from "@/hooks/use-styles";
import { useWorkLogs } from "@/hooks/use-worklogs";
import type { StatItem } from "@/types";

function StatGrid({ stats }: { stats: StatItem[] }) {
  const styles = useStyles();
  return (
    <View style={styles.statGrid}>
      {stats.map((stat) => (
        <View
          key={stat.id}
          style={[styles.statCard, stat.fullWidth && styles.statCardFull]}
        >
          <View
            style={[styles.statIconCircle, { backgroundColor: `${stat.color}1A` }]}
          >
            <Ionicons name={stat.icon} size={20} color={stat.color} />
          </View>
          <Text style={styles.label}>{stat.label}</Text>
          <Text style={styles.statValue}>{stat.value}</Text>
        </View>
      ))}
    </View>
  );
}

export default function SummaryScreen() {
  const styles = useStyles();
  const { colors } = useAppTheme();
  const { logs } = useWorkLogs();
  const { settings } = useSettings();

  const now = new Date();
  const [mode, setMode] = useState<"month" | "custom">("month");
  const [customStart, setCustomStart] = useState(
    formatDate(new Date(now.getFullYear(), now.getMonth(), 1))
  );
  const [customEnd, setCustomEnd] = useState(formatDate(now));

  let range: [string, string] | null;
  if (mode === "month") {
    range = monthRange(now.getFullYear(), now.getMonth());
  } else {
    const start = parseDate(customStart);
    const end = parseDate(customEnd);
    range = start && end && end >= start ? [dateToKey(start), dateToKey(end)] : null;
  }

  const totals = summarize(range ? inRange(logs, range[0], range[1]) : []);
  const yearTotals = summarize(inRange(logs, ...yearRange(now.getFullYear())));
  const tax = calcTax(totals.earning, settings.taxPercent);

  const values: Record<string, string> = {
    days: String(totals.days),
    hours: minutesToHHMM(totals.minutes),
    earning: formatRupiah(totals.earning),
    yearEarning: formatRupiah(yearTotals.earning),
    tax: formatRupiah(tax),
    bonus: formatRupiah(totals.bonus),
    penalty: formatRupiah(totals.penalty),
  };

  const withValues = (items: StatItem[]): StatItem[] =>
    items.map((item) => ({
      ...item,
      label: item.id === "tax" ? `Tax (${settings.taxPercent}%)` : item.label,
      value: values[item.id] ?? item.value,
    }));

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <RadioOption
            label="Ringkasan bulan ini"
            selected={mode === "month"}
            onPress={() => setMode("month")}
          />
          <RadioOption
            label="Custom date"
            selected={mode === "custom"}
            onPress={() => setMode("custom")}
          />
        </View>

        {mode === "custom" && (
          <View style={styles.card}>
            <View style={styles.fieldRow}>
              <View style={styles.fieldCol}>
                <DateField label="Dari" value={customStart} onChange={setCustomStart} />
              </View>
              <View style={styles.fieldCol}>
                <DateField label="Sampai" value={customEnd} onChange={setCustomEnd} />
              </View>
            </View>
            {!range && (
              <Text style={[styles.label, { color: colors.stop }]}>
                Tanggal akhir tidak boleh sebelum tanggal awal
              </Text>
            )}
          </View>
        )}

        <View style={styles.card}>
          <SectionHeader title="Ringkasan Utama" />
          <StatGrid stats={withValues(MAIN_STATS)} />
        </View>

        <View style={styles.card}>
          <SectionHeader title="Detail Ringkasan" icon="settings-outline" />
          <StatGrid stats={withValues(DETAIL_STATS)} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}