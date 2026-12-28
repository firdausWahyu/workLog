import { DateField } from "@/components/date-field";
import { SectionHeader } from "@/components/section-header";
import { REPORT_FIELDS, REPORT_RANGES } from "@/constants/report";
import { dateToKey } from "@/functions/calendar";
import { exportReportToExcel } from "@/functions/export";
import { sendNotificationNow } from "@/functions/notifications";
import {
  buildReportData,
  buildReportRows,
  buildReportText,
  rangeForLabel,
} from "@/functions/report";
import { formatDate, parseDate } from "@/functions/worklogs";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useSettings } from "@/hooks/use-settings";
import { useStyles } from "@/hooks/use-styles";
import { useWorkLogs } from "@/hooks/use-worklogs";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ReportScreen() {
  const styles = useStyles();
  const { colors } = useAppTheme();
  const { logs } = useWorkLogs();
  const { settings } = useSettings();

  const [selected, setSelected] = useState("Minggu ini");
  const [customStart, setCustomStart] = useState(formatDate(new Date()));
  const [customEnd, setCustomEnd] = useState(formatDate(new Date()));
  const [checked, setChecked] = useState<string[]>([
    "Jam",
    "Pendapatan",
    "Total jam",
    "Total pendapatan",
  ]);
  const [reportText, setReportText] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  function toggleField(label: string) {
    setChecked((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label],
    );
  }

  function getRange(): [string, string] | null {
    let custom: [string, string] | null = null;
    if (selected === "Custom") {
      const start = parseDate(customStart);
      const end = parseDate(customEnd);
      if (start && end && end >= start)
        custom = [dateToKey(start), dateToKey(end)];
    }
    return rangeForLabel(selected, custom);
  }

  function prepare() {
    const range = getRange();
    if (!range) throw new Error("Rentang tanggal tidak valid");
    return buildReportData(logs, range, settings.taxPercent);
  }

  function handleGenerate() {
    setMessage(null);
    try {
      setReportText(buildReportText(selected, prepare(), checked));
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  async function handleShareText() {
    if (reportText) await Share.share({ message: reportText });
  }

  async function handleExport() {
    setMessage(null);
    setExporting(true);
    try {
      const data = prepare();
      if (data.rows.length === 0)
        throw new Error("Tidak ada log pada rentang ini");
      const result = await exportReportToExcel(buildReportRows(data, checked));
      setMessage(result);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setExporting(false);
    }
  }

  async function handleShowNotification() {
    setMessage(null);
    try {
      await sendNotificationNow(
        "Laporan workLog",
        `Laporan ${selected} siap dibuka`,
        "/report",
      );
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <SectionHeader title="Rentang Tanggal" />

          {REPORT_RANGES.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.rangeRow}>
              {row.map((label) => (
                <TouchableOpacity
                  key={label}
                  onPress={() => setSelected(label)}
                  style={[
                    styles.rangeButton,
                    label === selected && styles.rangeButtonSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.rangeText,
                      label === selected && styles.rangeTextSelected,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}

          {selected === "Custom" && (
            <View style={styles.fieldRow}>
              <View style={styles.fieldCol}>
                <DateField
                  label="Dari"
                  value={customStart}
                  onChange={setCustomStart}
                />
              </View>
              <View style={styles.fieldCol}>
                <DateField
                  label="Sampai"
                  value={customEnd}
                  onChange={setCustomEnd}
                />
              </View>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <SectionHeader title="Sertakan ke dalam laporan pengisian" />

          {REPORT_FIELDS.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.rangeRow}>
              {row.map((label) => {
                const isChecked = checked.includes(label);
                return (
                  <TouchableOpacity
                    key={label}
                    style={styles.checkItem}
                    onPress={() => toggleField(label)}
                  >
                    <Ionicons
                      name={isChecked ? "checkbox" : "square-outline"}
                      size={22}
                      color={isChecked ? colors.primary : colors.textMuted}
                    />
                    <Text style={styles.checkText}>{label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.addJobButton, { marginBottom: 12 }]}
          onPress={handleExport}
          disabled={exporting}
        >
          {exporting ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Ionicons
                name="download-outline"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.addJobText}>Unduh Excel (.xlsx)</Text>
            </>
          )}
        </TouchableOpacity>

        {message && (
          <Text
            style={[styles.label, { color: colors.stop, marginBottom: 12 }]}
          >
            {message}
          </Text>
        )}

        <TouchableOpacity style={styles.saveButton} onPress={handleGenerate}>
          <Text style={styles.saveText}>Buat Catatan</Text>
        </TouchableOpacity>

        {reportText && (
          <View style={styles.card}>
            <SectionHeader title="Catatan Laporan" />
            <Text selectable style={styles.label}>
              {reportText}
            </Text>
            <TouchableOpacity
              style={[styles.addJobButton, { marginTop: 12 }]}
              onPress={handleShareText}
            >
              <Ionicons name="share-outline" size={20} color={colors.primary} />
              <Text style={styles.addJobText}>Bagikan teks</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
