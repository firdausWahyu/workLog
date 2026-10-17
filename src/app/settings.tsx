import { View, Text, ScrollView, Switch, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { SETTING_COLORS } from "@/constants/colors";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useStyles } from "@/hooks/use-styles";

export default function SettingsScreen() {
  const styles = useStyles();
  const { colors } = useAppTheme();
  const { isDark, setDark } = useAppTheme();

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* Ganti pengguna */}
        <View style={styles.card}>
          <TouchableOpacity style={styles.settingRow}>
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
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textMuted}
            />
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
      </ScrollView>
    </SafeAreaView>
  );
}