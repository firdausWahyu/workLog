import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { AppThemeProvider, useAppTheme } from "@/hooks/use-app-theme";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { NotificationProvider } from "@/hooks/use-notifications";
import { SettingsProvider } from "@/hooks/use-settings";
import { WorkLogProvider } from "@/hooks/use-worklogs";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <AuthProvider>
        <WorkLogProvider>
            <SettingsProvider>
              <NotificationProvider>
                <SplashController />
                <RootNavigation />
              </NotificationProvider>
            </SettingsProvider>
        </WorkLogProvider>
      </AuthProvider>
    </AppThemeProvider>
  );
}

function SplashController() {
  const { loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      SplashScreen.hideAsync();
    }
  }, [loading]);

  return null;
}

function RootNavigation() {
  const { isDark } = useAppTheme();
  const { session } = useAuth();

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="add" options={{ title: "Tambah Log" }} />
          <Stack.Screen
            name="(menu)/summary"
            options={{ title: "Ringkasan" }}
          />
          <Stack.Screen name="(menu)/report" options={{ title: "Laporan" }} />
          <Stack.Screen
            name="(menu)/settings"
            options={{ title: "Pengaturan" }}
          />
        </Stack.Protected>

        <Stack.Protected guard={!session}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
