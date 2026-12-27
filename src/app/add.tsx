import { DateField } from "@/components/date-field";
import { DurationField } from "@/components/duration-field";
import { FormField } from "@/components/form-field";
import { SectionHeader } from "@/components/section-header";
import { LOG_COLORS } from "@/constants/colors";
import {
  buildLogs,
  formatDate,
  keyToDisplay,
  minutesToHHMM,
  parseDecimal,
  parseDuration,
  parseMoney,
} from "@/functions/worklogs";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useStyles } from "@/hooks/use-styles";
import { useWorkLogs } from "@/hooks/use-worklogs";
import type { JobForm } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function newJob(number: number): JobForm {
  return {
    key: `job-${number}-${Date.now()}`,
    name: `Pekerjaan ${number}`,
    duration: "",
    rate: "",
    calculationMethod: "time",
    unit: "jam",
    quantity: "",
  };
}

const UNIT_OPTIONS = [
  "jam",
  "menit",
  "gram",
  "kilogram",
  "ton",
  "unit",
  "buah",
  "pcs",
  "karung",
  "m²",
  "hektare",
  "liter",
  "m³",
];

export default function AddScreen() {
  const styles = useStyles();
  const { colors } = useAppTheme();
  const router = useRouter();
  const { id, date } = useLocalSearchParams<{ id?: string; date?: string }>();
  const { addLogs, updateLog, deleteLog, getLogById } = useWorkLogs();
  const editing = id ? getLogById(id) : undefined;

  const today = formatDate(new Date());
  const initialDate = editing
    ? keyToDisplay(editing.date)
    : date && /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? keyToDisplay(date)
      : today;

  const [multiDay, setMultiDay] = useState(false);
  const [startDate, setStartDate] = useState(initialDate);
  const [endDate, setEndDate] = useState(initialDate);
  const [jobs, setJobs] = useState<JobForm[]>(
    editing
      ? editing.jobs.map((job, index) => ({
          key: `job-${index + 1}-${Date.now()}`,
          name: job.name,
          calculationMethod: job.calculationMethod ?? "time",
          unit: job.unit ?? "jam",
          quantity:
            job.calculationMethod === "quantity"
              ? job.quantity?.toString() ?? ""
              : "",
          duration:
            job.calculationMethod === "quantity"
              ? ""
              : job.unit === "menit"
                ? String(job.minutes)
                : minutesToHHMM(job.minutes),
          rate: job.rate ? String(job.rate) : "",
        }))
      : [newJob(1)],
  );
  const [bonus, setBonus] = useState(
    editing && editing.bonus ? String(editing.bonus) : "",
  );
  const [penalty, setPenalty] = useState(
    editing && editing.penalty ? String(editing.penalty) : "",
  );
  const [note, setNote] = useState(editing?.note ?? "");
  const [color, setColor] = useState(editing?.color ?? LOG_COLORS[0]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savedLocation] = useState(editing?.location ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configJobKey, setConfigJobKey] = useState<string | null>(null);
  const [draftMethod, setDraftMethod] = useState<"time" | "quantity">("time");
  const [draftUnit, setDraftUnit] = useState("jam");
  const [draftCustomUnit, setDraftCustomUnit] = useState("");

  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const coords = location
    ? {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
      }
    : savedLocation
      ? { ...savedLocation, accuracy: null }
      : null;

  function updateJob(
    key: string,
    field: "name" | "duration" | "rate" | "quantity",
    value: string,
  ) {
    setJobs((prev) =>
      prev.map((job) => (job.key === key ? { ...job, [field]: value } : job)),
    );
  }

  function removeJob(key: string) {
    setJobs((prev) => prev.filter((job) => job.key !== key));
  }

  function openUnitConfig(job: JobForm) {
    setConfigJobKey(job.key);
    setDraftMethod(job.calculationMethod);
    const standardUnit = UNIT_OPTIONS.includes(job.unit);
    setDraftUnit(standardUnit ? job.unit : "kustom");
    setDraftCustomUnit(standardUnit ? "" : job.unit);
  }

  function applyUnitConfig() {
    if (!configJobKey) return;
    const unit =
      draftMethod === "time"
        ? draftUnit === "menit"
          ? "menit"
          : "jam"
        : draftUnit === "kustom"
          ? draftCustomUnit.trim()
          : draftUnit;

    if (draftMethod === "quantity" && !unit) {
      setError("Nama satuan kustom wajib diisi");
      return;
    }

    setJobs((prev) =>
      prev.map((job) =>
        job.key === configJobKey
          ? {
              ...job,
              calculationMethod: draftMethod,
              unit,
              duration: draftMethod === "time" ? "" : "",
              quantity: draftMethod === "quantity" ? job.quantity : "",
              rate: job.rate,
            }
          : job,
      ),
    );
    setError(null);
    setConfigJobKey(null);
  }

  function jobPreview(job: JobForm) {
    const rate = parseMoney(job.rate);
    if (job.calculationMethod === "time") {
      if (job.unit === "menit") {
        const minutes = parseDecimal(job.duration);
        if (minutes && minutes > 0) {
          return `Perkiraan: ${formatPreviewEarning(minutes * rate)}`;
        }
      } else {
        const minutes = parseDuration(job.duration);
        if (minutes && minutes > 0) {
          return `Perkiraan: ${formatPreviewEarning((minutes / 60) * rate)}`;
        }
      }
    } else {
      const quantity = parseDecimal(job.quantity);
      if (quantity && quantity > 0) {
        return `Perkiraan: ${formatPreviewEarning(quantity * rate)}`;
      }
    }
    return null;
  }

  function formatPreviewEarning(value: number) {
    return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
  }

  async function getLocation() {
    setLocating(true);
    setLocationError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationError("Izin lokasi ditolak");
        return;
      }
      setLocation(await Location.getCurrentPositionAsync({}));
    } catch (e) {
      setLocationError((e as Error).message);
    } finally {
      setLocating(false);
    }
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      const logs = buildLogs({
        multiDay: editing ? false : multiDay,
        startDate,
        endDate,
        jobs,
        bonus,
        penalty,
        note,
        color,
        location: coords
          ? { latitude: coords.latitude, longitude: coords.longitude }
          : null,
      });

      if (editing) {
        const [built] = logs;
        await updateLog(editing.id, {
          date: built.date,
          jobs: built.jobs,
          bonus: built.bonus,
          penalty: built.penalty,
          note: built.note,
          color: built.color,
          location: built.location,
        });
      } else {
        await addLogs(logs);
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!editing) return;
    setSaving(true);
    try {
      await deleteLog(editing.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setConfirmDelete(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <Stack.Screen options={{ title: editing ? "Ubah Log" : "Tambah Log" }} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <SectionHeader title="Tanggal" />
          <View style={styles.toggleRow}>
            <Text style={styles.toggleText}>Tambah lebih dari 1 hari</Text>
            <Switch
              value={multiDay}
              onValueChange={setMultiDay}
              trackColor={{ true: colors.primary }}
            />
          </View>

          {multiDay ? (
            <View style={styles.fieldRow}>
              <View style={styles.fieldCol}>
                <DateField
                  label="Tanggal awal"
                  value={startDate}
                  onChange={setStartDate}
                />
              </View>
              <View style={styles.fieldCol}>
                <DateField
                  label="Tanggal akhir"
                  value={endDate}
                  onChange={setEndDate}
                />
              </View>
            </View>
          ) : (
            <DateField
              label="Tanggal"
              value={startDate}
              onChange={setStartDate}
            />
          )}
        </View>

        <View style={styles.card}>
          <SectionHeader title="Pekerjaan Utama" />

          {jobs.map((job, index) => (
            <View key={job.key} style={styles.jobBox}>
              <View style={styles.jobHeader}>
                <TextInput
                  style={[styles.jobTitle, { flex: 1, padding: 0 }]}
                  value={job.name}
                  onChangeText={(text) => updateJob(job.key, "name", text)}
                />
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => openUnitConfig(job)}
                    hitSlop={10}
                    accessibilityLabel="Ubah satuan pekerjaan"
                  >
                    <Ionicons
                      name="create-outline"
                      size={20}
                      color={colors.textMuted}
                    />
                  </TouchableOpacity>
                  {index > 0 && (
                    <TouchableOpacity
                      onPress={() => removeJob(job.key)}
                      hitSlop={10}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color={colors.stop}
                      />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <View style={styles.fieldRow}>
                <View style={styles.fieldCol}>
                  {job.calculationMethod === "time" &&
                  job.unit === "menit" ? (
                    <FormField
                      label="Durasi (menit)"
                      placeholder="Contoh: 90"
                      keyboardType="decimal-pad"
                      value={job.duration}
                      onChangeText={(text) =>
                        updateJob(job.key, "duration", text)
                      }
                    />
                  ) : job.calculationMethod === "time" ? (
                    <DurationField
                      label="Durasi (jam : menit)"
                      value={job.duration}
                      onChange={(text) => updateJob(job.key, "duration", text)}
                    />
                  ) : (
                    <FormField
                      label={`Kuantitas (${job.unit})`}
                      placeholder="Contoh: 25"
                      keyboardType="decimal-pad"
                      value={job.quantity}
                      onChangeText={(text) =>
                        updateJob(job.key, "quantity", text)
                      }
                    />
                  )}
                </View>
                <View style={styles.fieldCol}>
                  <FormField
                    label={
                      job.calculationMethod === "time"
                        ? job.unit === "menit"
                          ? "Tarif per menit"
                          : "Tarif per jam"
                        : `Tarif per ${job.unit}`
                    }
                    placeholder="Rp 0"
                    keyboardType="numeric"
                    value={job.rate}
                    onChangeText={(text) => updateJob(job.key, "rate", text)}
                  />
                </View>
              </View>
              {jobPreview(job) && (
                <Text style={[styles.label, { color: colors.primary, marginBottom: 0 }]}>
                  {jobPreview(job)}
                </Text>
              )}
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <SectionHeader title="Entri Lainnya" icon="settings-outline" />
          <FormField
            label="Bonus"
            placeholder="Rp 0"
            keyboardType="numeric"
            value={bonus}
            onChangeText={setBonus}
          />
          <FormField
            label="Denda"
            placeholder="Rp 0"
            keyboardType="numeric"
            value={penalty}
            onChangeText={setPenalty}
          />
        </View>

        <View style={styles.card}>
          <SectionHeader title="Catatan" />
          <FormField
            placeholder="Tulis catatan..."
            multiline
            value={note}
            onChangeText={setNote}
          />
        </View>

        <View style={styles.card}>
          <SectionHeader title="Pilih Warna" />
          <Text style={styles.label}>
            Tanggal ini akan diberi warna ini di kalender
          </Text>
          <View style={styles.colorRow}>
            {LOG_COLORS.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => setColor(c)}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: c },
                  c === color && styles.colorSwatchSelected,
                ]}
              >
                {c === color && (
                  <Ionicons name="checkmark" size={18} color={colors.white} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {error && (
          <Text
            style={[styles.label, { color: colors.stop, marginBottom: 12 }]}
          >
            {error}
          </Text>
        )}

        <TouchableOpacity
          style={[
            styles.saveButton,
            { marginBottom: 12 },
            saving && { opacity: 0.6 },
          ]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.saveText}>Simpan</Text>
          )}
        </TouchableOpacity>

        {editing &&
          (confirmDelete ? (
            <View style={[styles.card, { borderColor: colors.stop }]}>
              <Text style={[styles.label, { color: colors.stop }]}>
                Hapus log ini?
              </Text>
              <View style={styles.fieldRow}>
                <TouchableOpacity
                  style={[styles.addJobButton, { flex: 1 }]}
                  onPress={() => setConfirmDelete(false)}
                >
                  <Text style={styles.addJobText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.saveButton,
                    { flex: 1, marginBottom: 0, backgroundColor: colors.stop },
                  ]}
                  onPress={handleDelete}
                  disabled={saving}
                >
                  <Text style={styles.saveText}>Ya, hapus</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={[
                styles.addJobButton,
                { borderColor: colors.stop, marginBottom: 24 },
              ]}
              onPress={() => setConfirmDelete(true)}
            >
              <Ionicons name="trash-outline" size={20} color={colors.stop} />
              <Text style={[styles.addJobText, { color: colors.stop }]}>
                Hapus Log
              </Text>
            </TouchableOpacity>
          ))}
      </ScrollView>
      <Modal
        visible={configJobKey !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setConfigJobKey(null)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "rgba(0, 0, 0, 0.45)",
          }}
        >
          <View
            style={[
              styles.card,
              {
                marginBottom: 0,
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
                maxHeight: "85%",
              },
            ]}
          >
            <SectionHeader title="Konfigurasi Satuan" />

            <Text style={styles.label}>Metode perhitungan</Text>
            <View style={styles.fieldRow}>
              <TouchableOpacity
                style={[
                  styles.addJobButton,
                  {
                    flex: 1,
                    borderStyle: "solid",
                    backgroundColor:
                      draftMethod === "time" ? colors.primary : "transparent",
                  },
                ]}
                onPress={() => {
                  setDraftMethod("time");
                  setDraftUnit("jam");
                }}
              >
                <Text
                  style={[
                    styles.addJobText,
                    draftMethod === "time" && { color: colors.white },
                  ]}
                >
                  Waktu
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.addJobButton,
                  {
                    flex: 1,
                    borderStyle: "solid",
                    backgroundColor:
                      draftMethod === "quantity" ? colors.primary : "transparent",
                  },
                ]}
                onPress={() => {
                  setDraftMethod("quantity");
                  setDraftUnit("kilogram");
                }}
              >
                <Text
                  style={[
                    styles.addJobText,
                    draftMethod === "quantity" && { color: colors.white },
                  ]}
                >
                  Kuantitas
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { marginTop: 8 }]}>Satuan</Text>
            <View style={[styles.colorRow, { marginBottom: 12 }]}>
              {(draftMethod === "time"
                ? ["jam", "menit"]
                : [...UNIT_OPTIONS.filter((unit) => !["jam", "menit"].includes(unit)), "kustom"]
              ).map((unit) => (
                <TouchableOpacity
                  key={unit}
                  onPress={() => setDraftUnit(unit)}
                  style={[
                    styles.addJobButton,
                    {
                      borderStyle: "solid",
                      paddingHorizontal: 12,
                      backgroundColor:
                        draftUnit === unit ? colors.primary : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.addJobText,
                      draftUnit === unit && { color: colors.white },
                    ]}
                  >
                    {unit === "kustom" ? "Satuan kustom" : unit}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {draftMethod === "quantity" && draftUnit === "kustom" && (
              <FormField
                label="Nama satuan kustom"
                placeholder="Contoh: ikat, keranjang, perjalanan"
                value={draftCustomUnit}
                onChangeText={setDraftCustomUnit}
              />
            )}

            <View style={styles.fieldRow}>
              <TouchableOpacity
                style={[styles.addJobButton, { flex: 1 }]}
                onPress={() => setConfigJobKey(null)}
              >
                <Text style={styles.addJobText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  { flex: 1, marginBottom: 0 },
                ]}
                onPress={applyUnitConfig}
              >
                <Text style={styles.saveText}>Terapkan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
