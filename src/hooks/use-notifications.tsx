import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import * as Notifications from "expo-notifications";
import { useRouter, type Href } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { isAllowedRoute, setupAndroidChannel } from "@/functions/notifications";

interface NotificationContextValue {
  lastNotification: Notifications.Notification | null;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { session, loading } = useAuth();
  const [lastNotification, setLastNotification] =
    useState<Notifications.Notification | null>(null);
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    setupAndroidChannel();
    const subscription = Notifications.addNotificationReceivedListener(setLastNotification);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (loading || !session || !response) return;
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;

    const url = response.notification.request.content.data?.url;
    if (typeof url === "string" && isAllowedRoute(url)) {
      router.push(url as Href);
    }
    Notifications.clearLastNotificationResponse();
  }, [response, session, loading]);

  return (
    <NotificationContext.Provider value={{ lastNotification }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications harus di dalam NotificationProvider");
  return ctx;
}