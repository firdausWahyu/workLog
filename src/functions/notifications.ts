import * as Notifications from "expo-notifications";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";
import { supabase } from "@/lib/supabase";
import {
  ALLOWED_ROUTES,
  CHANNEL_ID,
  DAILY_REMINDER_HOUR,
  DAILY_REMINDER_ID,
  DAILY_REMINDER_MINUTE,
} from "@/constants/notifications";

export function configureNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function setupAndroidChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "Pengingat workLog",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
  });
}

export async function ensurePermission(): Promise<boolean> {
  await setupAndroidChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export async function sendTestNotification(seconds: number) {
  if (!(await ensurePermission())) throw new Error("Izin notifikasi ditolak");

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Notifikasi uji workLog",
      body: "Ketuk untuk membuka layar Ringkasan",
      data: { url: "/summary" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      channelId: CHANNEL_ID,
    },
  });
}

export async function scheduleDailyReminder(hour: number, minute: number) {
  if (!(await ensurePermission())) throw new Error("Izin notifikasi ditolak");

  await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID);
  return Notifications.scheduleNotificationAsync({
    identifier: DAILY_REMINDER_ID,
    content: {
      title: "Waktunya catat jam kerja",
      body: "Jangan lupa isi log kerja hari ini.",
      data: { url: "/add" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
}

export async function cancelDailyReminder() {
  await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID);
}

export async function isDailyReminderScheduled(): Promise<boolean> {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return all.some((item) => item.identifier === DAILY_REMINDER_ID);
}

export function isAllowedRoute(url: string): boolean {
  return ALLOWED_ROUTES.includes(url);
}

export async function registerForPushToken(): Promise<string> {
  const inExpoGo =
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
  if (inExpoGo && Platform.OS === "android") {
    throw new Error("Push jarak jauh di Android butuh development build");
  }

  if (!(await ensurePermission())) throw new Error("Izin notifikasi ditolak");

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) throw new Error("Project ID EAS belum ada (jalankan eas init)");

  const token = await Notifications.getExpoPushTokenAsync({ projectId });
  return token.data;
}

export async function savePushToken(userId: string, token: string) {
  const { error } = await supabase.from("push_tokens").upsert(
    { user_id: userId, token, platform: Platform.OS, updated_at: new Date().toISOString() },
    { onConflict: "user_id,token" }
  );
  if (error) throw error;
}

export async function removePushToken(token: string) {
  const { error } = await supabase.from("push_tokens").delete().eq("token", token);
  if (error) throw error;
}

export async function sendNotificationNow(title: string, body: string, url?: string) {
  if (!(await ensurePermission())) throw new Error("Izin notifikasi ditolak");

  return Notifications.scheduleNotificationAsync({
    content: { title, body, data: url ? { url } : {} },
    trigger: { channelId: CHANNEL_ID },
  });
}