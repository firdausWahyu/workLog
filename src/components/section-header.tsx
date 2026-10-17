import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { IconName } from "@/types";
import { useStyles } from "@/hooks/use-styles";
import { useAppTheme } from "@/hooks/use-app-theme";

type Props = {
  title: string;
  icon?: IconName; // tanda ? artinya boleh tidak diisi
};

export function SectionHeader({ title, icon }: Props) {
  const styles = useStyles();
  const { colors } = useAppTheme();
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {icon && <Ionicons name={icon} size={20} color={colors.textMuted} />}
    </View>
  );
}