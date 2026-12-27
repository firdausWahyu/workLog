import { View, Text, ScrollView, Switch, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { SETTING_COLORS } from "@/constants/colors";
import { useAppTheme } from "@/hooks/use-app-theme";
import { SectionHeader } from "@/components/section-header";
import { useStyles } from "@/hooks/use-styles";
import { useEffect, useState } from "react";
import { signOut } from "@/functions/auth";
import { useAuth } from "@/hooks/use-auth";
import { useNotifications } from "@/hooks/use-notifications";
import { cancelDailyReminder, isDailyReminderScheduled, registerForPushToken, removePushToken, savePushToken, scheduleDailyReminder, sendTestNotification } from "@/functions/notifications";
import { minutesToHHMM } from "@/functions/worklogs";
import { useSettings } from "@/hooks/use-settings";
import { DurationField } from "@/components/duration-field";
import { FormField } from "@/components/form-field";

export default function SettingsScreen() {
  const styles = useStyles();
  const { colors } = useAppTheme();
  const { isDark, setDark } = useAppTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const { settings, updateSettings } = useSettings();
  const timeText = minutesToHHMM(settings.reminderHour * 60 + settings.reminderMinute);
  const [taxText, setTaxText] = useState(String(settings.taxPercent));
  const [taxMessage, setTaxMessage] = useState<string | null>(null);

  const { lastNotification } = useNotifications();
  const [reminderOn, setReminderOn] = useState(false);
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);
  const [notifMessage, setNotifMessage] = useState<string | null>(null);

useEffect(() => {
  setTaxText(String(settings.taxPercent));
}, [settings.taxPercent]);

useEffect(() => {
  isDailyReminderScheduled().then(setReminderOn);
}, []);


async function handleSaveTax() {
  const value = Number(taxText.replace(",", "."));
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    setTaxMessage("Tarif harus berupa angka 0 sampai 100");
    return;
  }
  await updateSettings({ taxPercent: value });
  setTaxMessage("Tarif pajak tersimpan");
}

async function handleReminderTime(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  await updateSettings({ reminderHour: hour, reminderMinute: minute });
  if (reminderOn) {
    try {
      await scheduleDailyReminder(hour, minute);
      setNotifMessage("Jam pengingat diperbarui.");
    } catch (e) {
      setNotifMessage((e as Error).message);
    }
  }
}

async function handleReminderToggle(value: boolean) {
  setNotifMessage(null);
  try {
    if (value) {
      await scheduleDailyReminder(settings.reminderHour, settings.reminderMinute);
    } else {
      await cancelDailyReminder();
    }
    setReminderOn(value);
  } catch (e) {
    setNotifMessage((e as Error).message);
  }
}

async function handleTestNotification() {
  setNotifMessage(null);
  try {
    await sendTestNotification(5);
    setNotifMessage("Notifikasi uji muncul dalam 5 detik. Ketuk untuk membuka Ringkasan.");
  } catch (e) {
    setNotifMessage((e as Error).message);
  }
}

async function handleRegisterToken() {
  setRegistering(true);
  setNotifMessage(null);
  try {
    const token = await registerForPushToken();
    setPushToken(token);
    if (user) await savePushToken(user.id, token);
    setNotifMessage("Token push terdaftar.");
  } catch (e) {
    setNotifMessage((e as Error).message);
  } finally {
    setRegistering(false);
  }
}

  async function handleSignOut() {
    setSigningOut(true);
    try {
      if (pushToken) await removePushToken(pushToken).catch(() => {});
      await signOut();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <ScrollView showsVerticalScrollIndicator={false}>


        <View style={styles.card}>
          <Text style={styles.label}>Masuk sebagai</Text>
          <Text style={styles.sectionTitle}>{user?.email ?? "Belum masuk"}</Text>
        </View>
        
        {/* Ganti pengguna */}
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={handleSignOut}
            disabled={signingOut}
          >
            <View
              style={[
                styles.settingIconCircle,
                { backgroundColor: `${SETTING_COLORS.user}1A` },
              ]}
            >
              <Ionicons
                name="person-circle-outline"
                size={20}
                color={SETTING_COLORS.user}
              />
            </View>
            <Text style={styles.settingLabel}>Ganti Pengguna</Text>
            {signingOut ? (
              <ActivityIndicator />
            ) : (
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            )}
          </TouchableOpacity>
        </View>

        {/* Ganti tema */}
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View
              style={[
                styles.settingIconCircle,
                { backgroundColor: `${SETTING_COLORS.theme}1A` },
              ]}
            >
              <Ionicons
                name="contrast-outline"
                size={20}
                color={SETTING_COLORS.theme}
              />
            </View>
            <Text style={styles.settingLabel}>Ganti Tema</Text>

            <View style={styles.themeControl}>
              <Ionicons name="sunny-outline" size={18} color={colors.textMuted} />
              <Switch
                value={isDark}
                onValueChange={(value) => setDark(value)}
              />
              <Ionicons name="moon-outline" size={18} color={colors.textMuted} />
            </View>
          </View>
        </View>

        <View style={styles.card}>
  <SectionHeader title="Notifikasi" icon="notifications-outline" />

  <View style={styles.settingRow}>
    <Text style={styles.settingLabel}>Pengingat harian </Text>
      <View style={{ marginTop: 12 }}>
        <DurationField label="Jam pengingat" value={timeText} onChange={handleReminderTime} />
      </View>
    <Switch
      value={reminderOn}
      onValueChange={handleReminderToggle}
      trackColor={{ true: colors.primary }}
    />
  </View>

  <TouchableOpacity
    style={[styles.addJobButton, { marginTop: 12 }]}
    onPress={handleTestNotification}
  >
    <Ionicons name="paper-plane-outline" size={20} color={colors.primary} />
    <Text style={styles.addJobText}>Kirim notifikasi uji (5 detik)</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={[styles.addJobButton, { marginTop: 12 }]}
    onPress={handleRegisterToken}
    disabled={registering}
  >
    {registering ? (
      <ActivityIndicator color={colors.primary} />
    ) : (
      <>
        <Ionicons name="key-outline" size={20} color={colors.primary} />
        <Text style={styles.addJobText}>Daftarkan token push</Text>
      </>
    )}
  </TouchableOpacity>

  {notifMessage && (
    <Text style={[styles.label, { marginTop: 12 }]}>{notifMessage}</Text>
  )}
  {pushToken && <Text selectable style={styles.label}>{pushToken}</Text>}

  {lastNotification && (
    <View style={{ marginTop: 12 }}>
      <Text style={styles.label}>Notifikasi terakhir diterima</Text>
      <Text style={styles.jobTitle}>{lastNotification.request.content.title}</Text>
      <Text style={styles.label}>{lastNotification.request.content.body}</Text>
    </View>
  )}
</View>

<View style={styles.card}>
  <SectionHeader title="Pajak" icon="receipt-outline" />
  <FormField
    label="Tarif pajak (% dari total pendapatan)"
    placeholder="10"
    keyboardType="numeric"
    value={taxText}
    onChangeText={setTaxText}
  />
  <TouchableOpacity style={styles.addJobButton} onPress={handleSaveTax}>
    <Ionicons name="checkmark-circle-outline" size={20} color={colors.primary} />
    <Text style={styles.addJobText}>Simpan tarif</Text>
  </TouchableOpacity>
  {taxMessage && <Text style={[styles.label, { marginTop: 8 }]}>{taxMessage}</Text>}
</View>

      </ScrollView>
    </SafeAreaView>
  );
}